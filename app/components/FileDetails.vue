<script setup lang="ts">
import { ArrowUpRight, Download, FileText, History, RotateCcw, Star, X } from '@lucide/vue'
import { displayDate, kindLabels, type DemoFile, type FileVersion } from '~/data/demo'

const props = defineProps<{ entry: DemoFile, company: string, canWrite: boolean, localUrl?: string }>()
const emit = defineEmits<{
  close: []
  open: [DemoFile]
  download: [DemoFile]
  favorite: [DemoFile]
  restore: [FileVersion]
}>()
const tab = ref<'details' | 'versions'>('details')
const isFolder = computed(() => props.entry.kind === 'folder')
watch(() => props.entry.id, () => { tab.value = 'details' })
</script>

<template>
  <aside class="details-panel" aria-label="Información del archivo">
    <div class="details-heading">
      <h2>Detalles</h2>
      <button class="icon-button" aria-label="Cerrar detalles" @click="emit('close')"><X :size="18" /></button>
    </div>
    <div class="details-body">
      <button v-if="!isFolder" class="detail-preview" type="button" :aria-label="'Abrir ' + entry.name" @click="emit('open', entry)">
        <DocumentArtwork v-if="entry.kind === 'pdf'" :entry="entry" :company="company" />
        <span v-else-if="entry.kind === 'image'" class="detail-image"><img :src="localUrl || '/demo/plano.png'" :alt="entry.name"></span>
        <span v-else class="detail-placeholder"><FileBadge :kind="entry.kind" large /><span>{{ kindLabels[entry.kind] }}</span></span>
        <span class="preview-expand"><ArrowUpRight :size="15" /></span>
      </button>
      <div class="detail-identity">
        <FileBadge :kind="entry.kind" />
        <div><h3>{{ entry.name }}</h3><p>{{ kindLabels[entry.kind] }}<template v-if="!isFolder"> · {{ entry.size }}</template></p></div>
        <button v-if="!isFolder" class="icon-button detail-star" :class="{ 'is-starred': entry.favorite }" :aria-label="entry.favorite ? 'Quitar de favoritos' : 'Marcar como favorito'" :aria-pressed="Boolean(entry.favorite)" @click="emit('favorite', entry)"><Star :size="17" /></button>
      </div>
      <div v-if="!isFolder" class="detail-actions">
        <button class="button button-outline" @click="emit('open', entry)"><ArrowUpRight :size="15" /> Abrir archivo</button>
        <button class="icon-button detail-download" aria-label="Descargar archivo" @click="emit('download', entry)"><Download :size="16" /></button>
      </div>
      <div class="detail-tabs" aria-label="Información del archivo">
        <button class="detail-tab" :class="{ active: tab === 'details' }" :aria-pressed="tab === 'details'" @click="tab = 'details'">Información</button>
        <button v-if="!isFolder" class="detail-tab" :class="{ active: tab === 'versions' }" :aria-pressed="tab === 'versions'" @click="tab = 'versions'">Versiones <span>{{ entry.versions.length }}</span></button>
      </div>
      <dl v-if="tab === 'details'" class="file-metadata">
        <div><dt>Modificado</dt><dd>{{ displayDate(entry.updated) }}</dd></div>
        <div><dt>Responsable</dt><dd>{{ entry.owner }}</dd></div>
        <div v-if="!isFolder"><dt>Versión actual</dt><dd>v{{ entry.versions[0]?.number ?? 1 }}</dd></div>
        <div v-if="entry.description" class="metadata-description"><dt>Descripción</dt><dd>{{ entry.description }}</dd></div>
      </dl>
      <ul v-else class="version-list">
        <li v-for="(version, index) in entry.versions" :key="version.number">
          <span class="version-icon"><component :is="index ? History : FileText" :size="16" /></span>
          <div><strong>Versión {{ version.number }} <span v-if="!index" class="version-current">Actual</span></strong><small>{{ displayDate(version.updated) }} · {{ version.owner }}</small></div>
          <button v-if="index && canWrite" class="icon-button" :aria-label="'Restaurar versión ' + version.number" @click="emit('restore', version)"><RotateCcw :size="15" /></button>
        </li>
      </ul>
    </div>
  </aside>
</template>
