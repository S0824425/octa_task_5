<script setup lang="ts">
definePageMeta({ layout: 'public' })

useHead({ title: 'WorkFlow — поддержка, в которой ничего не теряется' })

const advantages = [
  { title: 'Все обращения рядом', text: 'Статусы, приоритеты и история общения.' },
  { title: 'Понятная ответственность', text: 'У каждой заявки есть исполнитель.' },
  { title: 'Контроль сроков', text: 'Сроки реакции и решения всегда видны.' }
]

const steps = ['01 Создайте заявку', '02 Назначьте исполнителя', '03 Подтвердите решение']
</script>

<template>
  <div class="wf-landing">
    <section id="hero" class="wf-landing__hero">
      <div class="wf-landing__container">
        <div class="wf-landing__hero-grid">
          <div class="wf-landing__copy" data-reveal>
            <p class="wf-landing__eyebrow">ЗАЯВКИ · КОМАНДА · РЕЗУЛЬТАТ</p>
            <h1 class="wf-landing__title">Поддержка, в которой ничего не теряется</h1>
            <p class="wf-landing__lead">От первого обращения до решения — управляйте заявками, назначайте исполнителей и держите сроки под контролем.</p>
            <div class="wf-landing__actions">
              <NuxtLink to="/dashboard" class="wf-landing__primary">Начать работу</NuxtLink>
            </div>
          </div>
          <div class="wf-landing__art">
            <img src="/hero-mark.png" alt="Знак WorkFlow" width="360" height="360" />
          </div>
        </div>

        <ol class="wf-landing__steps" aria-label="Как работает WorkFlow">
          <li v-for="step in steps" :key="step" class="wf-landing__step">{{ step }}</li>
        </ol>
      </div>
    </section>

    <section id="features" class="wf-landing__features">
      <div class="wf-landing__container">
        <h2 class="wf-landing__section-title">Одна система для всей команды</h2>
        <ul class="wf-landing__advantages">
          <li v-for="item in advantages" :key="item.title" class="wf-landing__advantage">
            <h3>{{ item.title }}</h3>
            <p>{{ item.text }}</p>
          </li>
        </ul>
      </div>
    </section>
  </div>
</template>

<style scoped>
.wf-landing__container {
  width: 100%;
  max-width: var(--octagon-content-max);
  margin: 0 auto;
  padding: 0 var(--octagon-spacing-2xl);
}

.wf-landing__hero {
  padding: 72px 0 40px;
}

.wf-landing__hero-grid {
  display: grid;
  grid-template-columns: minmax(0, 600px) minmax(0, 1fr);
  align-items: center;
  gap: var(--octagon-spacing-2xl);
}

.wf-landing__eyebrow {
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.08em;
  color: var(--octagon-color-text-sidebar);
}

.wf-landing__title {
  margin-top: var(--octagon-spacing-lg);
  max-width: 560px;
  font-size: clamp(32px, 4.2vw, 52px);
  font-weight: 700;
  line-height: 1.2;
  color: var(--octagon-color-text-inverse);
  letter-spacing: -0.01em;
}

.wf-landing__lead {
  margin-top: var(--octagon-spacing-lg);
  max-width: 520px;
  font-size: 14px;
  line-height: 20px;
  color: var(--octagon-color-text-sidebar);
}

.wf-landing__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--octagon-spacing-md);
  margin-top: var(--octagon-spacing-xl);
}

.wf-landing__primary,
.wf-landing__secondary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 44px;
  padding: 0 var(--octagon-spacing-xl);
  border-radius: var(--octagon-radius-md);
  font-size: 14px;
  font-weight: 500;
  transition: background-color 0.15s ease, border-color 0.15s ease, transform 0.15s ease;
}

.wf-landing__primary {
  background-image: var(--octagon-gradient-action);
  color: var(--octagon-color-text-inverse);
  border: 1px solid transparent;
}

