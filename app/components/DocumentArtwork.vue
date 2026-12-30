<script setup lang="ts">
import type { DemoFile } from '~/data/demo'

defineProps<{ entry: DemoFile, company: string }>()
</script>

<template>
  <div class="document-artwork" aria-hidden="true">
    <div class="document-paper">
      <div class="document-brand"><TrunkMark /> <span>{{ company }}</span></div>
      <div class="document-rule" />
      <div class="document-title">{{ entry.name.replace(/\.[^.]+$/, '') }}</div>
      <div class="document-subtitle">Noviembre 2026</div>
      <div class="document-bars"><i /><i /><i /><i /><i /><i /><i /><i /></div>
      <div class="document-lines"><i /><i /><i /></div>
    </div>
  </div>
</template>
