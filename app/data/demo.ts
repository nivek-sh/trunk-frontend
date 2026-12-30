export type Role = 'super-admin' | 'admin' | 'editor' | 'lector'
export type DemoState = 'normal' | 'cargando' | 'vacio' | 'error' | 'cuota' | 'suspendida' | 'sin-dominio'
export type TenantId = 'grupo-sep' | 'liderman'
export type FileKind = 'folder' | 'pdf' | 'docx' | 'xlsx' | 'pptx' | 'image' | 'zip' | 'other'
export type FileView = 'archivos' | 'recientes' | 'favoritos' | 'compartidos'

export interface Tenant {
  id: TenantId
  name: string
  initials: string
  relation: string
  domain: string
  color: string
  soft: string
  strong: string
  storageUsed: number
  storageLimit: number
  userLimit: number
  people: number
}

export interface FileVersion {
  number: number
  updated: string
  owner: string
  size: string
  description?: string
}

export interface DemoFile {
  id: string
  parent: string | null
  name: string
  kind: FileKind
  updated: string
  owner: string
  size: string
  description?: string
  favorite?: boolean
  shared?: boolean
  versions: FileVersion[]
}

export const tenants: Record<TenantId, Tenant> = {
  'grupo-sep': {
    id: 'grupo-sep', name: 'Grupo SEP', initials: 'S', relation: 'Empresa raíz',
    domain: 'gruposep.demo', color: '#53643a', soft: '#e9eedf', strong: '#3d4e25',
    storageUsed: 12.4, storageLimit: 25, userLimit: 40, people: 18,
  },
  liderman: {
    id: 'liderman', name: 'Liderman', initials: 'L', relation: 'Subempresa de Grupo SEP',
    domain: 'lider.gruposep.demo', color: '#295e78', soft: '#e3eff4', strong: '#204d64',
    storageUsed: 4.8, storageLimit: 15, userLimit: 12, people: 7,
  },
}

export const roleLabels: Record<Role, string> = {
  'super-admin': 'Super admin', admin: 'Administrador', editor: 'Editor', lector: 'Lector',
}

export const stateLabels: Record<DemoState, string> = {
  normal: 'Operativo', cargando: 'Cargando', vacio: 'Sin archivos', error: 'Error de catálogo',
  cuota: 'Cuota llena', suspendida: 'Empresa suspendida', 'sin-dominio': 'Dominio no configurado',
}

export const viewLabels: Record<FileView, string> = {
  archivos: 'Todos los archivos', recientes: 'Recientes', favoritos: 'Favoritos', compartidos: 'Compartidos',
}

export const kindLabels: Record<FileKind, string> = {
  folder: 'Carpeta', pdf: 'PDF', docx: 'Word', xlsx: 'Excel', pptx: 'PowerPoint',
  image: 'Imagen', zip: 'Comprimido', other: 'Archivo',
}

export const account = {
  name: 'Camila Rojas',
  email: 'camila.rojas@gruposep.demo',
  initials: 'CR',
}

export const people = {
  'grupo-sep': [
    { ...account, role: 'admin', status: 'Activa', color: 'plum' },
    { name: 'Diego Fuentes', email: 'diego.fuentes@gruposep.demo', initials: 'DF', role: 'editor', status: 'Activo', color: 'blue' },
    { name: 'Valentina Soto', email: 'valentina.soto@gruposep.demo', initials: 'VS', role: 'editor', status: 'Activa', color: 'amber' },
    { name: 'Martín Vega', email: 'martin.vega@gruposep.demo', initials: 'MV', role: 'lector', status: 'Invitación pendiente', color: 'sage' },
  ],
  liderman: [
    { ...account, role: 'editor', status: 'Activa', color: 'plum' },
    { name: 'Nicolás Vidal', email: 'nicolas.vidal@liderman.demo', initials: 'NV', role: 'admin', status: 'Activo', color: 'blue' },
    { name: 'Martín Vega', email: 'martin.vega@liderman.demo', initials: 'MV', role: 'lector', status: 'Invitación pendiente', color: 'sage' },
  ],
} satisfies Record<TenantId, { name: string, email: string, initials: string, role: Role, status: string, color: string }[]>

function folder(id: string, name: string, updated: string, owner: string, parent: string | null = null): DemoFile {
  return { id, parent, name, kind: 'folder', updated, owner, size: '—', versions: [] }
}

function file(
  id: string, name: string, kind: FileKind, updated: string, owner: string, size: string,
  options: Partial<DemoFile> = {},
): DemoFile {
  const version = { number: 1, updated, owner, size }
  return { id, parent: null, name, kind, updated, owner, size, versions: [version], ...options }
}

