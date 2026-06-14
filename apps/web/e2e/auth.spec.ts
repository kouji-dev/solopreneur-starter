import { test, expect } from '@playwright/test';

test('sign up, see protected messages, sign out', async ({ page }) => {
  const email = `user+${Date.now()}@example.com`;

  await page.goto('/sign-up');
  await page.getByTestId('name').fill('Test User');
  await page.getByTestId('email').fill(email);
  await page.getByTestId('password').fill('password1234');
  await page.getByTestId('submit').click();

  // Lands on the protected page and renders the seeded message.
  await expect(page.getByTestId('message').first()).toHaveText(/Postgres/, { timeout: 15_000 });

  // Sign out, then the protected route redirects to sign-in.
  await page.getByTestId('signout').click();
  await page.goto('/protected');
  await expect(page).toHaveURL(/sign-in/, { timeout: 15_000 });
});
