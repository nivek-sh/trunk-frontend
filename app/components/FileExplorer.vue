<script setup lang="ts">
import {
  ArrowDown, ArrowUpRight, ChevronLeft, ChevronRight, CircleAlert,
  CloudUpload, Download, Ellipsis, FileSearch, FolderClosed, FolderPlus, Grid2X2, List,
  LoaderCircle, PanelRight, Search, SlidersHorizontal, Star, X,
} from '@lucide/vue'
import {
  account, defaultSelection, displayDate, initials, kindFrom, kindLabels, sampleDownloads, stateLabels, viewLabels,
  type DemoFile, type FileKind, type FileVersion,
} from '~/data/demo'

const route = useRoute()
const { tenant, tenantId, state, view, files, canWrite, blocked, location } = useTrunkDemo()
const folderId = computed(() => typeof route.query.carpeta === 'string' ? route.query.carpeta : null)
const currentFolder = computed(() => files.value.find(entry => entry.id === folderId.value && entry.kind === 'folder'))
const folderPath = computed(() => {
  const path: DemoFile[] = []
  let folder = currentFolder.value
  while (folder) {
    path.unshift(folder)
    const parent = folder.parent
    folder = files.value.find(entry => entry.id === parent)
  }
  return path
})

const search = ref('')
const typeFilter = ref<FileKind | 'all'>('all')
const sort = ref<'default' | 'name' | 'oldest'>('default')
const layout = ref<'list' | 'grid'>('list')
const page = ref(1)
const pageSize = 8
const selectedId = ref(!folderId.value && view.value === 'archivos' ? defaultSelection[tenantId.value] : '')
const detailOpened = ref(false)
const checked = ref<string[]>([])
const menu = ref<string | null>(null)
const modal = ref<'upload' | 'folder' | 'preview' | 'restore' | null>(null)
const previewId = ref('')
const localUrls = useState<Record<string, string>>('trunk-demo-local-files', () => ({}))
const notice = ref('')
let noticeTimer: ReturnType<typeof setTimeout> | undefined
const folderName = ref('')
const folderError = ref('')
const restoring = ref<FileVersion>()

const title = computed(() => currentFolder.value?.name ?? viewLabels[view.value])
const subtitle = computed(() => {
  if (currentFolder.value) return 'Archivos y carpetas de este espacio.'
  if (view.value === 'recientes') return 'Documentos actualizados recientemente.'
  if (view.value === 'favoritos') return 'Acceso rápido a tus archivos marcados.'
  if (view.value === 'compartidos') return 'Documentos compartidos en tu empresa.'
  return 'Explora y organiza los documentos de tu equipo.'
})
const base = computed(() => {
  if (state.value === 'vacio') return []
  if (view.value === 'favoritos') return files.value.filter(entry => entry.favorite)
  if (view.value === 'compartidos') return files.value.filter(entry => entry.shared)
  if (view.value === 'recientes') return files.value.filter(entry => entry.kind !== 'folder').toSorted((a, b) => b.updated.localeCompare(a.updated))
  return files.value.filter(entry => entry.parent === (currentFolder.value?.id ?? null))
})
const filtered = computed(() => {
  const needle = search.value.trim().toLocaleLowerCase('es-CL')
  const matches = base.value.filter(entry => (typeFilter.value === 'all' || typeFilter.value === entry.kind)
    && (!needle || entry.name.toLocaleLowerCase('es-CL').includes(needle)))
  if (sort.value === 'name') return matches.toSorted((a, b) => a.name.localeCompare(b.name, 'es'))
  if (sort.value === 'oldest') return matches.toSorted((a, b) => a.updated.localeCompare(b.updated))
  return matches
})
const pageCount = computed(() => Math.max(1, Math.ceil(filtered.value.length / pageSize)))
const rows = computed(() => filtered.value.slice((page.value - 1) * pageSize, page.value * pageSize))
const detail = computed(() => ['normal', 'cuota'].includes(state.value) ? filtered.value.find(entry => entry.id === selectedId.value) : undefined)
const preview = computed(() => files.value.find(entry => entry.id === previewId.value))
const allChecked = computed(() => rows.value.length > 0 && rows.value.every(entry => checked.value.includes(entry.id)))
const filteredEmpty = computed(() => !filtered.value.length && (search.value.trim() || typeFilter.value !== 'all'))
const uploaderTarget = computed(() => files.value.filter(entry => entry.parent === (currentFolder.value?.id ?? null)))

