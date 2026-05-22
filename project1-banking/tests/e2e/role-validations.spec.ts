import { test, expect } from '../../fixtures/banking.fixtures';

test.describe('Role-Based Validations', () => {

  test.describe('Standard User Permissions', () => {

    test.use({ storageState: 'playwright/.auth/user.json' });

    test('standard user can view own account balance', async ({ dashboardPage }) => {
      await dashboardPage.goto();
      await expect(dashboardPage.accountBalance).toBeVisible();
    });

    test('standard user can initiate transfers', async ({ transferPage }) => {
      await transferPage.goto();
      await expect(transferPage.submitButton).toBeVisible();
      await expect(transferPage.submitButton).not.toBeDisabled();
    });

    test('standard user can view transaction history', async ({
      transactionHistoryPage,
    }) => {
      await transactionHistoryPage.goto();
      await expect(transactionHistoryPage.transactionTable).toBeVisible();
    });

    test('standard user cannot access admin panel', async ({ page }) => {
      const response = await page.goto('/admin/dashboard');
      // Either redirected to login or receives 403
      const isRedirected = page.url().includes('login') || page.url().includes('forbidden');
      const isForbidden = response?.status() === 403 || response?.status() === 401;
      expect(isRedirected || isForbidden).toBe(true);
    });
  });

  test.describe('Admin User Permissions', () => {

    test.use({ storageState: 'playwright/.auth/admin.json' });

    test('admin can access admin dashboard', async ({ page }) => {
      await page.goto('/admin/dashboard');
      await expect(page).toHaveURL(/admin/);
      await expect(page.getByTestId('admin-dashboard')).toBeVisible();
    });

    test('admin can view all user accounts', async ({ page }) => {
      await page.goto('/admin/users');
      await expect(page.getByRole('table')).toBeVisible();
    });

    test('admin can see full transaction audit log', async ({ page }) => {
      await page.goto('/admin/transactions');
      await expect(page.getByTestId('audit-log')).toBeVisible();
    });
  });

  test.describe('Read-Only User Permissions', () => {

    test.use({ storageState: 'playwright/.auth/readonly.json' });

    test('read-only user can view balance', async ({ dashboardPage }) => {
      await dashboardPage.goto();
      await expect(dashboardPage.accountBalance).toBeVisible();
    });

    test('read-only user cannot see transfer button', async ({ dashboardPage }) => {
      await dashboardPage.goto();
      await expect(dashboardPage.transferButton).not.toBeVisible();
    });

    test('read-only user cannot access transfer page directly', async ({ page }) => {
      await page.goto('/transfer');
      const isBlocked =
        page.url().includes('login')     ||
        page.url().includes('forbidden') ||
        page.url().includes('dashboard');
      expect(isBlocked).toBe(true);
    });

    test('read-only user can view transaction history', async ({
      transactionHistoryPage,
    }) => {
      await transactionHistoryPage.goto();
      await expect(transactionHistoryPage.transactionTable).toBeVisible();
    });

    test('read-only user cannot see export CSV button', async ({
      transactionHistoryPage,
    }) => {
      await transactionHistoryPage.goto();
      await expect(transactionHistoryPage.exportCsvButton).not.toBeVisible();
    });
  });

  test.describe('Unauthenticated Access', () => {

    test('unauthenticated user is redirected from dashboard', async ({ page }) => {
      // Start fresh with no cookies
      await page.context().clearCookies();
      await page.goto('/dashboard');
      await expect(page).toHaveURL(/login/);
    });

    test('unauthenticated user is redirected from transfer page', async ({ page }) => {
      await page.context().clearCookies();
      await page.goto('/transfer');
      await expect(page).toHaveURL(/login/);
    });

    test('unauthenticated user is redirected from transaction history', async ({ page }) => {
      await page.context().clearCookies();
      await page.goto('/transactions');
      await expect(page).toHaveURL(/login/);
    });
  });
});
