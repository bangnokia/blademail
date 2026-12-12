<script setup lang="ts">
import { useAppStore } from '../stores/appStore'
import BodyTabs from '../components/email/BodyTabs.vue'
import Header from '../components/email/Header.vue'
const store = useAppStore()
</script>
<template>
  <div v-if="store.current" :key="store.current.id" class="message" :data-email-id="store.current.id">
    <Header :email="store.current" @delete="store.remove" />
    <BodyTabs :email="store.current" />
  </div>
  <div v-else class="placeholder" role="status">
    {{ store.readError ? 'Could not load this message.' : 'Opening message…' }}
  </div>
</template>
