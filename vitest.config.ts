import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'
import AutoImport from 'unimport/unplugin'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('./', import.meta.url))

export default defineConfig({
  plugins: [
    AutoImport.vite({
      imports: [
        { name: 'ref', from: 'vue' },
        { name: 'computed', from: 'vue' },
        { name: 'watch', from: 'vue' },
        { name: 'reactive', from: 'vue' },
        { name: 'nextTick', from: 'vue' },
        { name: 'onMounted', from: 'vue' },
        { name: 'onBeforeUnmount', from: 'vue' },
        { name: 'useState', from: '#app' },
        { name: 'useRequestFetch', from: '#app' },
        { name: 'useNuxtApp', from: '#app' },
        { name: 'navigateTo', from: '#app' },
        { name: 'defineNuxtRouteMiddleware', from: '#app' },
        { name: 'defineNuxtPlugin', from: '#app' },
        { name: 'useAsyncData', from: '#app' },
        { name: 'useSeoMeta', from: '#imports' },
        { name: 'useHead', from: '#imports' },
        { name: 'useRoute', from: '#imports' },
        { name: 'relativeFromNow', from: '/app/utils/format' },
        { name: 'loadDictionaries', from: '/app/composables/useRequests' }
      ],
      dirs: ['app/composables', 'app/utils', 'app/stores']
    }),
    vue()
  ],
  resolve: {
    alias: {
      '#shared': fileURLToPath(new URL('./shared', import.meta.url)),
      '~': fileURLToPath(new URL('./app', import.meta.url)),
      '#app': fileURLToPath(new URL('./tests/stubs/nuxt-app.ts', import.meta.url)),
      '#imports': fileURLToPath(new URL('./tests/stubs/nuxt-app.ts', import.meta.url))
    }
  },
  define: {
    'import.meta.server': 'false',
    'import.meta.client': 'true'
  },
  test: {
    include: ['tests/unit/**/*.test.ts', 'tests/integration/**/*.test.ts'],
    environment: 'node',
    root,
    restoreMocks: true
  }
})