export const demoFiles: Record<TenantId, DemoFile[]> = {
  'grupo-sep': [
    folder('operaciones', 'Operaciones', '2026-11-23', 'Diego Fuentes'),
    folder('contratos', 'Contratos y convenios', '2026-11-21', 'Camila Rojas'),
    folder('personas', 'Gestión de personas', '2026-11-20', 'Valentina Soto'),
    file('informe', 'Informe mensual — Noviembre.pdf', 'pdf', '2026-11-23', 'Camila Rojas', '2,4 MB', {
      favorite: true, shared: true, description: 'Resumen de indicadores y avances de operación del mes.',
      versions: [
        { number: 3, updated: '2026-11-23', owner: 'Camila Rojas', size: '2,4 MB' },
        { number: 2, updated: '2026-11-21', owner: 'Diego Fuentes', size: '2,2 MB' },
        { number: 1, updated: '2026-11-19', owner: 'Camila Rojas', size: '1,8 MB' },
      ],
    }),
    file('dotacion', 'Dotación por sede.xlsx', 'xlsx', '2026-11-22', 'Valentina Soto', '486 KB', { shared: true }),
    file('protocolo', 'Protocolo de acceso.docx', 'docx', '2026-11-21', 'Diego Fuentes', '128 KB'),
    file('presentacion', 'Presentación institucional.pptx', 'pptx', '2026-11-19', 'Camila Rojas', '8,2 MB', { favorite: true }),
    file('planos', 'Planos de instalaciones.zip', 'zip', '2026-11-18', 'Diego Fuentes', '14,8 MB'),
    folder('semanales', 'Reportes semanales', '2026-11-23', 'Diego Fuentes', 'operaciones'),
    file('turnos', 'Planificación de turnos.xlsx', 'xlsx', '2026-11-23', 'Diego Fuentes', '316 KB', { parent: 'operaciones' }),
    file('mapa', 'Distribución de la sede.png', 'image', '2026-11-19', 'Valentina Soto', '612 KB', { parent: 'operaciones' }),
    file('reporte-semanal', 'Reporte del 16 al 22 de noviembre.pdf', 'pdf', '2026-11-22', 'Camila Rojas', '904 KB', { parent: 'semanales' }),
    file('convenio', 'Convenio de prestación de servicios.docx', 'docx', '2026-11-21', 'Camila Rojas', '148 KB', { parent: 'contratos' }),
    file('induccion', 'Guía de inducción.pdf', 'pdf', '2026-11-18', 'Valentina Soto', '1,1 MB', { parent: 'personas' }),
  ],
  liderman: [
    folder('seguridad', 'Seguridad operativa', '2026-11-23', 'Nicolás Vidal'),
    folder('equipos', 'Equipos y turnos', '2026-11-21', 'Camila Rojas'),
    file('rondas', 'Resumen de rondas — Noviembre.pdf', 'pdf', '2026-11-23', 'Nicolás Vidal', '1,9 MB', {
      favorite: true, shared: true, description: 'Consolidado de rondas de vigilancia y observaciones por recinto.',
      versions: [
        { number: 2, updated: '2026-11-23', owner: 'Nicolás Vidal', size: '1,9 MB' },
        { number: 1, updated: '2026-11-20', owner: 'Camila Rojas', size: '1,6 MB' },
      ],
    }),
    file('registro', 'Registro de novedades.xlsx', 'xlsx', '2026-11-22', 'Camila Rojas', '361 KB'),
    file('manual', 'Manual de supervisión.docx', 'docx', '2026-11-20', 'Nicolás Vidal', '205 KB', { shared: true }),
    file('credencial', 'Plano de acceso.png', 'image', '2026-11-18', 'Nicolás Vidal', '417 KB'),
    file('instructivo', 'Instructivo por recinto.pdf', 'pdf', '2026-11-20', 'Nicolás Vidal', '2,1 MB', { parent: 'seguridad' }),
    file('calendario', 'Calendario de turnos.xlsx', 'xlsx', '2026-11-19', 'Camila Rojas', '205 KB', { parent: 'equipos' }),
  ],
}

export const defaultSelection: Record<TenantId, string> = { 'grupo-sep': 'informe', liderman: 'rondas' }

export const sampleDownloads: Partial<Record<FileKind, string>> = {
  image: 'plano.png', pdf: 'informe.pdf', docx: 'documento.docx',
  xlsx: 'planilla.xlsx', pptx: 'presentacion.pptx', zip: 'archivos.zip',
}

export function initials(name: string) {
  return name.split(' ').slice(0, 2).map(part => part[0]).join('')
}

export function displayDate(date: string) {
  const [year, month, day] = date.split('-')
  const months = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sept', 'oct', 'nov', 'dic']
  return `${Number(day)} ${months[Number(month) - 1]} ${year}`
}

export function tenantFrom(value: unknown): TenantId {
  return value === 'liderman' ? 'liderman' : 'grupo-sep'
}

export function kindFrom(name: string): FileKind {
  const extension = name.split('.').pop()?.toLowerCase() ?? ''
  if (['jpg', 'jpeg', 'png', 'webp', 'gif', 'avif', 'svg'].includes(extension)) return 'image'
  if (['zip', 'rar', '7z', 'tar', 'gz'].includes(extension)) return 'zip'
  if (extension === 'pdf' || extension === 'docx' || extension === 'xlsx' || extension === 'pptx') return extension
  return 'other'
}
