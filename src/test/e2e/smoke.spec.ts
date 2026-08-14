import { test, expect, type Page } from '@playwright/test';

test('loads login page', async ({ page }: { page: Page }) => {
  await page.goto('/#/login');
  await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
});
