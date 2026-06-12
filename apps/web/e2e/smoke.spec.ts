import { test, expect } from '@playwright/test';

test('renders the hello message fetched from the API', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId('hello')).toHaveText(/Hono/, { timeout: 15_000 });
});
