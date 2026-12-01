import { randomUUID } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { test, expect, type Page } from '@playwright/test'

type TestUser = {
  username: string
  email: string
  password: string
}

type CreatedEvent = {
  id: number
}

type RegisteredUserResponse = {
  user: {
    username: string
  }
}

function createUser(): TestUser {
  const identifier = randomUUID().replaceAll('-', '').slice(0, 12)
  return {
    username: `e2e-${identifier}`,
    email: `e2e-${identifier}@example.com`,
    password: `Campus-${identifier}-Pass`,
  }
}

async function expectAuthenticated(page: Page) {
  await expect(page).toHaveURL(/#events$/)
  await expect(page.getByRole('heading', { name: 'Browse events', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Log out', exact: true })).toBeVisible()
}

async function register(page: Page, user: TestUser) {
  await page.goto('/')
  await page.getByRole('button', { name: 'Create a new account' }).click()
  await page.getByLabel('Username').fill(user.username)
  await page.getByLabel('Email').fill(user.email)
  await page.getByLabel('Password').fill(user.password)

  const responsePromise = page.waitForResponse((response) =>
    response.url().endsWith('/users/register') && response.request().method() === 'POST',
  )
  await page.getByRole('button', { name: 'Register' }).click()
  const response = await responsePromise
  expect(response.ok()).toBeTruthy()
  const authResponse = await response.json() as RegisteredUserResponse
  expect(authResponse.user.username).toBe(user.username)
  await expectAuthenticated(page)
}

function getEventCard(page: Page, name: string) {
  return page.getByRole('listitem').filter({
    has: page.getByRole('heading', { name, exact: true }),
  })
}

async function createEvent(page: Page, name: string) {
  await page.getByRole('link', { name: 'Create event' }).click()
  await expect(page.getByLabel('Event title')).toBeVisible()

  const date = new Date()
  date.setDate(date.getDate() + 1)
  const dateValue = [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')

  await page.getByLabel('Event title').fill(name)
  await page.getByLabel('Date', { exact: true }).fill(dateValue)
  await page.getByLabel('Start time hour', { exact: true }).selectOption('10')
  await page.getByLabel('Start time minute', { exact: true }).selectOption('00')
  await page.getByRole('group', { name: 'Start time period' }).getByRole('button', { name: 'AM' }).click()
  await page.getByLabel('Location').fill('Campus Center')
  await page.getByLabel('Description').fill('An E2E test event.')

  const responsePromise = page.waitForResponse((response) =>
    response.url().endsWith('/events') && response.request().method() === 'POST',
  )
  await page.getByRole('button', { name: 'Create event', exact: true }).click()
  const response = await responsePromise
  expect(response.ok()).toBeTruthy()
  const event = await response.json() as CreatedEvent

  await page.getByRole('link', { name: 'View events' }).click()
  const eventCard = getEventCard(page, name)
  await expect(eventCard).toBeVisible()

  return { event, eventCard }
}

function approveEvent(eventId: number) {
  const databasePath = process.env.CAMPUS_CONNECT_E2E_DB
  if (!databasePath) {
    throw new Error('Playwright did not provide the isolated E2E database path.')
  }

  execFileSync(
    'go',
    ['run', './cmd/moderate', '-db', databasePath, '-approve', String(eventId)],
    { cwd: 'backend', stdio: 'pipe' },
  )
}

test('a visitor can create a new account', async ({ page }) => {
  const user = createUser()
  await register(page, user)
})

test('a registered user can log in with valid credentials', async ({ page }) => {
  const user = createUser()
  await register(page, user)
  await page.getByRole('button', { name: 'Log out' }).click()

  await expect(page.getByRole('heading', { name: 'Log in' })).toBeVisible()
  await page.getByLabel('Username or email').fill(user.username)
  await page.getByLabel('Password').fill(user.password)
  await page.getByRole('button', { name: 'Log in', exact: true }).click()

  await expectAuthenticated(page)
})

test('a user can create an event and see it pending moderation', async ({ page }) => {
  await register(page, createUser())
  const { eventCard } = await createEvent(page, `Pending event ${randomUUID()}`)

  await expect(eventCard.getByRole('button', { name: 'Pending approval' })).toBeVisible()
})

test('missing event information displays validation messages', async ({ page }) => {
  await register(page, createUser())
  await page.getByRole('link', { name: 'Create event' }).click()
  await page.getByRole('button', { name: 'Create event', exact: true }).click()

  await expect(page.getByText('5 fields need attention.')).toBeVisible()
  await expect(page.getByText('Enter an event title.')).toBeVisible()
  await expect(page.getByText('Choose a date.')).toBeVisible()
  await expect(page.getByText('Choose a start time.')).toBeVisible()
  await expect(page.getByText('Enter a location.')).toBeVisible()
  await expect(page.getByText('Enter a description.')).toBeVisible()
})

test('a user can register for an approved event', async ({ page }) => {
  await register(page, createUser())
  const name = `RSVP event ${randomUUID()}`
  const { event } = await createEvent(page, name)
  approveEvent(event.id)

  await page.getByRole('button', { name: 'Log out' }).click()
  await register(page, createUser())
  const eventCard = getEventCard(page, name)
  await expect(eventCard).toBeVisible()
  await eventCard.getByRole('button', { name: 'Register' }).click()

  await expect(eventCard.getByRole('button', { name: 'Cancel registration' })).toBeVisible()
})

test('an event creator can cancel and remove their event', async ({ page }) => {
  await register(page, createUser())
  const name = `Cancelled event ${randomUUID()}`
  const { eventCard } = await createEvent(page, name)
  await eventCard.getByRole('heading', { name, exact: true }).click()

  page.once('dialog', (dialog) => dialog.accept())
  await page.getByRole('dialog').getByRole('button', { name: 'Delete event' }).click()

  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(getEventCard(page, name)).toHaveCount(0)
})
