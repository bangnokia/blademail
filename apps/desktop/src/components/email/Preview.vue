<script setup lang="ts">
import { computed, ref, watch, onBeforeUnmount } from 'vue'
import { Monitor, Smartphone, Copy, Moon, Sun, Maximize2, Minimize2, Columns2, X } from 'lucide-vue-next'
import { Desktop, History, type Message } from '../../mygo'
import { useAppStore } from '../../stores/appStore'
import type { Email } from '../../lib/types'
import Chrome from '../icons/GoogleChrome.vue'
import Firefox from '../icons/Firefox.vue'
import HtmlPreview from './HtmlPreview.vue'
const { email } = defineProps<{ email: Email }>()
const store = useAppStore()
const preset = ref('Desktop')
const custom = ref(600)
const scale = ref(100)
const dim = ref(false)
const full = ref(false)
const comparing = ref(false)
const other = ref<Message>()
const choices = computed(() => store.emails.filter((m) => m.id !== email.id))
const width = computed(() =>
  preset.value === 'Desktop'
    ? 0
    : preset.value === 'Custom'
      ? Math.min(1600, Math.max(240, Number(custom.value) || 600))
      : Number(preset.value)
)
const papers = computed(() => (other.value ? [email, other.value] : [email]))
function dismiss() {
  if (full.value) full.value = false
  else if (comparing.value) toggleCompare()
  else return false
  return true
}
function escape(e: KeyboardEvent) {
  if (e.key === 'Escape' && !document.querySelector('dialog[open]') && dismiss()) e.stopImmediatePropagation()
}
window.addEventListener('keydown', escape, true)
onBeforeUnmount(() => {
  window.removeEventListener('keydown', escape, true)
  store.compareId = ''
})
function toggleCompare() {
  comparing.value = !comparing.value
  store.compareId = comparing.value ? choices.value[0]?.id || '' : ''
}
watch(
  () => store.compareId,
  async (id, _, cleanup) => {
    other.value = undefined
    if (!id) {
      comparing.value = false
      return
    }
    let stale = false
    cleanup(() => (stale = true))
    try {
      const message = await History.read(id)
      const row = store.emails.find((m) => m.id === id)
      if (row) row.isOpen = true
      if (!stale) other.value = message
    } catch {
      if (!stale) {
        store.notify('Could not load comparison')
        store.compareId = ''
      }
    }
  }
)
async function preview(browser: string) {
  try {
    await Desktop.preview(browser, email.html)
  } catch {
    store.notify('Unable to open browser')
  }
}
</script>
<template>
  <div class="preview" :class="{ fullscreen: full }">
    <div class="toolbar">
      <button
        class="icon"
        title="Desktop preview"
        :aria-pressed="preset === 'Desktop'"
        @click="preset = 'Desktop'"
      >
        <Monitor />
      </button>
      <button
        class="icon"
        title="Mobile preview"
        :aria-pressed="preset !== 'Desktop'"
        @click="preset = '375'"
      >
        <Smartphone />
      </button>
      <select v-model="preset" aria-label="Preview width">
        <option>Desktop</option>
        <option v-for="w in [375, 390, 414, 600]" :key="w" :value="String(w)">{{ w }} px</option>
        <option>Custom</option>
      </select>
      <input
        v-if="preset === 'Custom'"
        aria-label="Custom width"
        type="number"
        min="240"
        max="1600"
        v-model.number="custom"
        @change="custom = width"
      />
      <select v-model="scale" aria-label="Zoom">
        <option v-for="n in [50, 75, 90, 100, 125, 150]" :value="n" :key="n">{{ n }}%</option>
      </select>
      <button class="icon" title="Toggle canvas background" :aria-pressed="dim" @click="dim = !dim">
        <Sun v-if="dim" /><Moon v-else />
      </button>
      <button
        class="icon ml-auto"
        :disabled="!choices.length"
        title="Compare messages"
        :aria-pressed="comparing"
        @click="toggleCompare"
      >
        <Columns2 />
      </button>
      <template v-if="email.html"
        ><button class="icon" title="Open in Chrome" @click="preview('google chrome')"><Chrome /></button
        ><button class="icon" title="Open in Firefox" @click="preview('firefox')"><Firefox /></button
      ></template>
      <button
        class="icon"
        title="Copy message content"
        @click="store.copy(email.html || email.text || email.raw)"
      >
        <Copy />
      </button>
      <button class="icon" title="Full-screen preview" :aria-pressed="full" @click="full = !full">
        <Minimize2 v-if="full" /><Maximize2 v-else />
      </button>
    </div>
    <div class="toolbar" v-if="comparing">
      Compare with<select v-model="store.compareId" aria-label="Comparison message">
        <option v-for="choice in choices" :key="choice.id" :value="choice.id">
          {{ choice.subject || '(No subject)' }} · {{ new Date(choice.received).toLocaleString() }}
        </option></select
      ><button class="icon" @click="toggleCompare" aria-label="End comparison"><X /></button>
    </div>
    <div class="canvases" :class="{ dim }">
      <div class="canvas" v-for="(paper, index) in papers" :key="index">
        <div
          class="paper"
          :style="{
            width: width ? width + 'px' : `${10000 / scale}%`,
            height: `${10000 / scale}%`,
            zoom: scale / 100
          }"
        >
          <HtmlPreview v-if="paper.html" :html="paper.html" />
          <pre v-else>{{ paper.text || paper.raw || 'No message body' }}</pre>
        </div>
      </div>
    </div>
  </div>
</template>
