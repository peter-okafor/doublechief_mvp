import { test as setup, expect } from '@playwright/test';

const AUTH_FILE = 'e2e/.auth/user.json';

export const TEST_EMAIL = 'e2e.test@doublechief.com';
export const TEST_PASS = 'TestPass1234';

setup('authenticate', async ({ page }) => {
  // Try login first
  await page.goto('/login');
  await page.fill('#email', TEST_EMAIL);
  await page.fill('#password', TEST_PASS);
  await page.click('button[type="submit"]');

  const loggedIn = await page
    .waitForURL('/', { timeout: 8_000 })
    .then(() => true)
    .catch(() => false);

  if (!loggedIn) {
    // User does not exist yet — register
    await page.goto('/register');
    await page.fill('#firstName', 'E2E');
    await page.fill('#lastName', 'Test');
    await page.fill('#email', TEST_EMAIL);
    await page.fill('#password', TEST_PASS);
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL('/', { timeout: 15_000 });
  }

  await expect(page.locator('aside')).toBeVisible();

  // Save auth state (redux-persist stores JWT in localStorage)
  await page.context().storageState({ path: AUTH_FILE });
  console.log('Auth state saved.');
});
