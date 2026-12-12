<script setup lang="ts">
import { ref } from 'vue'
import { X, Laptop, Sun, Moon } from 'lucide-vue-next'
import { useRouter } from 'vue-router'
import { modifier } from '../lib/utils'
import LicenseStatus from './status-bar/LicenseStatus.vue'
import { useAppStore } from '../stores/appStore'
import config from '../../mygo.json'
const store = useAppStore()
const router = useRouter()
const dialog = ref<HTMLDialogElement>()
const section = ref('General')
const shortcuts = [
  ['Command palette', modifier + 'K'],
  ['Find messages', modifier + 'F'],
  ['Preferences', modifier + ','],
  ['Toggle inbox', modifier + 'B'],
  ['Message tabs', modifier + '1–5'],
  ['Next / previous', 'J / K'],
  ['Copy verification code', modifier + '⇧C'],
  ['Delete message', modifier + '⌫'],
  ['Back', 'Esc']
]
function setup() {
  dialog.value?.close()
  router.replace('/setup')
}
const port = ref(store.port)
const changing = ref(false)
const portError = ref('')
async function applyPort() {
  changing.value = true
  portError.value = ''
  try {
    await store.changePort(port.value)
  } catch (error) {
    portError.value = String(error)
  } finally {
    changing.value = false
  }
}
defineExpose({
  open() {
    port.value = store.port
    portError.value = ''
    dialog.value?.showModal()
  }
})
</script>
<template>
  <dialog ref="dialog" class="prefs" aria-label="Preferences">
    <div class="dialog-title">
      <h2>Preferences</h2>
      <button class="icon" aria-label="Close preferences" @click="dialog?.close()"><X /></button>
    </div>
    <nav class="tabs">
      <button
        v-for="name in ['General', 'Server & storage', 'Shortcuts', 'About']"
        :key="name"
        :aria-pressed="section === name"
        @click="section = name"
      >
        {{ name }}
      </button>
    </nav>
    <section v-if="section === 'General'">
      <h3>Appearance</h3>
      <div class="themes">
        <button
          v-for="(icon, name) in { System: Laptop, Light: Sun, Dark: Moon }"
          :key="name"
          :aria-pressed="store.theme === name"
          @click="store.theme = name"
        >
          <component :is="icon" />{{ name }}
        </button>
      </div>
      <label
        >Open new messages automatically<input type="checkbox" role="switch" v-model="store.openNewEmail"
      /></label>
      <label
        >Load remote images in previews<input type="checkbox" role="switch" v-model="store.remoteImages"
      /></label>
      <p>
        Remote images can notify the sender when you view a message. External browser previews may still load
        them.
      </p>
    </section>
    <section v-else-if="section === 'Server & storage'">
      <h3>Local SMTP · {{ store.smtpAddress }}</h3>
      <p>No authentication or encryption. Add an X-Blade-Project header to filter messages by project.</p>
      <form class="flex gap-2 items-center flex-wrap" @submit.prevent="applyPort">
        <span>Port</span
        ><input type="number" min="1024" max="65535" required aria-label="SMTP port" v-model.number="port" />
        <button class="btn" :disabled="changing || !store.ready || port === store.port">Apply</button>
        <button type="button" class="btn" @click="setup">SMTP setup</button>
      </form>
      <p role="alert" v-if="portError">{{ portError }}</p>
      <h3>Local storage</h3>
      <p>
        Messages and attachments are saved in an unencrypted SQLite file in your app data directory until
        deleted. Use Clear inbox to delete them all.
      </p>
    </section>
    <section v-else-if="section === 'Shortcuts'">
      <div class="shortcut" v-for="[name, key] in shortcuts" :key="name">
        {{ name }}<kbd>{{ key }}</kbd>
      </div>
    </section>
    <section v-else>
      <h3>Blade Mail {{ config.version }}</h3>
      <p>Local email testing for developers. Release builds configured for signed updates check at launch.</p>
      <LicenseStatus />
    </section>
  </dialog>
</template>
