import { test as setup, expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

const AUTH_DIR = 'playwright/.auth';

// Ensure auth directory exists
if (!fs.existsSync(AUTH_DIR)) {
  fs.mkdirSync(AUTH_DIR, { recursive: true });
}

/**
 * Standard user auth setup.
 * Runs once before the test suite; saves browser storage state.
 */
setup('authenticate as standard user', async ({ page }) => {
  await page.goto('/login');

  await page.getByLabel('Email').fill(
    process.env.USER_EMAIL ?? 'user@qa-playground.com',
  );
  await page.getByLabel('Password').fill(
    process.env.USER_PASSWORD ?? 'welcome2qaplayground',
  );
  await page.getByRole('button', { name: /sign in/i }).click();

  // Wait until dashboard is fully loaded
  await expect(page.getByTestId('account-balance')).toBeVisible({ timeout: 15_000 });

  await page.context().storageState({ path: path.join(AUTH_DIR, 'user.json') });
});

/**
 * Admin user auth setup.
 */
setup('authenticate as admin', async ({ page }) => {
  await page.goto('/login');

  await page.getByLabel('Email').fill(
    process.env.ADMIN_EMAIL ?? 'admin@qa-playground.com',
  );
  await page.getByLabel('Password').fill(
    process.env.ADMIN_PASSWORD ?? 'adminpassword123',
  );
  await page.getByRole('button', { name: /sign in/i }).click();

  await expect(page.getByTestId('admin-dashboard')).toBeVisible({ timeout: 15_000 });

  await page.context().storageState({ path: path.join(AUTH_DIR, 'admin.json') });
});

/**
 * Read-only user auth setup.
 */
setup('authenticate as read-only user', async ({ page }) => {
  await page.goto('/login');

  await page.getByLabel('Email').fill(
    process.env.READONLY_EMAIL ?? 'readonly@qa-playground.com',
  );
  await page.getByLabel('Password').fill(
    process.env.READONLY_PASSWORD ?? 'readonlypass123',
  );
  await page.getByRole('button', { name: /sign in/i }).click();

  await expect(page.getByTestId('account-balance')).toBeVisible({ timeout: 15_000 });

  await page.context().storageState({ path: path.join(AUTH_DIR, 'readonly.json') });
});
