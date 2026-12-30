<script setup lang="ts">
import {
  ArrowDownUp, ChevronDown, ChevronRight, Clock3, FolderClosed,
  HardDrive, Layers3, LogOut, Menu, PanelLeftClose, Settings2, ShieldCheck, SlidersHorizontal,
  Star, Users, X,
} from '@lucide/vue'
import { account, roleLabels, stateLabels, tenants, viewLabels, type DemoState, type FileView, type Role, type TenantId } from '~/data/demo'

const props = withDefaults(defineProps<{
  section?: 'files' | 'admin' | 'platform'
  title?: string
}>(), { section: 'files', title: '' })

const route = useRoute()
const { tenantId, tenant, role, state, view, canAdmin, brand, used, storage, location } = useTrunkDemo()
const openMenu = ref<'tenant' | 'scenario' | 'account' | null>(null)
const mobileNav = ref(false)

const links = [
  { key: 'archivos', icon: FolderClosed },
  { key: 'recientes', icon: Clock3 },
  { key: 'favoritos', icon: Star },
  { key: 'compartidos', icon: Users },
] satisfies { key: FileView, icon: typeof FolderClosed }[]

const currentArea = computed(() => props.section === 'files' ? 'Biblioteca' : props.section === 'platform' ? 'Plataforma' : 'Administración')
const trail = computed(() => props.title || (props.section === 'files' ? viewLabels[view.value] : props.section === 'platform' ? 'Empresas raíz' : 'Organización'))
const quotaWidth = computed(() => Math.min(100, used.value / tenant.value.storageLimit * 100) + '%')

watch(() => route.fullPath, () => {
  openMenu.value = null
  mobileNav.value = false
})

function toggle(menu: NonNullable<typeof openMenu.value>) {
  openMenu.value = openMenu.value === menu ? null : menu
}

function switchTenant(value: TenantId) {
  if (props.section === 'platform') {
    return navigateTo(location('files', { tenant: value, role: null, state: 'normal' }))
  }
  const page = props.section === 'admin' && value === 'grupo-sep' ? 'admin' : 'files'
  return navigateTo(location(page, { tenant: value, role: null, state: 'normal' }))
}

function setRole(event: Event) {
  const value = (event.target as HTMLSelectElement).value as Role
  return navigateTo(location(props.section, { role: value, view: view.value, folder: typeof route.query.carpeta === 'string' ? route.query.carpeta : null }))
}

function setState(event: Event) {
  const value = (event.target as HTMLSelectElement).value as DemoState
  return navigateTo(location(props.section, { state: value, view: view.value, folder: typeof route.query.carpeta === 'string' ? route.query.carpeta : null }))
}
</script>

