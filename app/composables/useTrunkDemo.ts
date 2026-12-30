import type { RouteLocationRaw } from 'vue-router'
import {
  demoFiles, roleLabels, stateLabels, tenantFrom, tenants, viewLabels,
  type DemoState, type FileView, type Role, type TenantId,
} from '~/data/demo'

export function useTrunkDemo() {
  const route = useRoute()
  const tenantId = computed(() => tenantFrom(route.params.empresa ?? route.query.empresa))
  const tenant = computed(() => tenants[tenantId.value])
  const role = computed<Role>(() => {
    const value = route.query.rol
    if (typeof value === 'string' && Object.hasOwn(roleLabels, value)) return value as Role
    if (route.path === '/plataforma') return 'super-admin'
    return tenantId.value === 'contratista' ? 'editor' : 'admin'
  })
  const state = computed<DemoState>(() => {
    const value = route.query.estado
    if (typeof value === 'string' && Object.hasOwn(stateLabels, value)) return value as DemoState
    const company = route.params.empresa
    if (typeof company === 'string' && !Object.hasOwn(tenants, company)) return 'sin-dominio'
    return 'normal'
  })
  const view = computed<FileView>(() => {
    const value = route.query.vista
    return typeof value === 'string' && Object.hasOwn(viewLabels, value) ? value as FileView : 'archivos'
  })
  const allFiles = useState('trunk-demo-files', () => structuredClone(demoFiles))
  const files = computed(() => allFiles.value[tenantId.value])
  const canWrite = computed(() => role.value !== 'lector' && ['normal', 'vacio'].includes(state.value))
  const canAdmin = computed(() => role.value === 'admin' || role.value === 'super-admin')
  const blocked = computed(() => state.value === 'suspendida' || state.value === 'sin-dominio')
  const brand = computed(() => ({
    '--brand': tenant.value.color,
    '--brand-soft': tenant.value.soft,
    '--brand-strong': tenant.value.strong,
  }))
  const used = computed(() => state.value === 'cuota' ? tenant.value.storageLimit : tenant.value.storageUsed)
  const storage = computed(() => new Intl.NumberFormat('es-CL').format(used.value))

  function location(
    page: 'files' | 'admin' | 'login' | 'platform' = 'files',
    options: { tenant?: TenantId, role?: Role | null, state?: DemoState, view?: FileView, folder?: string | null } = {},
  ): RouteLocationRaw {
    const target = options.tenant ?? tenantId.value
    const storedRole = typeof route.query.rol === 'string' && Object.hasOwn(roleLabels, route.query.rol)
      ? route.query.rol as Role
      : undefined
    const targetRole = options.role === null ? undefined : options.role ?? storedRole
    const targetState = options.state ?? state.value
    const path = page === 'platform' ? '/plataforma'
      : page === 'login' ? (target === 'contratista' ? '/contratista/login' : '/login')
      : page === 'admin' ? (target === 'contratista' ? '/contratista/admin' : '/admin')
      : (target === 'contratista' ? '/contratista' : '/')
    return {
      path,
      query: {
        ...(targetRole ? { rol: targetRole } : {}),
        ...(targetState !== 'normal' ? { estado: targetState } : {}),
        ...(options.view && options.view !== 'archivos' ? { vista: options.view } : {}),
        ...(options.folder ? { carpeta: options.folder } : {}),
      },
    }
  }

  return { tenantId, tenant, role, state, view, files, canWrite, canAdmin, blocked, brand, used, storage, location }
}
