<script setup lang="ts">
const links = [
  { label: 'Главная', to: '/' },
  { label: 'Статьи', to: '/#features' },
  { label: 'Помощь', to: '/login' },
  { label: 'FAQ', to: '/login' }
]

const menuOpen = ref(false)
const mobileToggleRef = ref<HTMLButtonElement | null>(null)
const mobileMenuRef = ref<HTMLElement | null>(null)

function closeMenu(returnFocus = false): void {
  menuOpen.value = false
  if (returnFocus) nextTick(() => mobileToggleRef.value?.focus())
}

function onMenuKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    event.preventDefault()
    closeMenu(true)
    return
  }
  if (event.key !== 'Tab' || !mobileMenuRef.value) return
  const focusable = Array.from(mobileMenuRef.value.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'))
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

watch(menuOpen, async (isOpen) => {
  if (!import.meta.client) return
  if (isOpen) {
    await nextTick()
    mobileMenuRef.value?.querySelector<HTMLElement>('a, button')?.focus()
  }
})

function onHashNavigate(): void {
  closeMenu()
}
</script>

<template>
  <div class="wf-public">
    <a href="#main" class="skip-link">Перейти к содержимому</a>
    <header class="wf-public__header">
      <div class="wf-public__inner">
        <NuxtLink to="/" class="wf-public__brand" aria-label="WorkFlow — на главную">WorkFlow</NuxtLink>
        <nav class="wf-public__nav" aria-label="Основная навигация">
          <NuxtLink v-for="link in links" :key="link.label" :to="link.to" class="wf-public__link">
            {{ link.label }}
          </NuxtLink>
        </nav>
        <div class="wf-public__actions">
          <NuxtLink to="/login" class="wf-public__cta" aria-label="Войти в систему">Войти</NuxtLink>
          <button
            ref="mobileToggleRef"
            type="button"
            class="wf-public__burger"
            :aria-expanded="menuOpen"
            aria-controls="public-mobile-menu"
            aria-label="Открыть меню"
            @click="menuOpen = !menuOpen"
          >
            <AppIcon :name="menuOpen ? 'x' : 'menu'" :size="20" />
          </button>
        </div>
      </div>
      <Transition name="wf-menu">
        <div v-if="menuOpen" id="public-mobile-menu" ref="mobileMenuRef" class="wf-public__mobile" @keydown="onMenuKeydown">
          <NuxtLink
            v-for="link in links"
            :key="`m-${link.label}`"
            :to="link.to"
            class="wf-public__mobile-link"
            @click="onHashNavigate"
          >
            {{ link.label }}
          </NuxtLink>
          <NuxtLink to="/login" class="wf-public__mobile-link" @click="onHashNavigate">Войти</NuxtLink>
        </div>
      </Transition>
    </header>

    <main id="main" class="wf-public__main">
      <slot />
    </main>

    <footer class="wf-public__footer">
      <div class="wf-public__inner wf-public__footer-inner">
        <span>WorkFlow © 2026</span>
        <nav aria-label="Ссылки в подвале" class="wf-public__footer-links">
          <NuxtLink to="/login">Помощь</NuxtLink>
          <span aria-hidden="true">·</span>
          <NuxtLink to="/login">FAQ</NuxtLink>
        </nav>
      </div>
    </footer>
    <AppToaster />
  </div>
</template>

<style scoped>
.wf-public {
  display: flex;
  min-height: 100vh;
  flex-direction: column;
  background:
    radial-gradient(900px 520px at 78% 8%, rgba(41, 37, 94, 0.75), transparent 62%),
    var(--octagon-color-bg-page);
}

.wf-public__header {
  position: sticky;
  top: 0;
  z-index: 60;
  background: rgba(23, 21, 58, 0.88);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--octagon-color-border-subtle);
}

.wf-public__inner {
  display: flex;
  align-items: center;
  gap: var(--octagon-spacing-xl);
  width: 100%;
  max-width: var(--octagon-content-max);
  margin: 0 auto;
  padding: 0 var(--octagon-spacing-2xl);
}