<template>
  <div class="workspace" :style="brand" @keydown.esc="openMenu = null; mobileNav = false">
    <a class="skip-link" href="#main-content">Saltar al contenido</a>
    <header class="topbar">
      <div class="topbar-brand">
        <button class="icon-button mobile-menu" aria-label="Abrir navegación" :aria-expanded="mobileNav" @click="mobileNav = !mobileNav">
          <Menu :size="20" />
        </button>
        <NuxtLink :to="location('files')" class="wordmark" aria-label="Trunk, biblioteca">
          <TrunkMark />
          <span>trunk<span class="wordmark-dot">.</span></span>
        </NuxtLink>
      </div>
      <div class="topbar-content">
        <div class="global-crumb" aria-label="Ubicación">
          <NuxtLink :to="location('files')">{{ tenant.name }}</NuxtLink>
          <ChevronRight :size="13" aria-hidden="true" />
          <span>{{ currentArea }}</span>
          <ChevronRight :size="13" class="crumb-tail" aria-hidden="true" />
          <strong class="crumb-tail">{{ trail }}</strong>
        </div>
        <div class="topbar-tools">
          <button class="quiet-button scenario-trigger" type="button" :aria-expanded="openMenu === 'scenario'" @click="toggle('scenario')">
            <SlidersHorizontal :size="15" />
            <span>Escenarios</span>
          </button>
          <div v-if="openMenu === 'scenario'" class="popover scenario-popover">
            <div class="popover-heading">
              <strong>Escenarios de prueba</strong>
              <button class="icon-button" aria-label="Cerrar escenarios" @click="openMenu = null"><X :size="15" /></button>
            </div>
            <label class="field-label">Empresa
              <select :value="tenantId" @change="switchTenant(($event.target as HTMLSelectElement).value as TenantId)">
                <option v-for="item in tenants" :key="item.id" :value="item.id">{{ item.name }}</option>
              </select>
            </label>
            <label class="field-label">Rol
              <select :value="role" @change="setRole">
                <option v-for="(label, key) in roleLabels" :key="key" :value="key">{{ label }}</option>
              </select>
            </label>
            <label class="field-label">Estado
              <select :value="state" @change="setState">
                <option v-for="(label, key) in stateLabels" :key="key" :value="key">{{ label }}</option>
              </select>
            </label>
            <div class="popover-links">
              <NuxtLink :to="location('login')" class="menu-option"><LogOut :size="15" /> Pantalla de acceso</NuxtLink>
              <NuxtLink :to="location('platform', { role: 'super-admin', state: 'normal' })" class="menu-option"><ShieldCheck :size="15" /> Consola de plataforma</NuxtLink>
            </div>
          </div>
        </div>
      </div>
    </header>

    <button v-if="mobileNav" class="mobile-overlay" aria-label="Cerrar navegación" @click="mobileNav = false" />
    <button v-if="openMenu" class="menu-overlay" aria-label="Cerrar menú" tabindex="-1" @click="openMenu = null" />
    <aside class="sidebar" :class="{ 'sidebar-open': mobileNav }">
      <div class="sidebar-top">
        <div class="tenant-menu">
          <button class="tenant-switcher" :aria-expanded="openMenu === 'tenant'" @click="toggle('tenant')">
            <span class="tenant-mark">{{ tenant.initials }}</span>
            <span class="tenant-copy"><strong>{{ tenant.name }}</strong><small>{{ tenant.relation }}</small></span>
            <ArrowDownUp :size="14" class="tenant-chevron" />
          </button>
          <div v-if="openMenu === 'tenant'" class="popover tenant-popover">
            <div class="popover-heading"><strong>Cambiar de empresa</strong></div>
            <button v-for="item in tenants" :key="item.id" class="menu-option tenant-option" :class="{ 'is-current': item.id === tenantId }" @click="switchTenant(item.id)">
              <span class="tenant-mark" :style="{ '--brand': item.color }">{{ item.initials }}</span>
              <span class="tenant-copy"><strong>{{ item.name }}</strong><small>{{ item.relation }}</small></span>
            </button>
          </div>
        </div>
        <button class="icon-button sidebar-close" aria-label="Cerrar navegación" @click="mobileNav = false"><PanelLeftClose :size="19" /></button>
      </div>

      <nav class="side-nav" aria-label="Navegación principal">
        <p class="nav-caption">Exploración</p>
        <NuxtLink
          v-for="link in links" :key="link.key" :to="location('files', { view: link.key })"
          class="nav-link" :class="{ active: section === 'files' && view === link.key }"
          :aria-current="section === 'files' && view === link.key ? 'page' : undefined"
        >
          <component :is="link.icon" :size="18" />
          {{ viewLabels[link.key] }}
        </NuxtLink>

        <template v-if="canAdmin">
          <p class="nav-caption nav-caption-secondary">Organización</p>
          <NuxtLink :to="location('admin')" class="nav-link" :class="{ active: section === 'admin' }" :aria-current="section === 'admin' ? 'page' : undefined">
            <Settings2 :size="18" />
            Administración
          </NuxtLink>
          <NuxtLink v-if="role === 'super-admin'" :to="location('platform')" class="nav-link" :class="{ active: section === 'platform' }" :aria-current="section === 'platform' ? 'page' : undefined">
            <Layers3 :size="18" />
            Plataforma
          </NuxtLink>
        </template>
      </nav>

      <div class="sidebar-bottom">
        <div class="storage-card">
          <div class="storage-heading"><HardDrive :size="16" /><strong>Almacenamiento</strong></div>
          <div class="storage-meter" role="meter" :aria-valuenow="used" :aria-valuemax="tenant.storageLimit" aria-label="Almacenamiento utilizado">
            <span :class="{ 'quota-full': state === 'cuota' }" :style="{ width: quotaWidth }" />
          </div>
          <div class="storage-copy"><span><b>{{ storage }} GB</b> de {{ tenant.storageLimit }} GB</span><span>{{ Math.round(used / tenant.storageLimit * 100) }} %</span></div>
        </div>
        <div class="account-menu">
          <button class="account-button" :aria-expanded="openMenu === 'account'" @click="toggle('account')">
            <span class="avatar plum">{{ account.initials }}</span>
            <span class="tenant-copy"><strong>{{ account.name }}</strong><small>{{ roleLabels[role] }}</small></span>
            <ChevronDown :size="15" />
          </button>
          <div v-if="openMenu === 'account'" class="popover account-popover">
            <div class="popover-heading"><strong>{{ account.email }}</strong></div>
            <NuxtLink :to="location('login', { role: null, state: 'normal' })" class="menu-option"><LogOut :size="15" /> Cerrar sesión de prueba</NuxtLink>
          </div>
        </div>
      </div>
    </aside>
    <main id="main-content" class="workspace-main"><slot /></main>
  </div>
</template>
