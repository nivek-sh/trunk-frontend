interface BackendReadyPayload {
  status?: string
  checks?: {
    database?: string
    cache?: string
  }
}

export default defineEventHandler(async (event) => {
  setResponseHeader(event, 'cache-control', 'no-store')

  let backendConfig
  try {
    backendConfig = getBackendRuntimeConfig()
  } catch {
    setResponseStatus(event, 503)
    return {
      status: 'error',
      backend: { status: 'misconfigured' },
    }
  }

  try {
    const response = await fetch(`${backendConfig.baseUrl}/ready`, {
      method: 'GET',
      headers: { accept: 'application/json' },
      signal: AbortSignal.timeout(backendConfig.timeoutMs),
    })

    const payload = (await response.json().catch(() => null)) as BackendReadyPayload | null

    if (response.ok && payload?.status === 'ok') {
      return {
        status: 'ok',
        backend: {
          status: 'ok',
          ...(payload.checks ? { checks: payload.checks } : {}),
        },
      }
    }

    setResponseStatus(event, 503)
    return {
      status: 'error',
      backend: {
        status: 'error',
        ...(payload?.checks ? { checks: payload.checks } : {}),
      },
    }
  } catch {
    setResponseStatus(event, 503)
    return {
      status: 'error',
      backend: { status: 'unreachable' },
    }
  }
})
