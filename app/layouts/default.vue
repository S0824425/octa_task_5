<script setup lang="ts">
const route = useRoute()
const { user, allow } = useAuth()

const navLinks = computed(() => [
  { label: 'Обзор', to: '/dashboard' },
  { label: 'Заявки', to: '/requests' },
  ...(allow('users.manage') ? [{ label: 'Пользователи', to: '/admin/users' }] : [])
])

const navRef = ref<HTMLElement | null>(null)
const mobileOpen = ref(false)
const mobileToggleRef = ref<HTMLButtonElement | null>(null)
const mobileSheetRef = ref<HTMLElement | null>(null)

const isActive = (to: string): boolean => route.path === to || route.path.startsWith(`${to}/`)

function focusNav(direction: 1 | -1): void {
  const links = Array.from(navRef.value?.querySelectorAll<HTMLElement>('a') ?? [])
  if (links.length === 0) return
  const current = links.indexOf(document.activeElement as HTMLElement)
  const next = current === -1 ? 0 : (current + direction + links.length) % links.length
  links[next]?.focus()
}

function onNavKeydown(event: KeyboardEvent): void {
  if (event.key === 'ArrowRight') {
    event.preventDefault()
    focusNav(1)
  } else if (event.key === 'ArrowLeft') {
    event.preventDefault()
    focusNav(-1)
  }
}

function openMobile(): void {
  mobileOpen.value = true
  nextTick(() => mobileSheetRef.value?.querySelector<HTMLElement>('a, button')?.focus())
}

function closeMobile(returnFocus = false): void {
  mobileOpen.value = false
  if (returnFocus) nextTick(() => mobileToggleRef.value?.focus())
}

function onMobileKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    event.preventDefault()
    closeMobile(true)
    return
  }
  if (event.key !== 'Tab' || !mobileSheetRef.value) return
  const focusable = Array.from(mobileSheetRef.value.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'))
  if (focusable.length === 0) return
  const first = focusable[0]!
  const last = focusable[focusable.length - 1]!
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first.focus()
  }
}

watch(() => route.fullPath, () => closeMobile())
</script>

<template>
  <div class="wf-app">
    <a href="#app-main" class="skip-link">Перейти к содержимому</a>
    <header class="wf-app__topbar">
      <div class="wf-app__inner">
        <NuxtLink to="/dashboard" class="wf-app__brand" aria-label="WorkFlow — обзор">WorkFlow</NuxtLink>

        <nav ref="navRef" class="wf-app__nav" aria-label="Разделы приложения" @keydown="onNavKeydown">
          <NuxtLink
            v-for="link in navLinks"
            :key="link.to"
            :to="link.to"
            class="wf-app__nav-link"
            :class="{ 'is-active': isActive(link.to) }"
            :aria-current="isActive(link.to) ? 'page' : undefined"
          >
            {{ link.label }}
          </NuxtLink>
        </nav>

        <div class="wf-app__right">
          <button type="button" class="wf-app__icon-btn" aria-label="Уведомления">
            <AppIcon name="bell" :size="20" />
          </button>

          <NuxtLink to="/profile" class="wf-app__account-trigger" :aria-label="`Профиль: ${user.name}`">
            <AppAvatar :initials="user.initials || '—'" :size="32" />
            <span class="wf-app__account-name">{{ user.name }}</span>
          </NuxtLink>

          <button
            ref="mobileToggleRef"
            type="button"
            class="wf-app__icon-btn wf-app__burger"
            :aria-expanded="mobileOpen"
            aria-controls="app-mobile-nav"
            :aria-label="mobileOpen ? 'Закрыть меню разделов' : 'Открыть меню разделов'"
            @click="openMobile"
          >
            <AppIcon name="menu" :size="20" />
          </button>
        </div>
      </div>
    </header>

    <Transition name="wf-sheet">
      <div v-if="mobileOpen" class="wf-app__overlay" @click.self="closeMobile(true)">
        <div id="app-mobile-nav" ref="mobileSheetRef" class="wf-app__sheet" role="dialog" aria-modal="true" aria-label="Меню разделов" @keydown="onMobileKeydown">
          <div class="wf-app__sheet-head">
            <span class="wf-app__brand">WorkFlow</span>
            <button type="button" class="wf-app__icon-btn" aria-label="Закрыть меню" @click="closeMobile(true)">
              <AppIcon name="x" :size="18" />
            </button>
          </div>
          <NuxtLink
            v-for="link in navLinks"
            :key="`sheet-${link.to}`"
            :to="link.to"
            class="wf-app__sheet-link"
            :class="{ 'is-active': isActive(link.to) }"
            :aria-current="isActive(link.to) ? 'page' : undefined"
          >
            {{ link.label }}
          </NuxtLink>
        </div>
      </div>
    </Transition>

    <main id="app-main" class="wf-app__main">
      <slot />
    </main>
    <AppToaster />
  </div>
