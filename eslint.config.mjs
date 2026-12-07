import js from '@eslint/js'
import tseslint from 'typescript-eslint'
import pluginVue from 'eslint-plugin-vue'
import vueParser from 'vue-eslint-parser'
import globals from 'globals'

export default [
  { ignores: ['.nuxt/**', '.output/**', 'node_modules/**', 'test-results/**', 'playwright-report/**', 'public/**'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...pluginVue.configs['flat/recommended'],
  {
    files: ['**/*.vue'],
    languageOptions: {
      parser: vueParser,
      parserOptions: { parser: tseslint.parser, ecmaVersion: 2023, sourceType: 'module' }
    },
    rules: {
      'vue/multi-word-component-names': 'off',
      'vue/singleline-html-element-content-newline': 'off',
      'vue/max-attributes-per-line': 'off',
      'vue/html-self-closing': 'off',
      'vue/html-indent': 'off',
      'vue/attributes-order': 'off',
      'vue/first-attribute-linebreak': 'off',
      'vue/html-closing-bracket-newline': 'off'
    }
  },
  {
    files: ['**/*.ts', '**/*.mjs'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }]
    }
  },
  {
    languageOptions: {
      ecmaVersion: 2023,
      sourceType: 'module',
      globals: {
        ...globals.browser,
        ...globals.node,
        definePageMeta: 'readonly',
        useAuth: 'readonly',
        useToast: 'readonly',
        useDialog: 'readonly',
        useDebounce: 'readonly',
        useRequests: 'readonly',
        useRequestList: 'readonly',
        useRequestDetail: 'readonly',
        loadDictionaries: 'readonly',
        SORT_OPTIONS: 'readonly',
        relativeFromNow: 'readonly',
        formatDateTime: 'readonly',
        initialsOf: 'readonly',
        initialsFrom: 'readonly',
        clearError: 'readonly',
        useUiPreferencesStore: 'readonly',
        useRequestEntityStore: 'readonly',
        useState: 'readonly',
        console: 'readonly',
        process: 'readonly',
        window: 'readonly',
        document: 'readonly',
        navigator: 'readonly',
        setTimeout: 'readonly',
        clearTimeout: 'readonly',
        fetch: 'readonly',
        crypto: 'readonly',
        AbortController: 'readonly',
        DOMException: 'readonly',
        ref: 'readonly',
        computed: 'readonly',
        reactive: 'readonly',
        watch: 'readonly',
        nextTick: 'readonly',
        onMounted: 'readonly',
        onBeforeUnmount: 'readonly',
        definePageMeta: 'readonly',
        defineNuxtPlugin: 'readonly',
        defineNuxtRouteMiddleware: 'readonly',
        defineEventHandler: 'readonly',
        useHead: 'readonly',
        useSeoMeta: 'readonly',
        useRoute: 'readonly',
        useRouter: 'readonly',
        useState: 'readonly',
        useAsyncData: 'readonly',
        useFetch: 'readonly',
        useRequestFetch: 'readonly',
        useNuxtApp: 'readonly',
        navigateTo: 'readonly',
        createError: 'readonly',
        getQuery: 'readonly',
        readBody: 'readonly',
        getRouterParam: 'readonly',
        getCookie: 'readonly',
        setCookie: 'readonly',
        deleteCookie: 'readonly',
        useId: 'readonly',
        useRuntimeConfig: 'readonly',
        $fetch: 'readonly',
        useRequestEvent: 'readonly',
        defineStore: 'readonly'
      }
    }
  }
]


