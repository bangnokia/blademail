// Run from apps/desktop. Never publish here: only the release workflow stages a draft.
import { execFileSync } from 'node:child_process'
import { createHash, createPublicKey, verify } from 'node:crypto'
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const original = readFileSync('mygo.json', 'utf8')
const config = JSON.parse(original)
const { version, slug } = config
assert.match(version, /^\d+\.\d+\.\d+$/)
assert.equal(JSON.parse(readFileSync('package.json')).version, version)
const repo = 'bangnokia/blademail'
const publicKey = process.env.MYGO_UPDATER_PUBLIC_KEY?.trim()
assert(publicKey && Buffer.from(publicKey, 'base64').length === 32, 'Missing or invalid MyGo public key')
const key = createPublicKey({ key: { kty: 'OKP', crv: 'Ed25519', x: Buffer.from(publicKey, 'base64').toString('base64url') }, format: 'jwk' })
const targets = ['darwin/universal', 'windows/amd64', 'linux/amd64']
const output = 'build/release'
const bundle = 'build/darwin-universal/Blade Mail.app'
const commands = { stdio: 'inherit' }

if (process.argv[2] === 'build') {
  assert(process.env.MYGO_UPDATER_PRIVATE_KEY, 'Missing MyGo signing key')
  // Use a dedicated build output, never package stale development binaries.
  rmSync('build', { recursive: true, force: true })
  config.updates = { github: repo, publicKey, deltas: 0 }
  try {
    writeFileSync('mygo.json', JSON.stringify(config, null, 2))
    execFileSync('go', ['tool', 'mygo', 'build', '-skip-build-command', '-platform', targets.join(',')], commands)
  } finally {
    writeFileSync('mygo.json', original)
  }
} else if (process.argv[2] !== 'verify') {
  throw new Error('Expected build or verify')
}

delete process.env.MYGO_UPDATER_PRIVATE_KEY
execFileSync('codesign', ['--verify', '--deep', '--strict', bundle], commands)
execFileSync('lipo', [`${bundle}/Contents/MacOS/${config.name}`, '-verify_arch', 'arm64', 'x86_64'], commands)
const installers = {
  'darwin-universal': [`${slug}-${version}.dmg`],
  'windows-amd64': [`${slug}-setup-${version}-amd64.exe`],
  'linux-amd64': [`${slug}_${version}_amd64.deb`, `${slug}-${version}-1.x86_64.rpm`, 'install.sh']
}
const entries = []
for (const target of Object.keys(installers)) {
  const manifest = `update-${target}.json`
  const archive = `${slug}-${version}-${target}.tar.gz`
  const path = `build/${target}/`
  const info = JSON.parse(readFileSync(path + manifest))
  assert.equal(info.version, version)
  assert.equal(info.url, `https://github.com/${repo}/releases/download/v${version}/${archive}`)
  for (const name of [manifest, archive, ...installers[target]]) {
    const data = readFileSync(path + name)
    assert(data.length > 0, `Empty ${name}`)
    const digest = createHash('sha256').update(data).digest()
    if (name === archive) {
      assert.equal(data.length, info.size)
      assert(verify(null, digest, key, Buffer.from(info.signature, 'base64')), `Invalid signature: ${archive}`)
    }
    entries.push({ name, path: path + name, hash: digest.toString('hex') })
  }
}
rmSync(output, { recursive: true, force: true })
mkdirSync(output)
for (const entry of entries) copyFileSync(entry.path, `${output}/${entry.name}`)
writeFileSync(`${output}/SHA256SUMS`, entries.map(e => `${e.hash}  ${e.name}\n`).join(''))
const notes = readFileSync('CHANGELOG.md', 'utf8').split(/^## /m).find(section => section.startsWith(`${version}\n`))
assert(notes, `Missing changelog for ${version}`)
writeFileSync('build/notes.md', notes.slice(version.length).trim() + '\n')
console.log(`Verified ${targets.length} signed update archives and staged ${entries.length} files plus checksums.`)