watch([tenantId, folderId, view], () => {
  selectedId.value = !folderId.value && view.value === 'archivos' ? defaultSelection[tenantId.value] : ''
  detailOpened.value = false
  search.value = ''
  typeFilter.value = 'all'
  checked.value = []
  page.value = 1
})
watch([search, typeFilter, sort], () => { page.value = 1; checked.value = [] })
watch(pageCount, count => { page.value = Math.min(page.value, count) })
watch(() => route.fullPath, closeMenu)
onUnmounted(() => clearTimeout(noticeTimer))

function closeMenu() {
  menu.value = null
}

function toggleMenu(key: string) {
  menu.value = menu.value === key ? null : key
}

function notify(message: string) {
  notice.value = message
  clearTimeout(noticeTimer)
  noticeTimer = setTimeout(() => { notice.value = '' }, 4200)
}

function selectRow(entry: DemoFile) {
  selectedId.value = entry.id
  detailOpened.value = true
  closeMenu()
}

function openEntry(entry: DemoFile) {
  closeMenu()
  if (entry.kind === 'folder') {
    return navigateTo(location('files', { folder: entry.id }))
  }
  selectRow(entry)
  previewId.value = entry.id
  modal.value = 'preview'
}

function toggleFavorite(entry: DemoFile) {
  entry.favorite = !entry.favorite
  closeMenu()
  notify(entry.favorite ? 'Añadido a favoritos.' : 'Quitado de favoritos.')
}

function closeDetails() {
  selectedId.value = ''
  detailOpened.value = false
}

function togglePageSelection() {
  const ids = rows.value.map(entry => entry.id)
  checked.value = allChecked.value
    ? checked.value.filter(id => !ids.includes(id))
    : [...new Set([...checked.value, ...ids])]
}

function versionUrl(entry: DemoFile, version = entry.versions[0]?.number) {
  return localUrls.value[entry.id + '/' + version]
}

function download(entry: DemoFile) {
  const local = versionUrl(entry)
  const sample = sampleDownloads[entry.kind]
  const link = document.createElement('a')
  if (local) {
    link.href = local
    link.download = entry.name
  } else if (sample) {
    link.href = '/demo/' + sample
    link.download = entry.name.replace(/\.[^.]+$/, '') + '.' + sample.split('.').pop()
  } else {
    notify('Este archivo de muestra no está disponible para descargar.')
    return
  }
  link.click()
  closeMenu()
  notify(local ? 'Descarga iniciada.' : 'Descarga de muestra iniciada.')
}

function publishVersion(entry: DemoFile, size: string, description = entry.description, url = versionUrl(entry)) {
  entry.updated = new Date().toISOString().slice(0, 10)
  entry.owner = account.name
  entry.size = size
  entry.description = description
  const number = (entry.versions[0]?.number ?? 0) + 1
  entry.versions.unshift({ number, updated: entry.updated, owner: entry.owner, size, description })
  if (url) localUrls.value[entry.id + '/' + number] = url
}