.wf-landing__primary:hover {
  background-image: var(--octagon-gradient-action-hover);
}

.wf-landing__secondary {
  background: var(--octagon-color-bg-surface);
  border: 1px solid var(--octagon-color-border-strong);
  color: var(--octagon-color-text-primary);
}

.wf-landing__secondary:hover {
  background: var(--octagon-color-bg-subtle);
  border-color: var(--octagon-color-text-accent);
}

.wf-landing__primary:active,
.wf-landing__secondary:active {
  transform: translateY(1px);
}

.wf-landing__primary:focus-visible,
.wf-landing__secondary:focus-visible {
  outline: none;
  box-shadow: 0 0 0 2px var(--octagon-color-bg-page), 0 0 0 4px var(--octagon-color-text-accent);
}

.wf-landing__art {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--octagon-spacing-xl);
}

.wf-landing__art img {
  width: min(360px, 100%);
  height: auto;
  filter: drop-shadow(0 24px 60px rgba(57, 53, 160, 0.45));
}

.wf-landing__steps {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--octagon-spacing-lg);
  margin-top: 56px;
}

.wf-landing__step {
  padding: var(--octagon-spacing-xl);
  background: var(--octagon-color-bg-surface);
  border: 1px solid var(--octagon-color-border-default);
  border-radius: var(--octagon-radius-md);
  font-size: 16px;
  font-weight: 600;
  line-height: 24px;
}

.wf-landing__features {
  padding: 64px 0;
  background: var(--octagon-color-bg-page);
}

.wf-landing__section-title {
  font-size: clamp(22px, 2.6vw, 28px);
  font-weight: 700;
  line-height: 36px;
  color: var(--octagon-color-text-primary);
}

.wf-landing__advantages {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--octagon-spacing-lg);
  margin-top: var(--octagon-spacing-xl);
}

.wf-landing__advantage {
  display: flex;
  flex-direction: column;
  gap: var(--octagon-spacing-lg);
  padding: var(--octagon-spacing-xl);
  background: var(--octagon-color-bg-surface);
  border: 1px solid var(--octagon-color-border-default);
  border-radius: var(--octagon-radius-md);
  transition: border-color 0.15s ease;
}

.wf-landing__advantage:hover {
  border-color: var(--octagon-color-border-strong);
}

.wf-landing__advantage h3 {
  font-size: 16px;
  font-weight: 600;
  line-height: 24px;
}

.wf-landing__advantage p {
  font-size: 14px;
  line-height: 20px;
  color: var(--octagon-color-text-secondary);
}

.wf-landing__cta {
  padding: 48px 0 72px;
  border-top: 1px solid var(--octagon-color-border-subtle);
}

.wf-landing__cta-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--octagon-spacing-xl);
  flex-wrap: wrap;
}

.wf-landing__cta-inner .wf-landing__lead {
  margin-top: var(--octagon-spacing-sm);
}

@media (max-width: 900px) {
  .wf-landing__hero-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .wf-landing__art {
    order: -1;
    padding: 0;
  }

  .wf-landing__art img {
    width: min(190px, 52%);
  }

  .wf-landing__hero {
    padding-top: 48px;
  }

  .wf-landing__steps,
  .wf-landing__advantages {
    grid-template-columns: minmax(0, 1fr);
  }

  .wf-landing__steps {
    margin-top: 32px;
  }

  .wf-landing__hero {
    padding-bottom: 24px;
  }
}

@media (max-width: 767px) {
  .wf-landing__container {
    padding: 0 var(--octagon-spacing-lg);
  }

  .wf-landing__step,
  .wf-landing__advantage {
    padding: var(--octagon-spacing-lg);
  }
}

@media (max-width: 420px) {
  .wf-landing__container {
    padding: 0 var(--octagon-spacing-md);
  }

  .wf-landing__actions {
    flex-direction: column;
  }

  .wf-landing__primary,
  .wf-landing__secondary {
    width: 100%;
  }
}
</style>




