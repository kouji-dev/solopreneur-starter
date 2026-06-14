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

  // Sign out: wait for the app's own redirect to /sign-in, which confirms
  // sign-out finished and the session cookie was cleared (avoids racing the
  // async sign-out with the navigation below).
  await page.getByTestId('signout').click();
  await expect(page).toHaveURL(/sign-in/, { timeout: 15_000 });

  // The protected route now redirects the unauthenticated user back to sign-in.
  await page.goto('/protected');
  await expect(page).toHaveURL(/sign-in/, { timeout: 15_000 });
});
