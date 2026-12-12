<script setup lang="ts">
import dayjs from 'dayjs'
import { Paperclip } from 'lucide-vue-next'
import type { Summary } from '../mygo'
defineProps<{ email: Summary }>()
</script>
<template>
  <article class="mail-row" :class="{ unread: !email.isOpen }">
    <div class="flex items-center gap-2">
      <h3 class="truncate grow">{{ email.sender[0] || email.sender[1] || 'Unknown sender' }}</h3>
      <Paperclip v-if="email.files.length" :size="13" />
      <time :title="new Date(email.received).toLocaleString()">{{
        dayjs(email.received).format(dayjs(email.received).isSame(dayjs(), 'day') ? 'HH:mm:ss' : 'MMM D')
      }}</time>
    </div>
    <p class="truncate">{{ email.subject.trim() || '(No subject)' }}</p>
    <div class="truncate muted">{{ email.excerpt || 'No message body' }}</div>
  </article>
</template>
