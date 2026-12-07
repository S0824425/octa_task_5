import { expect, test } from '@playwright/test'

const OPERATOR = { email: 'operator@workflow.ru', password: 'workflow' }

async function gotoReady(page: import('@playwright/test').Page, url: string) {
  await page.goto(url)
  await page.locator('html[data-hydrated="true"]').waitFor({ state: 'attached' })
}

async function login(page: import('@playwright/test').Page) {
  await gotoReady(page, '/login')
  await page.locator('input[name=email]').fill(OPERATOR.email)
  await page.locator('input[name=password]').fill(OPERATOR.password)
  await page.getByRole('button', { name: 'Войти' }).click()
  await expect(page).toHaveURL(/\/dashboard/)
}

async function chooseOption(page: import('@playwright/test').Page, label: string, option: string) {
  await page.locator(`.wf-select__trigger[aria-label="${label}"]`).click()
  await page.locator('.wf-select__option').filter({ hasText: option }).first().click()
}

test('BUG-4 regression: 500 на PATCH откатывает приоритет', async ({ page }) => {
  await login(page)
  await gotoReady(page, '/requests/1041?fault=500')
  await expect(page.getByRole('heading', { name: 'Не приходит письмо с подтверждением' })).toBeVisible()

  await chooseOption(page, 'Изменить приоритет', 'Критический')

  await expect(page.getByText(/вернули прежнее значение/)).toBeVisible()
  await expect(page.locator('.wf-detail__badges')).toContainText('Обычный')
})

test('BUG-4 regression: 401 на PATCH уводит на логин', async ({ page }) => {
  await login(page)
  await gotoReady(page, '/requests/1041?fault=401')

  await chooseOption(page, 'Изменить приоритет', 'Критический')

  await expect(page).toHaveURL(/\/login/)
})
