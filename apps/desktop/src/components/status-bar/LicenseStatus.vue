<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { KeyRound } from 'lucide-vue-next'
import { Desktop } from '../../mygo'
const dialog = ref<HTMLDialogElement>()
const key = ref('')
const registered = ref(false)
const loading = ref(false)
const error = ref('')

onMounted(async () => {
  loading.value = true
  try {
    const saved = await Desktop.license()
    if (saved) registered.value = await Desktop.verify(saved, false)
  } catch {
    error.value = 'Could not check the saved license.'
  } finally {
    loading.value = false
  }
})

function reset() {
  key.value = ''
  error.value = ''
}

async function submit() {
  if (loading.value || !key.value) return
  loading.value = true
  try {
    if (await Desktop.verify(key.value, true)) {
      registered.value = true
      dialog.value?.close()
    } else error.value = 'Invalid license key.'
  } catch {
    error.value = 'Could not verify your license. Please try again.'
  } finally {
    loading.value = false
  }
}
</script>
<template>
  <button
    class="license"
    :aria-label="registered ? 'Registered' : 'Activate license'"
    @click="dialog?.showModal()"
  >
    <KeyRound /><span>{{ registered ? 'Registered' : 'Activate license' }}</span>
  </button>
  <dialog
    ref="dialog"
    aria-labelledby="license-title"
    @close="reset"
  >
    <form @submit.prevent="submit">
      <h2 id="license-title">{{ registered ? 'Update license' : 'Activate Blade Mail' }}</h2>
      <label for="key">License key</label>
      <input
        id="key"
        v-model.trim="key"
        type="password"
        required
        autofocus
        autocomplete="off"
        placeholder="Enter your license key"
      />
      <p role="alert" v-if="error">{{ error }}</p>
      <div class="actions">
        <button type="button" class="btn" @click="dialog?.close()">Cancel</button
        ><button class="btn primary" :disabled="loading || !key">
          {{ loading ? 'Checking…' : 'Verify license' }}
        </button>
      </div>
    </form>
  </dialog>
</template>
