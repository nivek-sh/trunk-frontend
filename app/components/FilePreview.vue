<script setup lang="ts">
import { Download, Eye, FileText, Pencil, X } from '@lucide/vue'
import { kindLabels, type DemoFile } from '~/data/demo'

const props = defineProps<{ entry: DemoFile, company: string, canWrite: boolean, localUrl?: string }>()
const emit = defineEmits<{ close: [], download: [DemoFile], save: [string] }>()
const office = computed(() => ['docx', 'xlsx', 'pptx'].includes(props.entry.kind))
const filename = computed(() => props.entry.name.replace(/\.[^.]+$/, ''))
const documentText = ref(props.entry.description ?? 'Documento de trabajo compartido para el equipo. Este contenido permite recorrer el modo de edición de Trunk.')
</script>

<template>
  <TrunkDialog :title="entry.name" wide @close="emit('close')">
    <div class="dialog-header">
      <div class="dialog-file-title"><FileBadge :kind="entry.kind" /><div><h2>{{ entry.name }}</h2><p>{{ kindLabels[entry.kind] }} · {{ entry.size }}</p></div></div>
      <div class="dialog-tools">
        <button class="button button-outline" @click="emit('download', entry)"><Download :size="16" /><span>Descargar</span></button>
        <button class="icon-button" aria-label="Cerrar vista previa" @click="emit('close')"><X :size="20" /></button>
      </div>
    </div>
    <div v-if="office" class="office-toolbar">
      <strong>Editor Office</strong>
      <span class="office-mode"><component :is="canWrite ? Pencil : Eye" :size="14" /> {{ canWrite ? 'Coedición simulada' : 'Solo lectura' }}</span>
      <button v-if="canWrite" class="button button-primary" @click="emit('save', documentText)">Guardar versión</button>
    </div>
    <div class="preview-stage">
      <iframe v-if="entry.kind === 'pdf' && localUrl" class="pdf-frame" :src="localUrl" title="Documento PDF" />
      <img v-else-if="entry.kind === 'image'" class="preview-image" :src="localUrl || '/demo/plano.png'" :alt="entry.name">
      <article v-else-if="entry.kind === 'pdf' || office" class="preview-paper">
        <div class="preview-paper-company"><TrunkMark /> {{ company }}</div>
        <h3>{{ filename }}</h3>
        <p v-if="entry.kind === 'pdf'">{{ entry.description || 'Documento compartido del espacio de trabajo.' }}</p>
        <template v-else-if="entry.kind === 'xlsx'">
          <table class="sample-sheet"><thead><tr><th>Sede</th><th>Turno 1</th><th>Turno 2</th><th>Total</th></tr></thead><tbody><tr><th>Santiago Centro</th><td>12</td><td>8</td><td>20</td></tr><tr><th>Providencia</th><td>9</td><td>7</td><td>16</td></tr><tr><th>Maipú</th><td>7</td><td>5</td><td>12</td></tr></tbody></table>
        </template>
        <div v-if="entry.kind === 'pdf'" class="preview-chart" aria-label="Gráfico ilustrativo de actividad"><i /><i /><i /><i /><i /><i /><i /><i /></div>
        <textarea v-else-if="canWrite" v-model="documentText" class="office-text" aria-label="Contenido de muestra del documento" />
        <p v-else>{{ documentText }}</p>
      </article>
      <div v-else class="empty-state">
        <span class="empty-icon"><FileText :size="28" /></span>
        <h3>Este archivo se puede descargar</h3>
        <p>{{ kindLabels[entry.kind] }} · {{ entry.size }}</p>
        <button class="button button-primary" @click="emit('download', entry)"><Download :size="16" /> Descargar</button>
      </div>
    </div>
  </TrunkDialog>
</template>
