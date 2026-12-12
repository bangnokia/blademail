<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import type { Email } from '../../lib/types'
import { checkAliveUrl } from '../../lib/utils'
const { email } = defineProps<{ email: Email }>()
const links = email.links
const running = ref(false)
const checked = computed(() => links.filter((l) => l.status !== 'pending').length)
const errors = computed(() => links.filter((l) => l.status === 'error').length)
onBeforeUnmount(() => {
  running.value = false
})

async function check() {
  if (running.value) return
  running.value = true
  links.forEach((l) => {
    l.status = 'pending'
  })
  let index = 0
  async function worker() {
    while (running.value && index < links.length) {
      const link = links[index++]
      try {
        link.status = (await checkAliveUrl(link.url)) ? 'ok' : 'error'
      } catch {
        link.status = 'error'
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(4, links.length) }, worker))
  running.value = false
}
</script>
<template>
  <p v-if="!links.length">No web links or remote images in this message.</p>
  <template v-else>
    <p>Checking sends a request to each URL, including images and one-time links.</p>
    <div class="flex items-center gap-3 my-4">
      <button class="btn primary" :disabled="running" @click="check">
        {{ running ? 'Checking…' : 'Check links' }}
      </button>
      {{ checked }} / {{ links.length }} checked · {{ errors }} failed
    </div>
    <div v-for="link in links" :key="link.url" class="url-row">
      <span>{{ link.url }}</span><strong :class="link.status">{{ link.status }}</strong>
    </div>
  </template>
</template>
