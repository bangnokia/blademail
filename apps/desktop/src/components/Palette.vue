<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue'
import { Search, CornerDownLeft } from 'lucide-vue-next'
import { modifier } from '../lib/utils'
const { actions } = defineProps<{ actions: { label: string; key: string; run: () => unknown }[] }>()
const dialog = ref<HTMLDialogElement>()
const field = ref<HTMLInputElement>()
const query = ref('')
const selected = ref(0)
const matches = computed(() =>
  actions.filter((action) => action.label.toLowerCase().includes(query.value.toLowerCase()))
)
watch(query, () => (selected.value = 0))
function move(delta: number) {
  const count = matches.value.length
  if (count) selected.value = (selected.value + count + delta) % count
  nextTick(() => dialog.value?.querySelector('[aria-selected=true]')?.scrollIntoView({ block: 'nearest' }))
}
function choose(i: number) {
  const action = matches.value[i]
  if (action) {
    dialog.value?.close()
    action.run()
  }
}
defineExpose({
  open() {
    query.value = ''
    selected.value = 0
    dialog.value?.showModal()
    field.value?.focus()
  }
})
</script>
<template>
  <dialog
    class="palette"
    ref="dialog"
    aria-label="Command palette"
    @click.self="dialog?.close()"
    @keydown.down.prevent="move(1)"
    @keydown.up.prevent="move(-1)"
  >
    <div class="palette-search">
      <Search /><input
        autofocus
        ref="field"
        v-model="query"
        @keydown.enter.prevent="choose(selected)"
        placeholder="Find a command…"
        aria-label="Find a command"
      /><kbd>Esc</kbd>
    </div>
    <div class="palette-items" role="listbox">
      <button
        role="option"
        v-for="(action, i) in matches"
        :key="action.label"
        :aria-selected="selected === i"
        @mousemove="selected = i"
        @click="choose(i)"
      >
        {{ action.label
        }}<kbd v-if="action.key"
          >{{ modifier }}{{ action.key.toUpperCase().replace('SHIFT+', '⇧').replace('BACKSPACE', '⌫') }}</kbd
        ><CornerDownLeft v-else />
      </button>
      <p v-if="!matches.length">No matching commands</p>
    </div>
  </dialog>
</template>
