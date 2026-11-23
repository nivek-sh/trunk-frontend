export default defineNuxtConfig({
  compatibilityDate: '2026-11-23',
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
