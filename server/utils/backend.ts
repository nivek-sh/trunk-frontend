export interface BackendRuntimeConfig {
  baseUrl: string
  timeoutMs: number
}

export function getBackendRuntimeConfig(): BackendRuntimeConfig {
  const runtimeConfig = useRuntimeConfig()
  const rawUrl = String(runtimeConfig.backendUrl ?? '').trim()

  let parsed: URL
  try {
    parsed = new URL(rawUrl)
  } catch {
    throw new Error('NUXT_BACKEND_URL debe ser una URL http o https válida')
  }

  if ((parsed.protocol !== 'http:' && parsed.protocol !== 'https:') || !parsed.hostname) {
    throw new Error('NUXT_BACKEND_URL debe usar protocolo http o https')
  }

  const rawTimeout = Number(runtimeConfig.backendTimeoutMs ?? 5000)
  const timeoutMs =
    Number.isInteger(rawTimeout) && rawTimeout >= 500 && rawTimeout <= 30000
      ? rawTimeout
      : 5000

  return {
    baseUrl: rawUrl.replace(/\/+$/, ''),
    timeoutMs,
  }
}
