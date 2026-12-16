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
