<script setup lang="ts">
import { computed } from 'vue'
import { useAppStore } from '../../stores/appStore'
const { html } = defineProps<{ html: string }>()
const store = useAppStore()
const documentHTML = computed(() => {
  const images = store.remoteImages ? 'https: http: data:' : 'data:'
  const policy = `default-src 'none'; img-src ${images}; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'`
  // Strip auto-navigation as well as sandboxing the untrusted document.
  const doc = document.implementation.createHTMLDocument('')
  doc.documentElement.innerHTML = html
  doc.querySelectorAll('meta[http-equiv],base,script,iframe,object,embed').forEach((node) => node.remove())
  doc.querySelectorAll('a,area').forEach((node) => node.removeAttribute('href'))
  const meta = doc.createElement('meta')
  meta.httpEquiv = 'Content-Security-Policy'
  meta.content = policy
  doc.head.prepend(meta)
  return `<!doctype html>${doc.documentElement.outerHTML}`
})
</script>
<template>
  <iframe sandbox="" referrerpolicy="no-referrer" title="HTML email preview" :srcdoc="documentHTML" />
</template>
