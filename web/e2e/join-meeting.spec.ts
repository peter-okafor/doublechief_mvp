import { test, expect } from '@playwright/test';

const MEETING_URL = 'https://meet.google.com/fqx-swix-qzt';
const MEETING_TITLE = 'E2E Test Meeting';

test.describe('Join Now E2E Flow', () => {
  test('dashboard loads with sidebar and Join Now button', async ({ page }) => {
    await page.goto('/');

    await expect(page.locator('aside')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Meetings' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Calendar' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Settings' })).toBeVisible();
    await expect(page.locator('header').getByRole('button', { name: /join now/i })).toBeVisible();
  });

  test('join meeting via URL and verify meeting detail page', async ({ page }) => {
    await page.goto('/');

    // Open Join Now modal via TopBar header button
    await page.locator('header').getByRole('button', { name: /join now/i }).click();

    // Verify modal is open by checking for the heading (not the home page button)
    await expect(page.getByRole('heading', { name: 'Join a Meeting Now' })).toBeVisible();

    // Fill in meeting URL and optional title
    await page.fill('input[placeholder="Paste meeting URL..."]', MEETING_URL);
    await page.fill('input[placeholder="Meeting title (optional)"]', MEETING_TITLE);

    // Submit the form and wait for the API response + redirect
    const [response] = await Promise.all([
      page.waitForResponse(
        (res) => res.url().includes('/meetings/join-now') && res.request().method() === 'POST',
        { timeout: 30_000 },
      ),
      // Click the submit button inside the modal form (type=submit)
      page.locator('form button[type="submit"]').click(),
    ]);

    // Verify backend accepted the request (201 Created)
    expect(response.status()).toBe(201);

    // Wait for navigation to meeting detail page
    await page.waitForURL(/\/meetings\/\d+/, { timeout: 15_000 });
    expect(page.url()).toMatch(/\/meetings\/\d+/);

    // Verify meeting title is shown
    await expect(page.getByText(MEETING_TITLE)).toBeVisible({ timeout: 10_000 });

    // Verify status badge is shown (LIVE if Vexa is running, UPCOMING otherwise)
    await expect(page.getByText(/^(LIVE|UPCOMING)$/)).toBeVisible({ timeout: 10_000 });

    // Verify Transcript and Action Items tabs exist
    await expect(page.getByRole('tab', { name: /transcript/i })).toBeVisible();
    await expect(page.getByRole('tab', { name: /action items/i })).toBeVisible();
  });

  test('new meeting appears in meetings list', async ({ page }) => {
    await page.goto('/meetings');

    // Without Vexa running, meeting lands in UPCOMING tab
    await page.getByRole('tab', { name: /upcoming/i }).click();
    await expect(page.getByText(MEETING_TITLE).first()).toBeVisible({ timeout: 10_000 });
  });
});
