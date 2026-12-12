import { defineStore } from 'pinia'
import { computed, ref, watch, onScopeDispose } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { History, Inbox, type Summary } from '../mygo'
import type { Email } from '../lib/types'
import { inspect, tabs } from '../lib/utils'

export const useAppStore = defineStore('appStore', () => {
  const router = useRouter()
  const route = useRoute()
  const emails = ref<Summary[]>([])
  const current = ref<Email>()
  const readError = ref(false)
  const ready = ref(false)
  const tab = ref<(typeof tabs)[number]>('Preview')
  const compareId = ref('')
  const collapsed = ref(false)
  const openNewEmail = ref(localStorage.getItem('autoOpen') !== 'false')
  const theme = ref(localStorage.getItem('theme') || 'System')
  const remoteImages = ref(localStorage.getItem('remoteImages') === 'true')
  const system = matchMedia('(prefers-color-scheme: dark)')
  const systemDark = ref(system.matches)
  const dark = computed(() => theme.value === 'Dark' || (theme.value === 'System' && systemDark.value))
  function updateScheme() {
    systemDark.value = system.matches
  }
  system.addEventListener('change', updateScheme)
  onScopeDispose(() => system.removeEventListener('change', updateScheme))
  watch(dark, (value) => (document.documentElement.dataset.theme = value ? 'dark' : 'light'), {
    immediate: true
  })
  watch(theme, (value) => localStorage.setItem('theme', value))
  watch(remoteImages, (value) => localStorage.setItem('remoteImages', String(value)))
  watch(openNewEmail, (value) => localStorage.setItem('autoOpen', String(value)))
  const smtpStatus = ref<'starting' | 'running' | 'error'>('starting')
  const port = ref(Number(localStorage.getItem('smtpPort')) || 1025)
  const smtpAddress = computed(() => `127.0.0.1:${port.value}`)
  async function changePort(value: number) {
    await Inbox.setPort(value)
    port.value = value
    localStorage.setItem('smtpPort', String(value))
    smtpStatus.value = 'running'
    smtpError.value = ''
  }
  const smtpError = ref('')
  const selectedSender = ref('')
  const project = ref('')
  const attachmentsOnly = ref(false)
  const query = ref('')
  const notice = ref('')
  let timeout: ReturnType<typeof setTimeout>
  function notify(message: string) {
    clearTimeout(timeout)
    notice.value = message
    timeout = setTimeout(() => (notice.value = ''), 2400)
  }
  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value)
      notify('Copied to clipboard')
    } catch {
      notify('Clipboard unavailable')
    }
  }
  const unread = computed(() => emails.value.filter((m) => !m.isOpen).length)
  const senders = computed(() => [...new Set(emails.value.map((m) => m.sender[1]).filter(Boolean))].sort())
  const projects = computed(() => [...new Set(emails.value.map((m) => m.project).filter(Boolean))].sort())
  const filteredEmails = computed(() => {
    const term = query.value.trim().toLowerCase()
    if (!term && !selectedSender.value && !attachmentsOnly.value && !project.value) return emails.value
    return emails.value.filter((m) => {
      if (selectedSender.value && m.sender[1] !== selectedSender.value) return false
      if (project.value && project.value !== m.project) return false
      if (attachmentsOnly.value && !m.files.length) return false
      return (
        !term ||
        [m.subject, ...m.sender, ...m.to, ...m.cc, m.excerpt, ...m.files].some((field) =>
          field.toLowerCase().includes(term)
        )
      )
    })
  })
  function resetFilters() {
    query.value = ''
    selectedSender.value = ''
    project.value = ''
    attachmentsOnly.value = false
  }
  function select(id?: string) {
    return router.replace(id ? `/emails/${id}` : '/')
  }
  watch([query, selectedSender, project, attachmentsOnly], () => {
    if (route.params.id && !filteredEmails.value.some((m) => m.id === route.params.id)) select()
  })
  function navigate(delta: number) {
    const list = filteredEmails.value
    const pos = list.findIndex((m) => m.id === route.params.id)
    const next = list[pos < 0 ? 0 : pos + delta]
    if (next) select(next.id)
  }
  async function start() {
    smtpStatus.value = 'starting'
    smtpError.value = ''
    try {
      if (!ready.value) {
        const saved = await History.list()
        const ids = new Set(emails.value.map((m) => m.id))
        emails.value = emails.value.concat(saved.filter((m) => !ids.has(m.id)))
        ready.value = true
      }
      if (localStorage.getItem('smtpPort')) await Inbox.setPort(port.value)
      else await Inbox.start()
      smtpStatus.value = 'running'
    } catch (error) {
      smtpStatus.value = 'error'
      smtpError.value = String(error)
    }
  }
  let sending = false
  async function sendTest() {
    if (sending) return
    sending = true
    try {
      await Inbox.sendTest()
      notify('Test email sent to the local inbox')
    } catch {
      notify('Could not send test email')
    } finally {
      sending = false
    }
  }
  function receive(m: Summary) {
    const newest = emails.value[0]
    if (!newest || Number(m.id) > Number(newest.id)) emails.value.unshift(m)
    else {
      // Concurrent SMTP sessions can notify the page out of commit order.
      if (emails.value.some((item) => item.id === m.id)) return
      const index = emails.value.findIndex((item) => Number(item.id) < Number(m.id))
      emails.value.splice(index < 0 ? emails.value.length : index, 0, m)
    }
    if (
      (openNewEmail.value || sending) &&
      !query.value &&
      !compareId.value &&
      filteredEmails.value[0]?.id === m.id &&
      !document.querySelector('dialog[open]')
    )
      select(m.id)
  }
  watch(
    [() => route.params.id, ready],
    async ([id, loaded], _, cleanup) => {
      current.value = undefined
      readError.value = false
      if (!loaded || typeof id !== 'string') return
      const row = emails.value.find((m) => m.id === id)
      if (!row) {
        select()
        return
      }
      let stale = false
      cleanup(() => (stale = true))
      try {
        const message = await History.read(id)
        row.isOpen = true
        if (stale) return
        current.value = { ...message, ...inspect(message), id, date: new Date(row.received) }
        tab.value = 'Preview'
      } catch {
        if (!stale) readError.value = true
      }
    },
    { immediate: true }
  )
  async function remove() {
    const id = route.params.id
    if (typeof id !== 'string') return
    const list = filteredEmails.value
    const index = list.findIndex((m) => m.id === id)
    if (index < 0) return
    const next = list[index + 1] ?? list[index - 1]
    try {
      await History.delete(id)
    } catch {
      notify('Could not delete message')
      return
    }
    emails.value = emails.value.filter((m) => m.id !== id)
    if (compareId.value === id) compareId.value = ''
    if (!next) resetFilters()
    if (route.params.id === id) select(next?.id)
  }
  async function clear(id: string) {
    try {
      await History.clearThrough(id)
    } catch {
      notify('Could not clear inbox')
      return
    }
    emails.value = emails.value.filter((m) => Number(m.id) > Number(id))
    compareId.value = ''
    resetFilters()
    select()
  }
  return {
    port,
    changePort,
    emails,
    current,
    ready,
    readError,
    tab,
    compareId,
    collapsed,
    dark,
    theme,
    remoteImages,
    openNewEmail,
    smtpStatus,
    smtpAddress,
    smtpError,
    start,
    sendTest,
    receive,
    copy,
    notice,
    notify,
    selectedSender,
    attachmentsOnly,
    senders,
    projects,
    project,
    unread,
    query,
    filteredEmails,
    resetFilters,
    navigate,
    select,
    remove,
    clear
  }
})
