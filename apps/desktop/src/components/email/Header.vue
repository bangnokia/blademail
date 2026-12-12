<script setup lang="ts">
import { ChevronDown, Download, Trash2, Copy, ExternalLink, KeyRound, Link2 } from 'lucide-vue-next'
import { ref, computed } from 'vue'
import { Desktop } from '../../mygo'
import { useAppStore } from '../../stores/appStore'
import type { Attachment, Email } from '../../lib/types'

const props = defineProps<{ email: Email }>()
defineEmits(['delete'])
const store = useAppStore()
const expanded = ref(false)
const size = computed(() => (new Blob([props.email.raw]).size / 1024).toFixed(1))
const fields = computed(() => ({
  From:
    props.email.from.map(([name, address]) => (name ? `${name} <${address}>` : address)).join(', ') ||
    props.email.sender[1],
  To: props.email.to.join(', '),
  Cc: props.email.cc.join(', ')
}))
const confirmLink = ref<HTMLDialogElement>()
async function openLink() {
  confirmLink.value?.close()
  try {
    await Desktop.openLink(props.email.magic)
  } catch {
    store.notify('Could not open this link')
  }
}
async function save(file: Attachment) {
  try {
    await Desktop.saveAttachment(file.filename || 'attachment', file.data)
  } catch {
    store.notify('Could not save attachment')
  }
}
</script>
<template>
  <header class="message-header">
    <div class="subject-line">
      <h1>{{ email.subject.trim() || '(No subject)' }}</h1>
      <button class="icon danger" title="Delete message" aria-label="Delete message" @click="$emit('delete')">
        <Trash2 />
      </button>
    </div>
    <div class="sender-line">
      <button class="sender-toggle" :aria-expanded="expanded" @click="expanded = !expanded">
        <span class="truncate">{{ email.sender[0] || email.sender[1] || 'Unknown sender' }}</span>
        <span v-if="email.to.length" class="muted truncate">to {{ email.to.join(', ') }}</span
        ><ChevronDown />
      </button>
      <time :title="email.date.toLocaleString()">{{
        email.date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }}</time>
    </div>
    <dl v-if="expanded" class="details">
      <template v-for="(value, label) in fields" :key="label"
        ><template v-if="value">
          <dt>{{ label }}</dt>
          <dd>
            <button title="Copy" @click="store.copy(value)">{{ value }}</button>
          </dd>
        </template></template
      >
      <dt>Received</dt>
      <dd>{{ email.date.toLocaleString() }} · {{ size }} KB</dd>
    </dl>
    <div v-if="email.code || email.magic" class="quick-actions">
      <button class="btn" v-if="email.code" title="Copy verification code" @click="store.copy(email.code)">
        <KeyRound />Code <code>{{ email.code }}</code><Copy />
      </button>
      <button class="btn" v-if="email.magic" :title="email.magic" @click="store.copy(email.magic)">
        <Link2 />Copy magic link
      </button>
      <button class="icon" v-if="email.magic" title="Open magic link" @click="confirmLink?.showModal()">
        <ExternalLink />
      </button>
    </div>
    <dialog ref="confirmLink" aria-label="Confirm link">
      <h2>Open this link?</h2>
      <p>Opening a one-time link may use it. Check the destination first.</p>
      <p class="destination">{{ email.magic }}</p>
      <div class="actions">
        <button class="btn" autofocus @click="confirmLink?.close()">Cancel</button
        ><button class="btn primary" @click="openLink">Open in browser</button>
      </div>
    </dialog>
    <div v-if="email.attachments.length" class="attachments">
      <button
        v-for="(file, i) in email.attachments"
        :key="i"
        class="btn"
        :title="file.filename"
        @click="save(file)"
      >
        <Download /><span class="truncate">{{ file.filename || 'Attachment' }}</span>
      </button>
    </div>
  </header>
</template>
