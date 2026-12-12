<script setup lang="ts">
import { ref } from 'vue'
import type { SpamReport, Email } from '../../lib/types'
import { Desktop } from '../../mygo'

const emit = defineEmits<{ updateSpamReport: [report: SpamReport] }>()
const { email } = defineProps<{ email: Email }>()
const loading = ref(false)
const failed = ref(false)
async function check() {
  loading.value = true
  failed.value = false
  try {
    emit('updateSpamReport', await Desktop.checkSpam(email.raw))
  } catch {
    failed.value = true
  } finally {
    loading.value = false
  }
}
</script>
<template>
  <template v-if="email.spamReport">
    <h2 class="text-base font-semibold mb-4">Spam score: {{ email.spamReport.score }}</h2>
    <div v-for="(rule, i) in email.spamReport.rules" :key="i" class="url-row">
      <span>{{ rule.description }}</span><strong>{{ rule.score }}</strong>
    </div>
    <pre v-if="!email.spamReport.rules?.length" class="whitespace-pre-wrap">{{
      email.spamReport.report
    }}</pre>
  </template>
  <template v-else>
    <p>This sends the entire message, including attachments, to Postmark.</p>
    <button class="btn primary mt-4" :disabled="loading" @click="check">
      {{ loading ? 'Checking…' : 'Send to Postmark for spam check' }}
    </button>
    <p role="alert" v-if="failed">Spam check failed. Please try again.</p>
  </template>
</template>
