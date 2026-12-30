<script setup lang="ts">
import { ArrowLeft, ArrowRight, Building2, LogIn, Mail, ShieldCheck } from '@lucide/vue'
import { account, roleLabels, stateLabels, tenants, type TenantId } from '~/data/demo'

const props = defineProps<{ platform?: boolean, invitation?: boolean }>()
const route = useRoute()
const { tenant, tenantId, role, state, blocked, brand, location } = useTrunkDemo()
const email = ref(typeof route.query.correo === 'string' ? route.query.correo : '')
const password = ref('')
const phase = ref<'login' | 'membership'>('login')
const invitationEmail = computed(() => email.value || 'martin.vega@gruposep.demo')
const invalidInvitation = computed(() => props.invitation && route.params.token !== 'demo')
const invitationRole = computed(() => route.query.rol === 'admin' || route.query.rol === 'editor' ? route.query.rol : 'lector')

function signIn() {
  if (props.platform) return navigateTo(location('platform', { role: 'super-admin', state: 'normal' }))
  if (tenantId.value === 'grupo-sep') {
    phase.value = 'membership'
    return
  }
  return navigateTo(location('files', { state: 'normal', role: null }))
}

function fillSample() {
  email.value = props.platform ? 'admin@trunk.demo' : account.email
  password.value = 'trunk-demo'
}

function chooseMembership(value: TenantId) {
  const requestedRole = typeof route.query.rol === 'string' ? role.value : null
  return navigateTo(location('files', { tenant: value, state: 'normal', role: requestedRole }))
}

const title = computed(() => {
  if (blocked.value) return stateLabels[state.value]
  if (invalidInvitation.value) return 'Invitación no disponible'
  if (props.invitation) return 'Únete a ' + tenant.value.name
  if (phase.value === 'membership') return 'Elige tu espacio'
  return props.platform ? 'Acceso de plataforma' : 'Inicia sesión'
})
useHead(() => ({ title: title.value + ' · Trunk' }))
</script>

<template>
  <main class="entry-page" :style="brand">
    <div class="entry-main">
      <NuxtLink :to="location('files', { state: 'normal' })" class="wordmark entry-brand" aria-label="Trunk, volver a la biblioteca"><TrunkMark /><span>trunk<span class="wordmark-dot">.</span></span></NuxtLink>
      <div class="entry-inner">
        <p class="entry-tenant"><component :is="platform ? ShieldCheck : Building2" :size="16" /> {{ platform ? 'Trunk' : tenant.name }}</p>
        <h1>{{ title }}</h1>
        <template v-if="blocked || invalidInvitation">
          <p class="entry-intro">{{ invalidInvitation ? 'El enlace de invitación no está activo.' : state === 'suspendida' ? 'El acceso de esta empresa está temporalmente suspendido.' : 'Este dominio aún no tiene una empresa asignada.' }}</p>
          <div class="entry-sample"><NuxtLink :to="location('login', { state: 'normal' })" class="quiet-button"><ArrowLeft :size="15" /> Volver al acceso</NuxtLink></div>
        </template>
        <template v-else-if="invitation">
          <p class="entry-intro">Acepta la invitación para acceder a los documentos de esta empresa con el rol {{ roleLabels[invitationRole] }}.</p>
          <p class="entry-invitation-note">{{ invitationEmail }}</p>
          <div class="entry-form"><NuxtLink :to="location('files', { role: invitationRole, state: 'normal' })" class="button button-primary">Aceptar invitación <ArrowRight :size="17" /></NuxtLink></div>
          <div class="entry-sample"><NuxtLink :to="location('login')" class="quiet-button"><ArrowLeft :size="15" /> Ir al inicio de sesión</NuxtLink></div>
        </template>
        <template v-else-if="phase === 'membership'">
          <p class="entry-intro">{{ email }} tiene acceso a más de una empresa.</p>
          <div class="entry-memberships">
            <button v-for="item in tenants" :key="item.id" class="entry-membership" @click="chooseMembership(item.id)">
              <span class="tenant-mark" :style="{ '--brand': item.color }">{{ item.initials }}</span>
              <span class="tenant-copy"><strong>{{ item.name }}</strong><small>{{ item.relation }} · {{ roleLabels[item.id === 'grupo-sep' ? 'admin' : 'editor'] }}</small></span>
              <ArrowRight :size="17" />
            </button>
          </div>
          <div class="entry-sample"><button class="quiet-button" @click="phase = 'login'"><ArrowLeft :size="15" /> Cambiar cuenta</button></div>
        </template>
        <template v-else>
          <p class="entry-intro">{{ platform ? 'Gestiona las empresas raíz y sus dominios.' : 'Accede a la biblioteca de tu empresa.' }}</p>
          <form class="entry-form" @submit.prevent="signIn">
            <label class="field-label">Correo electrónico<input v-model="email" type="email" placeholder="correo@empresa.cl" autocomplete="email" required></label>
            <label class="field-label">Contraseña<input v-model="password" type="password" placeholder="Tu contraseña" autocomplete="current-password" required></label>
            <button class="button button-primary">Continuar <ArrowRight :size="16" /></button>
          </form>
          <div class="entry-sample">
            <button class="quiet-button" @click="fillSample"><LogIn :size="15" /> Usar cuenta de prueba</button>
            <NuxtLink v-if="!platform" :to="'/' + tenantId + '/invitacion/demo'" class="quiet-button"><Mail :size="15" /> Ver invitación de prueba</NuxtLink>
            <NuxtLink v-if="!platform" to="/plataforma/login" class="quiet-button"><ShieldCheck :size="15" /> Acceso de plataforma</NuxtLink>
            <NuxtLink v-else to="/login" class="quiet-button"><ArrowLeft :size="15" /> Acceso de empresa</NuxtLink>
          </div>
        </template>
      </div>
    </div>
    <aside class="entry-art" aria-label="Organización de empresas de prueba">
      <div class="entry-map">
        <div class="entry-map-root"><TrunkMark /><div><strong>Trunk</strong><em>Plataforma</em></div></div>
        <div class="entry-map-connector" aria-hidden="true" />
        <div class="entry-map-branches">
          <div v-for="item in tenants" :key="item.id" class="entry-map-child">
            <span class="tenant-mark" :style="{ '--brand': item.color }">{{ item.initials }}</span>
            <div><strong>{{ item.name }}</strong><em>{{ item.relation }}</em></div>
          </div>
        </div>
      </div>
    </aside>
  </main>
</template>
