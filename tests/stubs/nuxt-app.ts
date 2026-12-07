import { ref } from 'vue'

/** Минимальный стаб Nuxt-рантайма для unit-тестов композаблов. */
export function useNuxtApp() {
  return { $api: (() => Promise.resolve({})) as unknown }
}

export function useState<T>(_key: string, init?: () => T) {
  return ref(init ? init() : (null as T))
}

export function useRequestFetch() {
  return (() => Promise.resolve({})) as unknown
}

export function navigateTo() {
  return Promise.resolve()
}

export function useRouter() {
  return { replace: () => Promise.resolve(), push: () => Promise.resolve() }
}

export function useRoute() {
  return { query: {}, params: {}, path: '/', fullPath: '/' }
}

export function useAsyncData<T>(_key: unknown, _fn?: () => Promise<T>) {
  return { data: ref(null), pending: ref(false), error: ref(null), refresh: () => Promise.resolve(), status: ref('idle') }
}

export function useHead() {}
export function useSeoMeta() {}
export function useId() {
  return 'test-id'
}
