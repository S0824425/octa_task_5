import { expect, test, type Page } from '@playwright/test'

/**
 * Полный пользовательский сценарий уровня 5:
 * login → create request → assign → change status → comment → logout.
 */

const OPERATOR = { email: 'operator@workflow.ru', password: 'workflow' }

/** Ждём гидрацию Vue, иначе клики уходят в статичный SSR-разметку. */
async function gotoReady(page: Page, url: string) {
  await page.goto(url)
  await page.locator('html[data-hydrated="true"]').waitFor({ state: 'attached' })
}

async function login(page: Page, email = OPERATOR.email, password = OPERATOR.password) {
  await gotoReady(page, '/login')
  await page.locator('input[name=email]').fill(email)
  await page.locator('input[name=password]').fill(password)
  await expect(page.getByRole('button', { name: 'Войти' })).toBeEnabled()
  await page.getByRole('button', { name: 'Войти' }).click()
  await expect(page).toHaveURL(/\/dashboard/)
  await expect(page.getByRole('heading', { name: 'Рабочий день под контролем' })).toBeVisible()
}

async function chooseOption(page: Page, label: string, option: string) {
  await page.locator(`.wf-select__trigger[aria-label="${label}"]`).click()
  await page.locator('.wf-select__option').filter({ hasText: option }).first().click()
}

test('полный сценарий: login → create → assign → status → comment → logout', async ({ page }) => {
  await login(page)
  await expect(page.getByRole('link', { name: /Профиль: Оператор/ })).toBeVisible()

  // 1. Создание заявки
  await gotoReady(page, '/requests')
  await expect(page.locator('.wf-requests__row').first()).toBeVisible()
  await page.getByRole('button', { name: 'Создать заявку' }).click()

  const modal = page.locator('.wf-modal__panel')
  await expect(modal).toBeVisible()
  const title = `E2E заявка ${Date.now()}`
  await modal.locator('input').first().fill(title)
  await modal.locator('textarea').fill('Проверка сквозного сценария через Playwright.')
  await chooseOption(page, 'Клиент новой заявки', 'АО «Вектор»')
  await modal.getByRole('button', { name: 'Создать' }).click()

  await expect(page).toHaveURL(/\/requests\/\d+/)
  await expect(page.getByRole('heading', { name: title })).toBeVisible()

  // 2. Назначение исполнителя
  await chooseOption(page, 'Изменить исполнителя', 'Анна П.')
  await expect(page.getByText('Исполнитель «Анна П.» сохранён')).toBeVisible()
  await expect(page.locator('.wf-detail__params').getByText('Анна П.', { exact: true })).toBeVisible()

  // 3. Смена статуса (только допустимый переход)
  await chooseOption(page, 'Изменить статус', 'В работе')
  await expect(page.getByText('Статус «В работе» сохранён')).toBeVisible()
  await expect(page.locator('.wf-detail__badges')).toContainText('В работе')

  // 4. Комментарий — отправляется ровно один раз
  const text = `Комментарий E2E ${Date.now()}`
  await page.locator('#comment-draft').fill(text)
  await page.getByRole('button', { name: 'Отправить' }).click()
  await expect(page.getByText('Комментарий добавлен')).toBeVisible()
  await expect(page.locator('.wf-comment__text').filter({ hasText: text })).toHaveCount(1)

  // 5. Logout — приватный маршрут больше не доступен
  await gotoReady(page, '/profile')
  await page.getByRole('button', { name: 'Выйти из аккаунта' }).click()
  await expect(page).toHaveURL(/\/login/)

  await page.goto('/requests')
  await expect(page).toHaveURL(/\/login\?redirect=/)

  await page.goto('/dashboard')
  await expect(page).toHaveURL(/\/login/)
})

test('BUG-3 regression: после logout прямой переход не открывает приватный раздел', async ({ page }) => {
  await login(page, 'admin@workflow.ru')
  await gotoReady(page, '/profile')
  await page.getByRole('button', { name: 'Выйти из аккаунта' }).click()
  await expect(page).toHaveURL(/\/login/)

  await page.goto('/admin/users')
  await expect(page).toHaveURL(/\/login/)
})

test('BUG-2 regression: быстрый поиск не перетирается устаревшим ответом', async ({ page }) => {
  await login(page)
  await gotoReady(page, '/requests')
  await expect(page.locator('.wf-requests__row').first()).toBeVisible()

  const search = page.getByLabel('Поиск заявок')
  await search.fill('CRM')
  await search.fill('лицензию')

  await expect(page.locator('.wf-requests__row')).toHaveCount(1)
  await expect(page.locator('.wf-requests__row')).toContainText('Нужно продлить лицензию')
})

test('BUG-5 regression: состояние заявки сохраняется после refresh', async ({ page }) => {
  await login(page)
  await gotoReady(page, '/requests/1041')
  await expect(page.getByRole('heading', { name: 'Не приходит письмо с подтверждением' })).toBeVisible()

  await chooseOption(page, 'Изменить приоритет', 'Критический')
  await expect(page.getByText('Приоритет «Критический» сохранён')).toBeVisible()

  await page.reload()
  await expect(page.locator('.wf-detail__badges')).toContainText('Критический')
})


