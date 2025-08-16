// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  runtimeConfig: {
    // Solo en servidor
    mongodbUri: process.env.MONGODB_URI,
    // Cliente y servidor
    public: {
      appName: 'UltraLink Quality Panel'
    }
  },

  modules: ['@primevue/nuxt-module'],

  // PrimeVue v4: configurar tema desde @primevue/themes
  primevue: {
    importTheme: {
      from: '@primevue/themes/lara',
      name: 'lara-light-blue'
    },
    // Opcional (si usas Tailwind y quieres ordenar capas de CSS):
    // cssLayerOrder: 'tailwind-base,primevue,tailwind-utilities'
  },

  // Ya no importes 'primevue/resources/...'
  css: ['primeicons/primeicons.css']
})
