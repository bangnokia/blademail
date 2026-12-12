<script setup lang="ts">
import { ref, computed } from 'vue'
import { Copy, MailOpen, MailPlus, ChevronDown, Check, RefreshCw, Terminal, X } from 'lucide-vue-next'
import { useAppStore } from '../stores/appStore'
import { configs } from '../lib/configs'
const store = useAppStore()
const config = ref<HTMLDialogElement>()
const framework = ref<keyof typeof configs>('Laravel')
const copied = ref(false)
const snippet = computed(() => configs[framework.value].replace(/\b1025\b/g, String(store.port)))
async function copyConfig() {
  await store.copy(snippet.value)
  copied.value = store.notice === 'Copied to clipboard'
  setTimeout(() => (copied.value = false), 1800)
}
</script>
<template>
  <div class="home">
    <section
      class="placeholder"
      v-if="store.emails.length && $route.name !== 'setup' && store.smtpStatus !== 'error'"
    >
      <MailOpen :size="32" />
      <h1>Select a message</h1>
      <p>Use J and K to move through the inbox.</p>
      <RouterLink class="link" to="/setup" replace>View SMTP setup</RouterLink>
    </section>
    <section v-else class="setup">
      <div class="envelope" aria-hidden="true"><MailOpen /></div>
      <template v-if="store.smtpStatus === 'error'">
        <h1>Couldn’t start {{ store.ready ? 'SMTP' : 'the inbox' }}</h1>
        <p role="alert">{{ store.smtpError }}</p>
        <button class="btn primary" @click="store.start"><RefreshCw />Retry</button>
      </template>
      <template v-else>
        <h1>{{ store.smtpStatus === 'running' ? 'Ready to receive emails' : 'Starting your inbox…' }}</h1>
        <p>Connect your app to this local SMTP server.</p>
      </template>
      <dl class="connection">
        <div
          v-for="(value, label) in {
            Host: '127.0.0.1',
            Port: String(store.port),
            Encryption: 'None',
            Authentication: 'None'
          }"
          :key="label"
        >
          <dt>{{ label }}</dt>
          <dd>
            <button v-if="value !== 'None'" :title="`Copy ${label}`" @click="store.copy(value)">
              <code>{{ value }}</code
              ><Copy /></button
            ><span v-else>{{ value }}</span>
          </dd>
        </div>
      </dl>
      <div class="setup-actions">
        <button class="btn" @click="config?.showModal()">Copy configuration<ChevronDown /></button>
        <button class="btn primary" :disabled="store.smtpStatus !== 'running'" @click="store.sendTest">
          <MailPlus />Send test email
        </button>
      </div>
      <small>Messages stay on this device until you delete them.</small>
    </section>
    <dialog class="config" ref="config" aria-label="SMTP configuration">
      <div class="dialog-title">
        <Terminal /><select v-model="framework" aria-label="Framework" @change="copied = false">
          <option v-for="(_, name) in configs" :key="name">{{ name }}</option></select
        ><button class="icon ml-auto" aria-label="Close configuration" @click="config?.close()"><X /></button>
      </div>
      <pre>{{ snippet }}</pre>
      <div class="actions">
        <button class="btn primary" @click="copyConfig">
          <Check v-if="copied" /><Copy v-else />{{ copied ? 'Copied' : 'Copy configuration' }}
        </button>
      </div>
    </dialog>
  </div>
</template>