</template>

<style scoped>
.wf-app {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background: var(--octagon-color-bg-page);
}

.wf-app__topbar {
  position: sticky;
  top: 0;
  z-index: 70;
  background: rgba(27, 25, 56, 0.94);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--octagon-color-border-subtle);
}

.wf-app__inner {
  display: flex;
  align-items: center;
  gap: var(--octagon-spacing-xl);
  width: 100%;
  max-width: var(--octagon-content-max);
  margin: 0 auto;
  padding: 0 var(--octagon-spacing-2xl);
}

.wf-app__topbar .wf-app__inner {
  min-height: var(--octagon-topbar-height);
}

.wf-app__brand {
  font-size: 18px;
  font-weight: 600;
  line-height: 20px;
  color: var(--octagon-color-text-primary);
  white-space: nowrap;
}

.wf-app__nav {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
}

.wf-app__nav-link {
  padding: 6px 10px;
  border-radius: var(--octagon-radius-md);
  color: var(--octagon-color-text-secondary);
  font-size: 14px;
  transition: color 0.15s ease, background-color 0.15s ease;
}

.wf-app__nav-link:hover {
  color: var(--octagon-color-text-primary);
  background: var(--octagon-color-bg-subtle);
}

.wf-app__nav-link.is-active {
  color: var(--octagon-color-text-primary);
}

.wf-app__right {
  display: flex;
  align-items: center;
  gap: var(--octagon-spacing-md);
  margin-left: 40px;
}

.wf-app__icon-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  background: transparent;
  border: 1px solid transparent;
  border-radius: var(--octagon-radius-md);
  color: var(--octagon-color-text-secondary);
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.wf-app__icon-btn:hover {
  background: var(--octagon-color-bg-subtle);
  color: var(--octagon-color-text-primary);
}

.wf-app__icon-btn:focus-visible {
  outline: none;
  box-shadow: 0 0 0 2px var(--octagon-color-bg-page), 0 0 0 4px var(--octagon-color-text-accent);
}

.wf-app__account-trigger {
  display: flex;
  align-items: center;
  gap: var(--octagon-spacing-sm);
  height: 40px;
  padding: 0 var(--octagon-spacing-sm) 0 4px;
  border: 1px solid transparent;
  border-radius: var(--octagon-radius-md);
  color: var(--octagon-color-text-primary);
}

.wf-app__account-trigger:hover {
  background: var(--octagon-color-bg-subtle);
}

.wf-app__account-trigger:focus-visible {
  outline: none;
  box-shadow: 0 0 0 2px var(--octagon-color-bg-page), 0 0 0 4px var(--octagon-color-text-accent);
}

.wf-app__account-name {
  font-size: 12px;
  font-weight: 500;
}

.wf-app__burger {
  display: none;
}

.wf-app__overlay {
  position: fixed;
  inset: 0;
  z-index: 90;
  background: rgba(10, 8, 28, 0.7);
}

.wf-app__sheet {
  position: absolute;
  right: 0;
  top: 0;
  bottom: 0;
  width: min(320px, 86vw);
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: var(--octagon-spacing-lg);
  background: var(--octagon-color-bg-surface);
  border-left: 1px solid var(--octagon-color-border-strong);
}

.wf-app__sheet-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--octagon-spacing-md);
}

.wf-app__sheet-link {
  padding: 12px;
  border-radius: var(--octagon-radius-md);
  color: var(--octagon-color-text-primary);
  font-size: 14px;
}

.wf-app__sheet-link:hover {
  background: var(--octagon-color-bg-subtle);
}

.wf-app__sheet-link.is-active {
  background: var(--octagon-color-bg-accent-soft);
}

.wf-app__main {
  flex: 1;
  width: 100%;
}

.wf-sheet-enter-active,
.wf-sheet-leave-active {
  transition: opacity 0.18s ease;
}

.wf-sheet-enter-active .wf-app__sheet,
.wf-sheet-leave-active .wf-app__sheet {
  transition: transform 0.18s ease;
}

.wf-sheet-enter-from,
.wf-sheet-leave-to {
  opacity: 0;
}

.wf-sheet-enter-from .wf-app__sheet,
.wf-sheet-leave-to .wf-app__sheet {
  transform: translateX(24px);
}

@media (max-width: 1023px) {
  .wf-app__inner {
    padding: 0 var(--octagon-spacing-xl);
  }

  .wf-app__account-name {
    display: none;
  }
}

@media (max-width: 767px) {
  .wf-app__inner {
    padding: 0 var(--octagon-spacing-lg);
    gap: var(--octagon-spacing-md);
  }

  .wf-app__topbar .wf-app__inner {
    min-height: 64px;
  }

  .wf-app__nav {
    display: none;
  }

  .wf-app__right {
    margin-left: auto;
  }

  .wf-app__burger {
    display: inline-flex;
  }
}
</style>



