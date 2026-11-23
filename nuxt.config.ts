export default defineNuxtConfig({
  compatibilityDate: '2026-11-23',
  telemetry: false,
  runtimeConfig: {
    backendUrl: 'http://127.0.0.1:4000',
    backendTimeoutMs: 5000,
  },
  app: {
    head: {
      title: 'Trunk',
      htmlAttrs: { lang: 'es' },
    },
  },
  nitro: {
    preset: 'node-server',
  },
})
