<script setup lang="ts">
import { ref, computed, onBeforeUnmount, watch } from 'vue'
import { EditorView, lineNumbers, keymap } from '@codemirror/view'
import { EditorState } from '@codemirror/state'
import { syntaxHighlighting, HighlightStyle } from '@codemirror/language'
import { html } from '@codemirror/lang-html'
import { searchKeymap } from '@codemirror/search'
import { tags } from '@lezer/highlight'
import { Copy } from 'lucide-vue-next'
import type { Email } from '../../lib/types'
import { useAppStore } from '../../stores/appStore'
const { email } = defineProps<{ email: Email }>()
const store = useAppStore()
const mode = ref<'HTML' | 'Text' | 'Raw'>(email.html ? 'HTML' : email.text ? 'Text' : 'Raw')
const source = computed(() =>
  mode.value === 'HTML' ? email.html : mode.value === 'Text' ? email.text : email.raw
)
const host = ref<HTMLDivElement>()
let view: EditorView | undefined
const highlight = HighlightStyle.define([
  { tag: [tags.tagName, tags.angleBracket], color: 'var(--accent)' },
  { tag: tags.attributeName, color: 'var(--purple)' },
  { tag: [tags.attributeValue, tags.string], color: 'var(--green)' },
  { tag: tags.comment, color: 'var(--muted)' }
])
watch(
  [host, mode],
  () => {
    view?.destroy()
    if (!host.value) return
    view = new EditorView({
      parent: host.value,
      doc: source.value,
      extensions: [
        EditorState.readOnly.of(true),
        EditorView.editable.of(false),
        EditorView.contentAttributes.of({ tabindex: '0' }),
        EditorView.lineWrapping,
        lineNumbers(),
        keymap.of(searchKeymap),
        ...(mode.value === 'HTML' ? [html(), syntaxHighlighting(highlight)] : [])
      ]
    })
  },
  { flush: 'post' }
)
onBeforeUnmount(() => view?.destroy())
</script>
<template>
  <div class="source">
    <div class="toolbar">
      <select aria-label="Source format" v-model="mode">
        <option>HTML</option>
        <option>Text</option>
        <option>Raw</option></select
      ><button class="btn ml-auto" :disabled="!source" @click="store.copy(source)"><Copy />Copy</button>
    </div>
    <div v-if="source" ref="host" class="editor" />
    <p v-else class="placeholder">No {{ mode }} content.</p>
  </div>
</template>
