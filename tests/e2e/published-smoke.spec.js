import { randomUUID } from 'node:crypto'
import { expect, test } from '@playwright/test'

test('основной сценарий сохраняется и профили изолированы', async ({ page, request }) => {
  const runId = randomUUID().slice(0, 8)
  const firstProfile = `Bloom CI A ${runId}`
  const secondProfile = `Bloom CI B ${runId}`
  const goalTitle = `Smoke цель ${runId}`
  const taskTitle = `Smoke задача ${runId}`

  const response = await page.goto('/', { waitUntil: 'domcontentloaded' })
  expect(response, 'Главная страница должна вернуть HTTP-ответ').not.toBeNull()
  expect(response.status(), 'Опубликованный сайт должен быть доступен без авторизации').toBeLessThan(400)

  await expect(page.getByRole('heading', { name: 'Ваш сад начинается здесь' })).toBeVisible()
  await page.getByLabel('Имя').fill(firstProfile)
  await page.getByRole('button', { name: 'Продолжить' }).click()
  await expect(page.getByRole('heading', { name: 'Мой сад' })).toBeVisible()

  await page.getByRole('button', { name: 'Создать цель', exact: true }).first().click()
  const createDialog = page.getByRole('dialog')
  await expect(createDialog).toBeVisible()
  await createDialog.getByPlaceholder('Например, подготовиться к экзамену').fill(goalTitle)
  await createDialog.getByRole('textbox', { name: 'Задача 1' }).fill(taskTitle)
  await createDialog.getByRole('button', { name: 'Сохранить цель' }).click()
  await expect(createDialog).toBeHidden()

  await page.getByRole('tab', { name: 'Открыть цели и задачи' }).click()
  let goalPanel = page.locator('article.goal-panel').filter({
    has: page.getByRole('heading', { name: goalTitle, exact: true }),
  })
  await expect(goalPanel).toBeVisible()

  const taskCheckbox = goalPanel.getByRole('checkbox', { name: `Выполнить: ${taskTitle}` })
  await taskCheckbox.click()
  await expect(goalPanel.getByRole('checkbox', { name: `Отменить выполнение: ${taskTitle}` })).toBeChecked()
  await expect(goalPanel.getByRole('progressbar', { name: 'Прогресс 100%' })).toBeVisible()
  await expect(goalPanel.getByText('Пион · Цветение', { exact: true })).toBeVisible()

  await page.reload({ waitUntil: 'domcontentloaded' })
  await expect(page.getByRole('heading', { name: 'Мой сад' })).toBeVisible()
  await page.getByRole('tab', { name: 'Открыть цели и задачи' }).click()
  goalPanel = page.locator('article.goal-panel').filter({
    has: page.getByRole('heading', { name: goalTitle, exact: true }),
  })
  await expect(goalPanel).toBeVisible()
  await expect(goalPanel.getByRole('checkbox', { name: `Отменить выполнение: ${taskTitle}` })).toBeChecked()
  await expect(goalPanel.getByRole('progressbar', { name: 'Прогресс 100%' })).toBeVisible()

  await page.getByRole('button', { name: new RegExp(`^Выйти из профиля ${firstProfile}`) }).click()
  await page.getByLabel('Имя').fill(secondProfile)
  await page.getByRole('button', { name: 'Продолжить' }).click()
  await page.getByRole('tab', { name: 'Открыть цели и задачи' }).click()
  await expect(page.getByRole('heading', { name: 'Здесь пока нет целей' })).toBeVisible()
  await expect(page.getByRole('heading', { name: goalTitle, exact: true })).toHaveCount(0)

  await page.getByRole('button', { name: new RegExp(`^Выйти из профиля ${secondProfile}`) }).click()
  await page.getByLabel('Имя').fill(firstProfile)
  await page.getByRole('button', { name: 'Продолжить' }).click()
  await page.getByRole('tab', { name: 'Открыть цели и задачи' }).click()
  await expect(page.getByRole('heading', { name: goalTitle, exact: true })).toBeVisible()

  const manifestResponse = await request.get('/manifest.webmanifest')
  const serviceWorkerResponse = await request.get('/sw.js')
  expect(manifestResponse.ok(), 'PWA manifest должен быть доступен').toBeTruthy()
  expect(serviceWorkerResponse.ok(), 'Service worker должен быть доступен').toBeTruthy()
})
