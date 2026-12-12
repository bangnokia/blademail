<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { Search, X, Paperclip, SearchX } from 'lucide-vue-next'
import { useVirtualizer } from '@tanstack/vue-virtual'
import { useAppStore } from '../stores/appStore'
import { modifier } from '../lib/utils'
import MailItem from './MailItem.vue'
import ButtonDeleteAllEmails from './mailbox/ButtonDeleteAllEmails.vue'
const store = useAppStore()
const route = useRoute()
const search = ref<HTMLInputElement>()
const list = ref<HTMLElement>()
const rows = useVirtualizer(
  computed(() => ({
    count: store.filteredEmails.length,
    getScrollElement: () => list.value ?? null,
    estimateSize: () => 84,
    overscan: 5
  }))
)
defineExpose({
  focusSearch() {
    search.value?.focus()
    search.value?.select()
  }
})
watch(
  [() => route.params.id, () => store.collapsed, () => rows.value.getVirtualItems().length > 0],
  ([id]) => {
    if (!id) return
    const index = store.filteredEmails.findIndex((m) => m.id === id)
    if (index >= 0) rows.value.scrollToIndex(index, { align: 'auto' })
  },
  { flush: 'post' }
)
watch(
  [() => store.selectedSender, () => store.project, () => store.attachmentsOnly, () => store.query],
  () => {
    if (list.value) list.value.scrollTop = 0
  }
)
</script>
<template>
  <div class="list-title">
    <h2>Inbox</h2>
    <span class="count">{{ store.filteredEmails.length }}</span
    ><ButtonDeleteAllEmails />
  </div>
  <div class="search-box">
    <Search /><input
      ref="search"
      v-model="store.query"
      placeholder="Search messages"
      aria-label="Search messages"
      @keydown.esc="store.query = ''"
    /><button v-if="store.query" aria-label="Clear search" @click="store.query = ''"><X /></button
    ><kbd v-else>{{ modifier }}F</kbd>
  </div>
  <div class="filters">
    <select v-model="store.selectedSender" aria-label="Filter sender">
      <option value="">All senders</option>
      <option v-for="s in store.senders" :key="s">{{ s }}</option>
    </select>
    <select v-if="store.projects.length" v-model="store.project" aria-label="Filter project">
      <option value="">All projects</option>
      <option v-for="project in store.projects" :key="project">{{ project }}</option>
    </select>
    <button
      title="With attachments"
      class="icon ml-auto"
      :aria-pressed="store.attachmentsOnly"
      @click="store.attachmentsOnly = !store.attachmentsOnly"
    >
      <Paperclip />
    </button>
  </div>
  <div class="message-list" ref="list">
    <div class="virtual-list" :style="{ height: rows.getTotalSize() + 'px' }">
      <RouterLink
        v-for="row in rows.getVirtualItems()"
        :key="store.filteredEmails[row.index].id"
        :style="{ transform: `translateY(${row.start}px)` }"
        replace
        :to="`/emails/${store.filteredEmails[row.index].id}`"
      >
        <MailItem :email="store.filteredEmails[row.index]" />
      </RouterLink>
    </div>
    <div v-if="!store.filteredEmails.length" class="placeholder">
      <SearchX />No matching messages<button class="link" @click="store.resetFilters">Clear filters</button>
    </div>
  </div>
</template>
