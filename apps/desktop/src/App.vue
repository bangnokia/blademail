<script setup lang="ts">
import { ref, computed, onBeforeUnmount, onMounted, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { PanelLeft, ArrowLeft, Send, Settings2, Command } from 'lucide-vue-next'
import { isMyGo } from 'mygo-runtime'
import { events } from './mygo'
import Mailbox from './components/Mailbox.vue'
import Preferences from './components/Preferences.vue'
import Palette from './components/Palette.vue'
import { modifier, tabs } from './lib/utils'
import { useAppStore } from './stores/appStore'

const store = useAppStore()
const router = useRouter()
const route = useRoute()
const mailbox = ref<InstanceType<typeof Mailbox>>()
const preferences = ref<InstanceType<typeof Preferences>>()
const palette = ref<InstanceType<typeof Palette>>()
const width = ref(Number(localStorage.getItem('inboxWidth')) || 305)
const populated = computed(() => !!store.emails.length)
const reading = computed(() => !!route.params.id || route.name === 'setup')
const narrow = matchMedia('(max-width: 670px)')
const compact = ref(narrow.matches)
function layoutChanged() {
  compact.value = narrow.matches
}
const toggle = () => (store.collapsed = !store.collapsed)
const settings = () => preferences.value?.open()
async function focusSearch() {
  store.collapsed = false
  if (compact.value) await store.select()
  await nextTick()
  mailbox.value?.focusSearch()
}
function resize(e: PointerEvent) {
  const target = e.currentTarget as HTMLElement
  target.setPointerCapture(e.pointerId)
  target.onpointermove = (event) => (width.value = Math.max(250, Math.min(480, event.clientX)))
  target.onlostpointercapture = () => {
    target.onpointermove = null
    localStorage.setItem('inboxWidth', String(width.value))
  }
}
const actions = computed(() =>
  [
    { label: 'Search messages', key: 'f', run: focusSearch, disabled: !populated.value },
    { label: 'Preferences', key: ',', run: settings },
    {
      label: store.collapsed ? 'Show inbox' : 'Hide inbox',
      key: 'b',
      run: toggle,
      disabled: !populated.value || compact.value
    },
    ...tabs.map((tab, i) => ({
      label: `Show ${tab}`,
      key: String(i + 1),
      run: () => (store.tab = tab),
      disabled: !store.current
    })),
    {
      label: 'Copy verification code',
      key: 'shift+c',
      run: () => store.copy(store.current!.code),
      disabled: !store.current?.code
    },
    {
      label: 'Copy magic link',
      key: '',
      run: () => store.copy(store.current!.magic),
      disabled: !store.current?.magic
    },
    { label: 'Send test email', key: '', run: store.sendTest, disabled: store.smtpStatus !== 'running' },
    { label: 'SMTP setup', key: '', run: () => router.replace('/setup') },
    { label: 'Delete selected message', key: 'backspace', run: store.remove, disabled: !store.current }
  ].filter((item) => !item.disabled)
)
function shortcuts(e: KeyboardEvent) {
  if (e.isComposing || e.altKey || document.querySelector('dialog[open]')) return
  const key = e.key.toLowerCase()
  const editing = (e.target as HTMLElement)?.closest?.('input,select,textarea,[contenteditable]')
  if (e.ctrlKey || e.metaKey) {
    if (key === 'k') {
      e.preventDefault()
      palette.value?.open()
      return
    }
    if (editing && key === 'backspace') return
    const action = actions.value.find((a) => a.key === (e.shiftKey ? 'shift+' : '') + key)
    if (action) {
      e.preventDefault()
      action.run()
    }
  } else if (!editing) {
    if (['arrowdown', 'arrowup', 'j', 'k'].includes(key)) {
      e.preventDefault()
      store.navigate(key === 'arrowdown' || key === 'j' ? 1 : -1)
    }
    if (key === 'escape') {
      if (store.compareId) store.compareId = ''
      else if (store.collapsed) store.collapsed = false
      else store.select()
    }
  }
}
let off: (() => void) | undefined
onMounted(() => {
  if (isMyGo()) off = events.incoming.on(store.receive)
  store.start()
  narrow.addEventListener('change', layoutChanged)
  window.addEventListener('keydown', shortcuts)
})
onBeforeUnmount(() => {
  off?.()
  narrow.removeEventListener('change', layoutChanged)
  window.removeEventListener('keydown', shortcuts)
})
</script>
<template>
  <div class="shell" :class="{ populated, reading, collapsed: store.collapsed }">
    <header class="topbar">
      <button
        v-if="populated"
        class="icon toggle-inbox"
        :title="`Toggle inbox (${modifier}B)`"
        @click="toggle"
      >
        <PanelLeft />
      </button>
      <button
        v-if="populated && reading"
        class="icon back"
        aria-label="Back to inbox"
        @click="store.select()"
      >
        <ArrowLeft />
      </button>
      <button class="brand" title="SMTP setup" @click="router.replace('/setup')">
        <span><Send /></span>Blade Mail
      </button>
      <button
        class="server"
        :class="store.smtpStatus"
        :title="store.smtpError || 'Copy SMTP address'"
        @click="store.smtpStatus === 'error' ? store.start() : store.copy(store.smtpAddress)"
      >
        <i />{{
          store.smtpStatus === 'running'
            ? 'Listening'
            : store.smtpStatus === 'error'
              ? 'Offline · Retry'
              : 'Starting…'
        }}
        <code>{{ store.smtpAddress }}</code>
      </button>
      <button
        class="icon"
        :title="`Command palette (${modifier}K)`"
        aria-label="Command palette"
        @click="palette?.open()"
      >
        <Command />
      </button>
      <button class="icon" aria-label="Preferences" :title="`Preferences (${modifier},)`" @click="settings">
        <Settings2 />
      </button>
    </header>
    <div class="workspace">
      <aside v-if="populated" class="inbox" :style="{ width: width + 'px' }">
        <Mailbox ref="mailbox" />
        <div class="splitter" @pointerdown.prevent="resize" @dblclick="width = 305" />
      </aside>
      <main class="reader"><RouterView /></main>
    </div>
    <footer class="status-bar">
      <span
        >{{ store.emails.length }} {{ store.emails.length === 1 ? 'message' : 'messages' }} ·
        {{ store.unread }} unread</span
      >
      <button class="ml-auto" @click="palette?.open()">
        Commands <kbd>{{ modifier }}K</kbd>
      </button>
      <label>Auto-open <input v-model="store.openNewEmail" type="checkbox" role="switch" /></label>
    </footer>
    <Preferences ref="preferences" />
    <Palette ref="palette" :actions="actions" />
    <Transition name="notice"
      ><div v-if="store.notice" role="status" class="toast">{{ store.notice }}</div></Transition
    >
  </div>
</template>
