const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
;(async () => {
  const { createServer } = await import('vite')
  const server = await createServer({ server: { host: '127.0.0.1', port: 0 } })
  await server.listen()
  let browser
  try {
    browser = await chromium.launch({ channel: 'chrome', headless: true })
    const page = await browser.newPage({
      viewport: { width: 1100, height: 760 },
      permissions: ['clipboard-read', 'clipboard-write']
    })
    page.setDefaultTimeout(5000)
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (msg) => {
      if (msg.type() === 'error' || msg.type() === 'warning') console.log(msg.text().slice(0, 170))
    })
    await page.addInitScript(() => {
      let firstStart = true,
        sequence = 0
      const messages = new Map()
      window.inject = (subject, sender = 'bob', html = '') => {
        const id = String(++sequence)
        const summary = {
          id,
          subject,
          sender: ['', sender + '@example.org'],
          to: ['test@example.org'],
          cc: [],
          files: [],
          received: Date.now(),
          isOpen: false,
          project: 'Sandbox',
          excerpt: subject
        }
        messages.set(id, {
          ...summary,
          from: [],
          attachments: [],
          html,
          text: subject,
          raw: `Subject: ${subject}\r\nX-Test: hello\r\n world\r\n\r\nbody`
        })
        window.receive(summary)
      }
      window.mygo = {
        on: (_, cb) => {
          window.receive = cb
          return () => {}
        },
        callWith: async (name, args) => {
          switch (name) {
            case 'History.List':
              return []
            case 'History.Read':
              return messages.get(args[0])
            case 'History.Delete':
              return messages.delete(args[0])
            case 'History.ClearThrough':
              return messages.clear()
            case 'Inbox.Start':
              if (firstStart) {
                firstStart = false
                throw new Error('Port busy')
              }
              return '127.0.0.1:1025'
            case 'Inbox.SetPort':
              return '127.0.0.1:' + args[0]
            case 'Inbox.SendTest':
              return window.inject('Hello')
            case 'Desktop.License':
              return ''
            case 'Desktop.Verify':
            case 'Desktop.CheckLink':
              return true
            default:
              throw new Error('Unexpected call: ' + name)
          }
        }
      }
    })
    const click = (s) => page.locator(s).first().click()
    const wait = (s) => page.waitForSelector(s)
    const key = (k) => page.keyboard.press(k)
    const check = async () => {
      const overflow = await page.evaluate(() =>
        [
          ...document.querySelectorAll(
            '.shell,.workspace,.reader,.status-bar,.topbar,.message,.inbox,.home,.setup,.message-list'
          )
        ]
          .filter((e) => e.scrollWidth > e.clientWidth + 3)
          .map((e) => [e.className, e.scrollWidth, e.clientWidth])
      )
      assert.deepEqual(overflow, [])
    }
    await page.goto(server.resolvedUrls.local[0])
    await wait('.setup [role=alert]')
    await click('.setup .primary')
    await wait('h1:has-text("Ready to receive emails")')
    await check()
    await click('.setup-actions .btn')
    await page.selectOption('.config select', 'Go')
    await wait('.config pre:has-text("smtp.SendMail")')
    await key('Escape')
    await key('Control+,')
    await click('button:has-text("Dark")')
    await wait('html[data-theme=dark]')
    await click('button:has-text("Server & storage")')
    await page.fill('[aria-label="SMTP port"]', '2525')
    await click('button:has-text("Apply")')
    await wait('.server:has-text("2525")')
    await click('button:has-text("About")')
    await click('.license')
    await page.fill('#key', 'example')
    await click('.license + dialog .primary')
    await wait('.license:has-text("Registered")')
    await key('Escape')
    await click('.status-bar [role=switch]')
    await page.evaluate(() => window.inject('Hello'))
    await wait('.mail-row')
    assert.equal(await page.locator('.message').count(), 0)
    await click('.mail-row')
    await wait('.paper pre')
    await click('.status-bar [role=switch]')
    await page.evaluate(() =>
      window.inject(
        'Verification code: 482951',
        'alice',
        '<body style="color:red"><h1>Hi</h1><a href="https://example.org/verify">Confirm</a></body>'
      )
    )
    await wait('iframe')
    await check()
    await page.frameLocator('iframe').locator('h1').waitFor()
    assert.equal(
      await page
        .frameLocator('iframe')
        .locator('body')
        .evaluate((e) => getComputedStyle(e).color),
      'rgb(255, 0, 0)'
    )
    await click('[title="Mobile preview"]')
    assert.equal(await page.locator('iframe').evaluate((e) => e.clientWidth), 375)
    await click('[title="Full-screen preview"]')
    await wait('.fullscreen')
    await key('Escape')
    await wait('.preview:not(.fullscreen)')
    await click('[title="Compare messages"]')
    await wait('.paper pre')
    assert.equal(await page.locator('.paper').count(), 2)
    await key('Escape')
    await key('Control+Shift+c')
    await wait('.toast')
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), '482951')
    await click('[title="Open magic link"]')
    await wait('.destination')
    await key('Escape')
    await key('Control+2')
    await wait('.cm-content')
    await page.selectOption('[aria-label="Source format"]', 'Raw')
    await wait('.cm-content:has-text("Subject:")')
    await key('Control+3')
    await wait('dd:has-text("hello world")')
    await click('button:has-text("Links")')
    await click('button:has-text("Check links")')
    await wait('.ok')
    await key('Control+5')
    await wait('.checks')
    await page.selectOption('[aria-label="Filter sender"]', 'bob@example.org')
    await click('.mail-row')
    await wait('h1:has-text("Hello")')
    await page.evaluate(() => window.inject('Filtered out', 'alice'))
    assert.equal(await page.locator('h1').innerText(), 'Hello')
    await click('[aria-label="Delete message"]')
    await wait('.placeholder')
    assert.equal(await page.locator('.mail-row').count(), 2)
    await key('Control+k')
    await page.keyboard.type('search messages')
    await key('Enter')
    await page.keyboard.type('482951')
    await wait('.count:has-text("1")')
    await click('.mail-row')
    await wait('iframe')
    await click('[aria-label="Clear search"]')
    await key('ArrowUp')
    await wait('h1:has-text("Filtered out")')
    await key('Control+b')
    await wait('.collapsed')
    await key('Control+b')
    for (const width of [1400, 1000, 700, 670, 380]) {
      await page.setViewportSize({ width, height: 580 })
      await check()
    }
    await click('.back')
    await click('[aria-label="Clear inbox"]')
    await key('Escape')
    assert.equal(await page.locator('.mail-row').count(), 2)
    await click('[aria-label="Clear inbox"]')
    await click('.destructive')
    await wait('.setup')
    await check()
    await click('button:has-text("Send test email")')
    await wait('h1:has-text("Hello")')
    await click('.back')
    await page.evaluate(() => {
      for (let i = 0; i < 150; i++) window.inject('Note ' + i)
    })
    await wait('h1:has-text("Note 149")')
    await click('.back')
    await wait('.mail-row')
    assert((await page.locator('.mail-row').count()) < 30)
    assert.deepEqual(errors, [])
    console.log('UI smoke passed')
  } finally {
    await browser?.close()
    await server.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
