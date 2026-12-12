<script setup lang="ts">
import { ref } from 'vue'
import { Trash2 } from 'lucide-vue-next'
import { useAppStore } from '../../stores/appStore'
const store = useAppStore()
const dialog = ref<HTMLDialogElement>()
const through = ref('')
const count = ref(0)
function confirm() {
  through.value = store.emails[0].id
  count.value = store.emails.length
  dialog.value?.showModal()
}
function clear() {
  dialog.value?.close()
  store.clear(through.value)
}
</script>
<template>
  <button class="icon danger ml-auto" title="Clear inbox" aria-label="Clear inbox" @click="confirm">
    <Trash2 />
  </button>
  <dialog ref="dialog" aria-labelledby="clear-title">
    <h2 id="clear-title">Clear the entire inbox?</h2>
    <p>
      Delete all {{ count }} messages from this device, including messages hidden by filters. This can’t be
      undone.
    </p>
    <div class="actions">
      <button autofocus class="btn" @click="dialog?.close()">Cancel</button
      ><button class="btn destructive" @click="clear">Delete all</button>
    </div>
  </dialog>
</template>
