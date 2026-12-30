<script setup lang="ts">
import {
  ArrowUpRight, Building2, CircleAlert, CircleCheck, Clock3, FolderClosed,
  HardDrive, LayoutGrid, MailPlus, Palette, ShieldCheck, Users, X,
} from '@lucide/vue'
import { people, roleLabels, stateLabels, tenants, type Role } from '~/data/demo'

const props = defineProps<{ platform?: boolean }>()
const { tenant, tenantId, role, state, files, canAdmin, blocked, used, storage, location } = useTrunkDemo()
const allowed = computed(() => props.platform ? role.value === 'super-admin' : canAdmin.value)
const title = computed(() => props.platform ? 'Consola de plataforma' : 'Administración')
const tab = ref('empresa')
const invite = ref(false)
const inviteEmail = ref('')
const inviteRole = ref<Role>('lector')
const inviteReady = ref(false)
const membershipRows = useState('trunk-demo-people', () => structuredClone(people) as Record<string, { name: string, email: string, initials: string, role: Role, status: string, color: string }[]>)
const currentPeople = computed(() => membershipRows.value[tenantId.value] ?? [])
const allowedRoles = ['admin', 'editor', 'lector'] as const
const branch = computed(() => [tenant.value, ...(tenantId.value === 'grupo-sep' ? [tenants.liderman] : [])])
const tabs = [
  { key: 'empresa', label: 'Empresa', icon: Building2 },
  { key: 'usuarios', label: 'Personas', icon: Users },
  { key: 'espacios', label: 'Espacios', icon: LayoutGrid },
  { key: 'limites', label: 'Límites', icon: HardDrive },
  { key: 'diseno', label: 'Diseño', icon: Palette },
  { key: 'auditoria', label: 'Auditoría', icon: Clock3 },
]
const palettes = [
  { name: 'Oliva', color: '#53643a', soft: '#e9eedf', strong: '#3d4e25' },
  { name: 'Océano', color: '#295e78', soft: '#e3eff4', strong: '#204d64' },
  { name: 'Arcilla', color: '#845642', soft: '#f3e9e2', strong: '#674231' },
]
const samplePalette = ref(palettes[0]!)
const designPreview = computed(() => ({
  '--brand': samplePalette.value.color, '--brand-soft': samplePalette.value.soft, '--brand-strong': samplePalette.value.strong,
}))
watch(tenantId, () => { tab.value = 'empresa' })
watchEffect(() => { samplePalette.value = palettes.find(palette => palette.color === tenant.value.color) ?? palettes[0]! })

const audit = [
  { title: 'Se publicó una versión del informe mensual', who: 'Camila Rojas', date: '23 nov 2026' },
  { title: 'Se envió una invitación a Martín Vega', who: 'Camila Rojas', date: '21 nov 2026' },
  { title: 'Se actualizó el límite de almacenamiento', who: 'Administrador de plataforma', date: '19 nov 2026' },
]

function beginInvite() {
  inviteEmail.value = ''
  inviteRole.value = 'lector'
  inviteReady.value = false
  invite.value = true
}

function sendInvite() {
  const address = inviteEmail.value.trim().toLowerCase()
  if (!address || !allowed.value) return
  if (!currentPeople.value.some(person => person.email === address)) {
    currentPeople.value.push({
      email: address, name: address.split('@')[0] ?? address, initials: address.slice(0, 2).toUpperCase(),
      role: inviteRole.value, status: 'Invitación pendiente', color: 'sage',
    })
  }
  inviteReady.value = true
}

useHead(() => ({ title: title.value + ' · Trunk' }))
</script>

