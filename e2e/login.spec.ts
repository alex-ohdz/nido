import { test, expect } from '@playwright/test';

test('login page renders the credentials form', async ({ page }) => {
  await page.goto('/login');

  await expect(page.getByRole('heading', { name: 'Accede a tu cuenta' })).toBeVisible();
  await expect(page.getByPlaceholder('tu@email.com')).toBeVisible();
});
