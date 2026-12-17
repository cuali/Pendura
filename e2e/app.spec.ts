import { expect, test } from '@playwright/test'

test('renders the four tabs and starts on the balance page', async ({ page }) => {
  await page.goto('/')

  await expect(page.locator('ion-tab-button')).toHaveCount(4)
  await expect(page.locator('ion-title')).toContainText('Balanço para você na Pendura')
  await expect(page.getByText('Parceiros')).toBeVisible()
})

test('registers a transaction and lists it on the operations page', async ({ page }) => {
  await page.addInitScript(() => {
    window.localStorage.setItem(
      'Pendura.pendings',
      JSON.stringify({
        'FEED-BABE-CAFE-FACE-DEAD-BEEF': {
          name: 'Pendura',
          selfie: { nick: 'Alain', tick: 0 },
          partners: [
            { nick: 'Oubli', tick: 0 },
            { nick: 'Amnésia', tick: 0 }
          ],
          operations: []
        }
      })
    )
    window.localStorage.setItem(
      'Pendura.active',
      JSON.stringify({ uuid: 'FEED-BABE-CAFE-FACE-DEAD-BEEF', name: 'Pendura', nick: 'Alain' })
    )
  })

  await page.goto('/tabs/register')

  await page.locator('ion-input input').first().fill('10')
  await page.getByRole('button', { name: 'Registrar' }).click()

  await expect(page.locator('ion-title').filter({ hasText: 'Operações para Alain na Pendura' })).toBeAttached()
  await expect(page.locator('ion-item').filter({ hasText: 'R$ 10,00' }).first()).toBeVisible()
})

test('opens the operation detail page from the operations list', async ({ page }) => {
  const ts = '2026-01-01T00:00:00.000'
  await page.addInitScript(
    (seedTs) => {
      window.localStorage.setItem(
        'Pendura.pendings',
        JSON.stringify({
          'FEED-BABE-CAFE-FACE-DEAD-BEEF': {
            name: 'Pendura',
            selfie: { nick: 'Alain', tick: 1 },
            partners: [
              { nick: 'Oubli', tick: 0 },
              { nick: 'Amnésia', tick: 0 }
            ],
            operations: [
              { ts: seedTs, tid: 'Alain¦1', from: 'Alain', to: 'Pendura', amount: 1734 },
              { ts: seedTs, tid: 'Alain¦1', from: 'Pendura', to: 'Amnésia', amount: 500 },
              { ts: seedTs, tid: 'Alain¦1', from: 'Pendura', to: 'Oubli', amount: 1234 }
            ]
          }
        })
      )
      window.localStorage.setItem(
        'Pendura.active',
        JSON.stringify({ uuid: 'FEED-BABE-CAFE-FACE-DEAD-BEEF', name: 'Pendura', nick: 'Alain' })
      )
    },
    ts
  )

  await page.goto('/tabs/operations')

  await page.locator('ion-item').filter({ hasText: 'R$ 17,34' }).first().click()

  await expect(page.locator('ion-title').filter({ hasText: 'Detalhe da operação' })).toBeAttached()
  await expect(page.getByText('R$ 17,34').first()).toBeVisible()
  await expect(page.getByText('Alain¦1')).toBeVisible()
  await expect(page.getByText('Alain').first()).toBeVisible()
  await expect(page.getByText('Oubli').first()).toBeVisible()
  await expect(page.getByText('Amnésia').first()).toBeVisible()
  await expect(page.getByRole('tab', { name: 'Operações' })).toHaveAttribute('aria-selected', 'true')

  await page.locator('ion-back-button').click()

  await expect(page.locator('ion-title').filter({ hasText: 'Operações para Alain na Pendura' })).toBeAttached()
  await expect(page.locator('ion-item').filter({ hasText: 'R$ 17,34' }).first()).toBeVisible()
})

test('shows a not-found message with a back link for an unknown operation', async ({ page }) => {
  await page.goto('/tabs/operations/unknown-tid')

  await expect(page.getByText('Operação não encontrada')).toBeVisible()
  await expect(page.getByText('unknown-tid')).toBeVisible()

  await page.locator('ion-button').filter({ hasText: 'Voltar para Operações' }).click()

  await expect(page.locator('ion-title').filter({ hasText: 'Operações para você na Pendura' })).toBeAttached()
})