<template>
  <TrunkShell :section="platform ? 'platform' : 'admin'" :title="platform ? 'Empresas raíz' : 'Organización'">
    <section class="admin-area" aria-labelledby="administration-title">
      <div class="page-heading">
        <div>
          <h1 id="administration-title">{{ title }}</h1>
          <p>{{ platform ? 'Empresas raíz, dominios y acceso a cada organización.' : 'Gestiona la organización y los accesos a ' + tenant.name + '.' }}</p>
        </div>
        <button v-if="!platform && allowed && !blocked && tab === 'usuarios'" class="button button-primary" @click="beginInvite"><MailPlus :size="17" /> Invitar persona</button>
      </div>

      <div v-if="!allowed || blocked" class="empty-state">
        <span class="empty-icon"><component :is="blocked ? CircleAlert : ShieldCheck" :size="28" /></span>
        <h2>{{ blocked ? stateLabels[state] : 'Se requieren permisos de administración' }}</h2>
        <p>{{ blocked ? 'Las herramientas de administración están deshabilitadas para este escenario.' : 'Tu rol actual puede consultar la biblioteca según sus permisos.' }}</p>
        <NuxtLink :to="location('files', { state: 'normal' })" class="button button-outline">Ir a la biblioteca</NuxtLink>
      </div>

      <div v-else-if="platform" class="admin-grid">
        <section class="admin-card">
          <div class="admin-card-header"><div><h2>Empresas raíz</h2><p>Organizaciones asociadas a un dominio propio.</p></div><span class="empty-icon"><Building2 :size="22" /></span></div>
          <div class="company-tree">
            <div class="company-row"><span class="tenant-mark">S</span><span class="tenant-copy"><strong>Grupo SEP</strong><small>gruposep.demo</small></span><span class="admin-status"><CircleCheck :size="12" /> Operativa</span><NuxtLink :to="location('admin', { tenant: 'grupo-sep', role: 'super-admin' })" class="button button-outline" title="Abrir Grupo SEP"><ArrowUpRight :size="15" /></NuxtLink></div>
            <div class="company-row"><span class="tenant-mark" style="--brand: #6c5a79">A</span><span class="tenant-copy"><strong>Alerce</strong><small>Dominio por configurar</small></span><span class="admin-status pending">Pendiente</span></div>
          </div>
        </section>
        <section class="admin-card">
          <div class="admin-card-header"><div><h2>Límites iniciales</h2><p>Configuración de la empresa raíz operativa.</p></div></div>
          <dl class="company-summary"><div><dt>Empresa</dt><dd>Grupo SEP</dd></div><div><dt>Almacenamiento</dt><dd>25 GB</dd></div><div><dt>Personas</dt><dd>40</dd></div><div><dt>Niveles de subempresas</dt><dd>2</dd></div></dl>
        </section>
      </div>

      <template v-else>
        <nav class="admin-tabs" aria-label="Administración de empresa">
          <button v-for="item in tabs" :key="item.key" :class="{ active: tab === item.key }" :aria-pressed="tab === item.key" @click="tab = item.key"><component :is="item.icon" :size="15" /> {{ item.label }}</button>
        </nav>
        <div v-if="tab === 'empresa'" class="admin-grid">
          <section class="admin-card">
            <div class="admin-card-header"><div><h2>Árbol de empresas</h2><p>Empresas que pertenecen a esta organización.</p></div><span class="empty-icon"><Building2 :size="22" /></span></div>
            <div class="company-tree">
              <div v-for="(item, index) in branch" :key="item.id" class="company-row" :class="{ child: index }">
                <span class="tenant-mark" :style="{ '--brand': item.color }">{{ item.initials }}</span>
                <span class="tenant-copy"><strong>{{ item.name }}</strong><small>{{ item.relation }}</small></span>
                <NuxtLink :to="location('admin', { tenant: item.id, role: role === 'super-admin' ? 'super-admin' : 'admin' })" class="button button-outline" :aria-label="'Administrar ' + item.name">Administrar <ArrowUpRight :size="13" /></NuxtLink>
              </div>
            </div>
          </section>
          <section class="admin-card">
            <div class="admin-card-header"><div><h2>Datos de la empresa</h2><p>Identidad y estado del espacio de trabajo.</p></div></div>
            <dl class="company-summary">
              <div><dt>Nombre</dt><dd>{{ tenant.name }}</dd></div>
              <div><dt>Dominio</dt><dd>{{ tenant.domain }}</dd></div>
              <div><dt>Estado</dt><dd><span class="admin-status"><CircleCheck :size="12" /> Operativa</span></dd></div>
            </dl>
          </section>
        </div>

        <section v-else-if="tab === 'usuarios'" class="admin-card">
          <div class="admin-card-header"><div><h2>Personas y roles</h2><p>Membresías activas e invitaciones pendientes de {{ tenant.name }}.</p></div></div>
          <table class="admin-table"><thead><tr><th scope="col">Persona</th><th scope="col">Rol</th><th scope="col">Estado</th></tr></thead>
            <tbody><tr v-for="person in currentPeople" :key="person.email">
              <td><div class="admin-person"><span class="avatar" :class="person.color">{{ person.initials }}</span><div><strong>{{ person.name }}</strong><small>{{ person.email }}</small></div></div></td>
              <td>{{ roleLabels[person.role] }}</td>
              <td><span class="admin-status" :class="{ pending: person.status === 'Invitación pendiente' }">{{ person.status }}</span></td>
            </tr></tbody>
          </table>
        </section>

        <section v-else-if="tab === 'espacios'" class="admin-card">
          <div class="admin-card-header"><div><h2>Espacios de trabajo</h2><p>Bibliotecas disponibles para esta empresa.</p></div></div>
          <div class="company-row"><span class="file-icon file-icon-folder"><FolderClosed :size="16" /></span><span class="tenant-copy"><strong>Biblioteca</strong><small>{{ files.length }} elementos en el catálogo</small></span><NuxtLink :to="location('files')" class="button button-outline">Abrir <ArrowUpRight :size="14" /></NuxtLink></div>
        </section>

        <section v-else-if="tab === 'limites'" class="admin-card">
          <div class="admin-card-header"><div><h2>Límites efectivos</h2><p>Uso actual frente a los límites de la organización.</p></div></div>
          <div class="limit-list">
            <div class="limit-line"><strong>Almacenamiento</strong><div class="storage-meter"><span :style="{ width: used / tenant.storageLimit * 100 + '%' }" /></div><div class="storage-copy"><span>{{ storage }} GB utilizados</span><span>Límite de {{ tenant.storageLimit }} GB</span></div></div>
            <div class="limit-line"><strong>Personas</strong><div class="storage-meter"><span :style="{ width: tenant.people / tenant.userLimit * 100 + '%' }" /></div><div class="storage-copy"><span>{{ tenant.people }} usuarios</span><span>Límite de {{ tenant.userLimit }}</span></div></div>
          </div>
        </section>

        <div v-else-if="tab === 'diseno'" class="admin-grid">
          <section class="admin-card">
            <div class="admin-card-header"><div><h2>Paleta de marca</h2><p>Prueba las combinaciones en la vista previa.</p></div></div>
            <div class="design-options"><button v-for="palette in palettes" :key="palette.name" class="button button-outline" :style="{ '--preview-color': palette.color }" :aria-pressed="samplePalette.name === palette.name" @click="samplePalette = palette"><span class="design-swatch" />{{ palette.name }}</button></div>
          </section>
          <section class="admin-card" :style="designPreview">
            <div class="admin-card-header"><div><h2>Vista previa</h2></div></div>
            <div class="design-card"><TrunkMark /><h3>{{ tenant.name }}</h3><p>Biblioteca de documentos</p><NuxtLink :to="location('files')" class="button button-primary">Abrir biblioteca</NuxtLink></div>
          </section>
        </div>

        <section v-else class="admin-card">
          <div class="admin-card-header"><div><h2>Actividad de la organización</h2><p>Últimos cambios de muestra.</p></div></div>
          <ol class="audit-list"><li v-for="event in audit" :key="event.title"><span class="version-icon"><Clock3 :size="15" /></span><div><strong>{{ event.title }}</strong><small>{{ event.who }} · {{ event.date }}</small></div></li></ol>
        </section>
      </template>
    </section>

    <TrunkDialog v-if="invite" title="Invitar persona" @close="invite = false">
      <div class="dialog-header"><div><h2>Invitar persona</h2><p>{{ tenant.name }}</p></div><button class="icon-button" aria-label="Cerrar invitación" @click="invite = false"><X :size="20" /></button></div>
      <div v-if="inviteReady" class="dialog-body invite-ready">
        <p>Invitación de prueba preparada para <strong>{{ inviteEmail }}</strong>.</p>
        <NuxtLink :to="{ path: '/' + tenantId + '/invitacion/demo', query: { correo: inviteEmail, rol: inviteRole } }" class="button button-primary">Abrir invitación <ArrowUpRight :size="15" /></NuxtLink>
      </div>
      <form v-else @submit.prevent="sendInvite">
        <div class="dialog-body invite-form">
          <label class="field-label">Correo electrónico<input v-model="inviteEmail" autofocus type="email" required placeholder="correo@empresa.cl"></label>
          <label class="field-label">Rol<select v-model="inviteRole"><option v-for="value in allowedRoles" :key="value" :value="value">{{ roleLabels[value] }}</option></select></label>
        </div>
        <div class="dialog-footer"><button type="button" class="button button-outline" @click="invite = false">Cancelar</button><button class="button button-primary">Preparar invitación</button></div>
      </form>
    </TrunkDialog>
  </TrunkShell>
</template>
