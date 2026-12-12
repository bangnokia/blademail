<script setup lang="ts">
import { computed, ref, defineAsyncComponent } from 'vue'
import type { Email } from '../../lib/types'
import { useAppStore } from '../../stores/appStore'
import { headers, tabs } from '../../lib/utils'
import Preview from './Preview.vue'
import LinksChecker from './LinksChecker.vue'
import SpamAssassin from './SpamAssassin.vue'
const SourceViewer = defineAsyncComponent(() => import('./SourceViewer.vue'))
const { email } = defineProps<{ email: Email }>()
const store = useAppStore()
const query = ref('')
const fields = computed(() => headers(email.raw))
const results = computed(() =>
  fields.value.filter((h) => `${h.name} ${h.value}`.toLowerCase().includes(query.value.trim().toLowerCase()))
)
const bytes = computed(() => new Blob([email.raw]).size)
</script>
<template>
  <nav class="tabs" aria-label="Message views">
    <button v-for="tab in tabs" :key="tab" :aria-pressed="store.tab === tab" @click="store.tab = tab">
      {{ tab }}<span v-if="tab === 'Links' && email.links.length">{{ email.links.length }}</span>
    </button>
  </nav>
  <Preview v-if="store.tab === 'Preview'" :email="email" />
  <SourceViewer v-if="store.tab === 'Source'" :email="email" />
  <section v-if="store.tab === 'Headers'" class="analysis-panel">
    <input type="search" v-model="query" aria-label="Search headers" placeholder="Search headers…" />
    <dl class="details">
      <template v-for="(field, i) in results" :key="i"
        ><dt>{{ field.name }}</dt>
        <dd>
          <button title="Copy value" @click="store.copy(field.value)">{{ field.value }}</button>
        </dd></template
      >
    </dl>
    <p v-if="!results.length">No matching headers</p>
  </section>
  <div v-show="store.tab === 'Links'" class="analysis-panel"><LinksChecker :email="email" /></div>
  <div v-show="store.tab === 'Analysis'" class="analysis-panel">
    <h3>Message checks</h3>
    <dl class="checks">
      <div>
        <dt>Message size</dt>
        <dd>{{ (bytes / 1024).toFixed(1) }} KB</dd>
      </div>
      <div>
        <dt>Images missing alt text</dt>
        <dd>{{ email.missingAlt }}</dd>
      </div>
      <div>
        <dt>Subject length</dt>
        <dd>{{ email.subject.length }} characters</dd>
      </div>
      <div>
        <dt>Attachments</dt>
        <dd>{{ email.attachments.length }}</dd>
      </div>
    </dl>
    <h3>SpamAssassin</h3>
    <SpamAssassin :email="email" @update-spam-report="email.spamReport = $event" />
  </div>
</template>