function completedUpload(uploaded: File[]) {
  if (!canWrite.value) return
  const parent = currentFolder.value?.id ?? null
  const target = state.value === 'vacio' ? [] : uploaderTarget.value
  let latest: DemoFile | undefined
  for (const incoming of uploaded) {
    const size = incoming.size < 1024 * 1024
      ? `${new Intl.NumberFormat('es-CL', { maximumFractionDigits: 1 }).format(incoming.size / 1024)} KB`
      : `${new Intl.NumberFormat('es-CL', { maximumFractionDigits: 1 }).format(incoming.size / (1024 * 1024))} MB`
    let entry = target.find(item => item.kind !== 'folder' && item.name.toLowerCase() === incoming.name.toLowerCase())
    if (!entry) {
      entry = { id: crypto.randomUUID(), parent, name: incoming.name, kind: kindFrom(incoming.name), updated: '', owner: '', size, versions: [] }
      files.value.unshift(entry)
    }
    const body = entry.kind === 'pdf' ? new Blob([incoming], { type: 'application/pdf' }) : incoming
    publishVersion(entry, size, entry.description, URL.createObjectURL(body))
    latest = entry
  }
  if (latest) selectRow(latest)
  modal.value = null
  if (state.value === 'vacio') navigateTo(location('files', { state: 'normal', folder: folderId.value }))
  notify(uploaded.length === 1 ? 'Archivo subido.' : `${uploaded.length} archivos subidos.`)
}

function createFolder() {
  if (!canWrite.value) return
  const name = folderName.value.trim()
  if (!name) return
  if (uploaderTarget.value.some(entry => entry.name.toLowerCase() === name.toLowerCase())) {
    folderError.value = 'Ya existe un elemento con ese nombre.'
    return
  }
  const entry: DemoFile = {
    id: crypto.randomUUID(), parent: currentFolder.value?.id ?? null, name, kind: 'folder',
    updated: new Date().toISOString().slice(0, 10), owner: account.name, size: '—', versions: [],
  }
  files.value.unshift(entry)
  modal.value = null
  if (state.value === 'vacio') navigateTo(location('files', { state: 'normal', folder: folderId.value }))
  selectRow(entry)
  notify('Carpeta creada.')
}

function savePreview(content: string) {
  if (!preview.value || !canWrite.value) return
  publishVersion(preview.value, preview.value.size, content)
  modal.value = null
  notify('Nueva versión guardada.')
}

function restoreVersion() {
  if (!detail.value || !restoring.value || !canWrite.value) return
  const persistedUrl = versionUrl(detail.value, restoring.value.number)
  publishVersion(detail.value, restoring.value.size, restoring.value.description ?? detail.value.description, persistedUrl ?? '')
  modal.value = null
  notify(`Versión ${restoring.value.number} restaurada como una versión nueva.`)
}

function beginFolder() {
  folderName.value = ''
  folderError.value = ''
  modal.value = 'folder'
}

function clearFilters() {
  search.value = ''
  typeFilter.value = 'all'
  sort.value = 'default'
}
</script>

