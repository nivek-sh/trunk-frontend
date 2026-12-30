<script setup lang="ts">
import { Archive, File, FileText, FolderClosed, Image, Presentation, Sheet } from '@lucide/vue'
import type { FileKind } from '~/data/demo'

defineProps<{ kind: FileKind, large?: boolean }>()
const icons = { folder: FolderClosed, pdf: FileText, docx: FileText, xlsx: Sheet, pptx: Presentation, image: Image, zip: Archive, other: File }
</script>

<template>
  <span class="file-icon" :class="['file-icon-' + kind, { 'file-icon-large': large }]" aria-hidden="true">
    <component :is="icons[kind]" :size="large ? 24 : 17" :stroke-width="1.7" />
  </span>
</template>