.wf-public__header .wf-public__inner {
  min-height: 76px;
}

.wf-public__brand {
  font-size: 20px;
  font-weight: 600;
  line-height: 28px;
  color: var(--octagon-color-text-primary);
  letter-spacing: 0.01em;
}

.wf-public__nav {
  display: flex;
  align-items: center;
  gap: var(--octagon-spacing-md);
  margin-left: auto;
}

.wf-public__link {
  padding: 6px 8px;
  border-radius: var(--octagon-radius-md);
  color: var(--octagon-color-text-secondary);
  font-family: 'Nunito Sans', var(--octagon-font);
  font-size: 14px;
  transition: color 0.15s ease, background-color 0.15s ease;
}

.wf-public__link:hover {
  color: var(--octagon-color-text-primary);
  background: var(--octagon-color-bg-subtle);
}

.wf-public__actions {
  display: flex;
  align-items: center;
  gap: var(--octagon-spacing-sm);
}

.wf-public__cta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 40px;
  padding: 0 var(--octagon-spacing-lg);
  background: var(--octagon-color-bg-surface);
  border: 1px solid var(--octagon-color-border-strong);
  border-radius: var(--octagon-radius-md);
  color: var(--octagon-color-text-primary);
  font-size: 14px;
  font-weight: 500;
  transition: background-color 0.15s ease, border-color 0.15s ease;
}

.wf-public__cta:hover {
  background: var(--octagon-color-bg-subtle);
  border-color: var(--octagon-color-text-accent);
}

.wf-public__cta:focus-visible {
  outline: none;
  box-shadow: 0 0 0 2px var(--octagon-color-bg-page), 0 0 0 4px var(--octagon-color-text-accent);
}

.wf-public__burger {
  display: none;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  background: var(--octagon-color-bg-surface);
  border: 1px solid var(--octagon-color-border-strong);
  border-radius: var(--octagon-radius-md);
  color: var(--octagon-color-text-primary);
  cursor: pointer;
}

.wf-public__burger:hover {
  background: var(--octagon-color-bg-subtle);
}

.wf-public__mobile {
  display: none;
  flex-direction: column;
  gap: 2px;
  padding: 0 var(--octagon-spacing-lg) var(--octagon-spacing-md);
  border-top: 1px solid var(--octagon-color-border-subtle);
}

.wf-public__mobile-link {
  padding: 12px;
  border-radius: var(--octagon-radius-md);
  color: var(--octagon-color-text-primary);
  font-size: 14px;
}

.wf-public__mobile-link:hover {
  background: var(--octagon-color-bg-subtle);
}

.wf-public__main {
  flex: 1;
  width: 100%;
}

.wf-public__footer {
  border-top: 1px solid var(--octagon-color-border-subtle);
  background: var(--octagon-color-bg-footer);
}

.wf-public__footer-inner {
  justify-content: space-between;
  min-height: 64px;
  color: var(--octagon-color-text-secondary);
  font-size: 12px;
}

.wf-public__footer-links {
  display: flex;
  gap: 6px;
  color: var(--octagon-color-text-accent);
}

.wf-public__footer-links a:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}

.wf-menu-enter-active,
.wf-menu-leave-active {
  transition: opacity 0.15s ease, transform 0.15s ease;
}

.wf-menu-enter-from,
.wf-menu-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

@media (max-width: 900px) {
  .wf-public__inner {
    padding: 0 var(--octagon-spacing-lg);
  }

  .wf-public__nav {
    display: none;
  }

  .wf-public__actions {
    margin-left: auto;
  }

  .wf-public__burger {
    display: inline-flex;
  }

  .wf-public__mobile {
    display: flex;
  }
}

@media (max-width: 420px) {
  .wf-public__inner {
    padding: 0 var(--octagon-spacing-md);
  }

  .wf-public__brand {
    font-size: 18px;
  }

  .wf-public__cta {
    display: none;
  }
}
</style>