<template>
  <TrunkShell :title="title" @keydown.esc="closeMenu">
    <div class="explorer" :class="{ 'with-details': detail, 'details-opened': detailOpened }">
      <section class="file-area" aria-labelledby="explorer-title">
        <div v-if="folderPath.length" class="folder-breadcrumb" aria-label="Ruta de carpeta">
          <NuxtLink :to="location('files')">Todos los archivos</NuxtLink>
          <template v-for="(folder, index) in folderPath" :key="folder.id">
            <ChevronRight :size="13" aria-hidden="true" />
            <NuxtLink v-if="index < folderPath.length - 1" :to="location('files', { folder: folder.id })">{{ folder.name }}</NuxtLink>
            <span v-else aria-current="location">{{ folder.name }}</span>
          </template>
        </div>
        <div class="page-heading">
          <div>
            <h1 id="explorer-title">{{ title }}</h1>
            <p>{{ subtitle }}</p>
          </div>
          <div v-if="canWrite && view === 'archivos' && state !== 'cargando' && state !== 'error'" class="heading-actions">
            <button class="button button-outline" @click="beginFolder"><FolderPlus :size="17" /><span>Nueva carpeta</span></button>
            <button class="button button-primary" @click="modal = 'upload'"><CloudUpload :size="17" /> Subir archivos</button>
          </div>
        </div>

        <div v-if="blocked" class="empty-state catalog-state">
          <span class="empty-icon"><CircleAlert :size="28" /></span>
          <h2>{{ stateLabels[state] }}</h2>
          <p>{{ state === 'suspendida' ? 'La biblioteca está temporalmente deshabilitada para esta empresa.' : 'Este dominio aún no tiene un espacio de trabajo asignado.' }}</p>
          <NuxtLink :to="location('files', { state: 'normal' })" class="button button-outline">Volver a la biblioteca</NuxtLink>
        </div>
        <template v-else>
          <div v-if="state === 'cuota'" class="inline-warning quota-warning">
            <CircleAlert :size="18" /><span><strong>Almacenamiento al límite.</strong> Puedes consultar y descargar archivos existentes.</span>
          </div>
          <div class="file-toolbar">
            <label class="search-box">
              <Search :size="17" /><input v-model="search" type="search" aria-label="Buscar archivos" placeholder="Buscar en esta vista">
              <button v-if="search" type="button" class="icon-button clear-search" aria-label="Limpiar búsqueda" @click="search = ''"><X :size="15" /></button>
            </label>
            <div class="toolbar-right">
              <div class="filter-wrap">
                <button class="button button-outline filter-button" :class="{ 'is-filtering': typeFilter !== 'all' }" :aria-expanded="menu === 'filter'" @click="toggleMenu('filter')"><SlidersHorizontal :size="16" /><span>Filtrar</span></button>
                <div v-if="menu === 'filter'" class="popover filter-popover">
                  <div class="popover-heading"><strong>Filtrar y ordenar</strong></div>
                  <label class="field-label">Tipo de archivo
                    <select v-model="typeFilter">
                      <option value="all">Todos los tipos</option>
                      <option v-for="(label, kind) in kindLabels" :key="kind" :value="kind">{{ label }}</option>
                    </select>
                  </label>
                  <label class="field-label">Orden
                    <select v-model="sort">
                      <option value="default">Predeterminado</option>
                      <option value="name">Nombre de A a Z</option>
                      <option value="oldest">Fecha más antigua primero</option>
                    </select>
                  </label>
                  <button class="menu-option" @click="clearFilters(); closeMenu()">Restablecer filtros</button>
                </div>
              </div>
              <div class="view-toggle" aria-label="Vista del listado">
                <button class="icon-button" :class="{ active: layout === 'list' }" aria-label="Vista de lista" :aria-pressed="layout === 'list'" @click="layout = 'list'"><List :size="17" /></button>
                <button class="icon-button" :class="{ active: layout === 'grid' }" aria-label="Vista de cuadrícula" :aria-pressed="layout === 'grid'" @click="layout = 'grid'"><Grid2X2 :size="16" /></button>
              </div>
            </div>
          </div>

          <div v-if="checked.length" class="selection-bar">
            <strong>{{ checked.length }} {{ checked.length === 1 ? 'elemento seleccionado' : 'elementos seleccionados' }}</strong>
            <button class="quiet-button" @click="checked = []"><X :size="15" /> Limpiar selección</button>
          </div>

          <button v-if="menu" class="menu-overlay file-menu-overlay" aria-label="Cerrar opciones" tabindex="-1" @click="closeMenu" />
          <div v-if="state === 'cargando'" class="empty-state catalog-state" role="status">
            <LoaderCircle :size="28" class="loading-icon" /><h2>Cargando archivos</h2><div class="skeleton-list"><i /><i /><i /></div>
          </div>
          <div v-else-if="state === 'error'" class="empty-state catalog-state">
            <span class="empty-icon"><CircleAlert :size="28" /></span><h2>No se pudo cargar la biblioteca</h2><p>Vuelve a intentar para recuperar el listado.</p>
            <NuxtLink :to="location('files', { state: 'normal', view, folder: folderId })" class="button button-primary">Reintentar</NuxtLink>
          </div>
          <div v-else-if="!rows.length" class="empty-state catalog-state">
            <span class="empty-icon"><component :is="filteredEmpty ? FileSearch : FolderClosed" :size="29" /></span>
            <h2>{{ filteredEmpty ? 'No hay coincidencias' : 'No hay archivos en esta vista' }}</h2>
            <p>{{ filteredEmpty ? 'Prueba otra búsqueda o elimina los filtros.' : 'Los archivos aparecerán aquí cuando estén disponibles.' }}</p>
            <button v-if="filteredEmpty" class="button button-outline" @click="clearFilters">Limpiar filtros</button>
            <button v-else-if="canWrite && view === 'archivos'" class="button button-primary" @click="modal = 'upload'"><CloudUpload :size="17" /> Subir archivos</button>
          </div>
          <template v-else>
            <div v-if="layout === 'list'" class="table-frame">
              <table class="file-table">
                <colgroup><col class="check-col"><col><col class="date-col"><col class="owner-col"><col class="size-col"><col class="menu-col"></colgroup>
                <thead><tr>
                  <th scope="col"><input type="checkbox" aria-label="Seleccionar todos en esta página" :checked="allChecked" @change="togglePageSelection"></th>
                  <th scope="col"><button class="sort-button" :class="{ 'sort-active': sort === 'name' }" @click="sort = sort === 'name' ? 'default' : 'name'">Nombre <ArrowDown :size="13" /></button></th>
                  <th scope="col" class="date-cell">Modificado</th><th scope="col" class="owner-cell">Responsable</th>
                  <th scope="col" class="size-cell">Tamaño</th><th scope="col"><span class="sr-only">Opciones</span></th>
                </tr></thead>
                <tbody>
                  <tr v-for="entry in rows" :key="entry.id" :class="{ 'row-current': detail?.id === entry.id, 'row-checked': checked.includes(entry.id) }" @click="selectRow(entry)">
                    <td @click.stop><input v-model="checked" type="checkbox" :value="entry.id" :aria-label="'Seleccionar ' + entry.name"></td>
                    <td>
                      <div class="file-name-cell">
                        <button class="file-name" :title="entry.name" @click.stop="openEntry(entry)"><FileBadge :kind="entry.kind" /><span>{{ entry.name }}</span></button>
                        <Star v-if="entry.favorite" :size="13" class="favorite-indicator" aria-label="Favorito" />
                      </div>
                    </td>
                    <td class="date-cell"><time :datetime="entry.updated">{{ displayDate(entry.updated) }}</time></td>
                    <td class="owner-cell"><span class="file-owner"><span class="avatar avatar-small" :class="entry.owner === account.name ? 'plum' : entry.owner === 'Valentina Soto' ? 'amber' : 'blue'">{{ initials(entry.owner) }}</span><span>{{ entry.owner }}</span></span></td>
                    <td class="size-cell">{{ entry.size }}</td>
                    <td class="row-menu-cell" @click.stop>
                      <button class="icon-button row-menu" :aria-label="'Opciones de ' + entry.name" :aria-expanded="menu === entry.id" @click="toggleMenu(entry.id)"><Ellipsis :size="19" /></button>
                      <div v-if="menu === entry.id" class="popover row-popover">
                        <button class="menu-option" @click="openEntry(entry)"><ArrowUpRight :size="15" /> Abrir</button>
                        <button class="menu-option" @click="selectRow(entry)"><PanelRight :size="15" /> Ver detalles</button>
                        <template v-if="entry.kind !== 'folder'">
                          <button class="menu-option" @click="download(entry)"><Download :size="15" /> Descargar</button>
                          <button class="menu-option" @click="toggleFavorite(entry)"><Star :size="15" /> {{ entry.favorite ? 'Quitar de favoritos' : 'Añadir a favoritos' }}</button>
                        </template>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div v-else class="file-grid">
              <article v-for="entry in rows" :key="entry.id" class="file-grid-card" :class="{ 'grid-current': detail?.id === entry.id }">
                <button class="grid-file-open" @click="openEntry(entry)"><FileBadge :kind="entry.kind" large /><strong>{{ entry.name }}</strong><span>{{ kindLabels[entry.kind] }}<template v-if="entry.kind !== 'folder'"> · {{ entry.size }}</template></span></button>
                <button class="icon-button" :aria-label="'Detalles de ' + entry.name" @click="selectRow(entry)"><PanelRight :size="17" /></button>
              </article>
            </div>
            <div class="table-footer">
              <span>{{ filtered.length }} {{ filtered.length === 1 ? 'elemento' : 'elementos' }}</span>
              <div class="pagination" aria-label="Paginación">
                <button class="icon-button" aria-label="Página anterior" :disabled="page === 1" @click="page--"><ChevronLeft :size="17" /></button>
                <span>{{ page }} de {{ pageCount }}</span>
                <button class="icon-button" aria-label="Página siguiente" :disabled="page === pageCount" @click="page++"><ChevronRight :size="17" /></button>
              </div>
            </div>
          </template>
        </template>
      </section>

      <button v-if="detail && detailOpened" class="detail-overlay" aria-label="Cerrar detalles" @click="closeDetails" />
      <FileDetails
        v-if="detail" :entry="detail" :company="tenant.name" :can-write="canWrite" :local-url="versionUrl(detail)"
        @close="closeDetails" @open="openEntry" @download="download" @favorite="toggleFavorite"
        @restore="restoring = $event; modal = 'restore'"
      />
    </div>

    <FileUpload v-if="modal === 'upload' && canWrite" :existing="state === 'vacio' ? [] : uploaderTarget" @close="modal = null" @complete="completedUpload" />
    <FilePreview v-if="modal === 'preview' && preview" :entry="preview" :company="tenant.name" :can-write="canWrite" :local-url="versionUrl(preview)" @close="modal = null" @download="download" @save="savePreview" />
    <TrunkDialog v-if="modal === 'folder' && canWrite" title="Nueva carpeta" @close="modal = null">
      <form @submit.prevent="createFolder">
        <div class="dialog-header"><div><h2>Nueva carpeta</h2><p>Ubicación · {{ title }}</p></div><button type="button" class="icon-button" aria-label="Cerrar" @click="modal = null"><X :size="20" /></button></div>
        <div class="dialog-body"><label class="field-label">Nombre de la carpeta<input v-model="folderName" autofocus type="text" required maxlength="90" placeholder="Escribe un nombre" @input="folderError = ''"></label><p v-if="folderError" class="field-error" role="alert">{{ folderError }}</p></div>
        <div class="dialog-footer"><button type="button" class="button button-outline" @click="modal = null">Cancelar</button><button class="button button-primary" :disabled="!folderName.trim()">Crear carpeta</button></div>
      </form>
    </TrunkDialog>
    <TrunkDialog v-if="modal === 'restore' && restoring && canWrite" title="Restaurar versión" @close="modal = null">
      <div class="dialog-header"><div><h2>Restaurar versión {{ restoring.number }}</h2><p>Se publicará una versión nueva con los datos de esta versión.</p></div><button class="icon-button" aria-label="Cerrar" @click="modal = null"><X :size="20" /></button></div>
      <div class="dialog-footer"><button class="button button-outline" @click="modal = null">Cancelar</button><button class="button button-primary" @click="restoreVersion">Restaurar</button></div>
    </TrunkDialog>
    <Transition><div v-if="notice" class="toast" role="status">{{ notice }}<button class="icon-button" aria-label="Cerrar aviso" @click="notice = ''"><X :size="16" /></button></div></Transition>
  </TrunkShell>
</template>
