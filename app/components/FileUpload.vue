<script setup lang="ts">
import { CircleAlert, CloudUpload, FileUp, X } from '@lucide/vue'
import type { DemoFile } from '~/data/demo'

const props = defineProps<{ existing: DemoFile[] }>()
const emit = defineEmits<{ close: [], complete: [File[]] }>()
const input = useTemplateRef<HTMLInputElement>('picker')
const chosen = ref<File[]>([])
const progress = ref(0)
const uploading = ref(false)
const confirmed = ref(false)
const dragging = ref(false)
let timer: ReturnType<typeof setInterval> | undefined

const conflicts = computed(() => chosen.value.filter(file => props.existing.some(item => item.kind !== 'folder' && item.name.toLowerCase() === file.name.toLowerCase())))
const allowed = computed(() => chosen.value.length > 0 && (conflicts.value.length === 0 || confirmed.value))
onUnmounted(() => clearInterval(timer))

function append(list: FileList | null) {
  if (!list || uploading.value) return
  const unique = new Map(chosen.value.map(file => [file.name.toLowerCase(), file]))
  for (const file of list) unique.set(file.name.toLowerCase(), file)
  chosen.value = [...unique.values()]
  confirmed.value = false
}

function drop(event: DragEvent) {
  dragging.value = false
  append(event.dataTransfer?.files ?? null)
}

function startUpload() {
  if (!allowed.value || uploading.value) return
  uploading.value = true
  timer = setInterval(() => {
    progress.value = Math.min(progress.value + 20, 100)
    if (progress.value === 100) {
      clearInterval(timer)
      emit('complete', chosen.value)
    }
  }, 160)
}
</script>

<template>
  <TrunkDialog title="Subir archivos" @close="emit('close')">
    <div class="dialog-header">
      <div><h2>Subir archivos</h2><p>Agrega documentos a la carpeta actual.</p></div>
      <button class="icon-button" aria-label="Cerrar carga" @click="emit('close')"><X :size="20" /></button>
    </div>
    <div class="dialog-body">
      <input ref="picker" type="file" multiple hidden @change="append(($event.target as HTMLInputElement).files)">
      <button type="button" class="upload-zone" :class="{ dragging }" :disabled="uploading" @click="input?.click()" @dragover.prevent="dragging = true" @dragleave="dragging = false" @drop.prevent="drop">
        <span class="empty-icon"><CloudUpload :size="26" /></span>
        <strong>Elige archivos o arrástralos aquí</strong>
        <span>Los archivos se conservan en este recorrido de prueba.</span>
      </button>
      <ul v-if="chosen.length" class="upload-list">
        <li v-for="item in chosen" :key="item.name">
          <FileUp :size="16" /><span>{{ item.name }}</span>
          <button class="icon-button" :aria-label="'Quitar ' + item.name" :disabled="uploading" @click="chosen = chosen.filter(file => file !== item); confirmed = false"><X :size="16" /></button>
        </li>
      </ul>
      <div v-if="conflicts.length" class="inline-warning">
        <CircleAlert :size="17" />
        <label><input v-model="confirmed" type="checkbox" :disabled="uploading"> Publicar {{ conflicts.length === 1 ? 'una versión nueva del archivo existente' : 'versiones nuevas de los archivos existentes' }}.</label>
      </div>
      <div v-if="uploading" class="upload-progress"><progress :value="progress" max="100" aria-label="Progreso de carga" /> <span>{{ progress }} %</span></div>
    </div>
    <div class="dialog-footer">
      <button class="button button-outline" @click="emit('close')">Cancelar</button>
      <button class="button button-primary" :disabled="!allowed || uploading" @click="startUpload">Subir {{ chosen.length || '' }} {{ chosen.length === 1 ? 'archivo' : 'archivos' }}</button>
    </div>
  </TrunkDialog>
</template>
