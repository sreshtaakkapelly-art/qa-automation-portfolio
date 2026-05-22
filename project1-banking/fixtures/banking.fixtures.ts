import { test as base, type Page, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { DashboardPage } from '../pages/DashboardPage';
import { TransferPage } from '../pages/TransferPage';
import { TransactionHistoryPage } from '../pages/TransactionHistoryPage';
import { BankingApiUtils } from '../utils/api.utils';

// ── Type declarations ─────────────────────────────────────────────────────

export type BankingFixtures = {
  // Page objects
  loginPage: LoginPage;
  dashboardPage: DashboardPage;
  transferPage: TransferPage;
  transactionHistoryPage: TransactionHistoryPage;

  // API utility
  apiUtils: BankingApiUtils;

  // Pre-authenticated pages
  authenticatedPage: Page;
  adminPage: Page;
  readOnlyPage: Page;

  // Test data
  testUser: { email: string; password: string; accountId: string };
  adminUser: { email: string; password: string; accountId: string };
  recipientAccountId: string;
};

// ── Extended test with fixtures ───────────────────────────────────────────

export const test = base.extend<BankingFixtures>({

  // ── Page Objects ──────────────────────────────────────────────────────────

  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  dashboardPage: async ({ page }, use) => {
    await use(new DashboardPage(page));
  },

  transferPage: async ({ page }, use) => {
    await use(new TransferPage(page));
  },

  transactionHistoryPage: async ({ page }, use) => {
    await use(new TransactionHistoryPage(page));
  },

  // ── API Utilities ─────────────────────────────────────────────────────────

  apiUtils: async ({ request }, use) => {
    const utils = new BankingApiUtils(
      request,
      process.env.BASE_URL ?? 'https://qa-playground.com',
    );
    await use(utils);
  },

  // ── Test Data ─────────────────────────────────────────────────────────────

  testUser: async ({}, use) => {
    await use({
      email:     process.env.USER_EMAIL     ?? 'user@qa-playground.com',
      password:  process.env.USER_PASSWORD  ?? 'welcome2qaplayground',
      accountId: process.env.USER_ACCOUNT_ID ?? 'acc-001',
    });
  },

  adminUser: async ({}, use) => {
    await use({
      email:     process.env.ADMIN_EMAIL     ?? 'admin@qa-playground.com',
      password:  process.env.ADMIN_PASSWORD  ?? 'adminpassword123',
      accountId: process.env.ADMIN_ACCOUNT_ID ?? 'acc-admin',
    });
  },

  recipientAccountId: async ({}, use) => {
    await use(process.env.RECIPIENT_ACCOUNT_ID ?? 'acc-002');
  },

  // ── Pre-authenticated Pages ───────────────────────────────────────────────

  authenticatedPage: async ({ browser, testUser }, use) => {
    const context = await browser.newContext({
      storageState: 'playwright/.auth/user.json',
    });
    const page = await context.newPage();
    await page.goto('/dashboard');
    await expect(page.getByTestId('account-balance')).toBeVisible({ timeout: 10_000 });
    await use(page);
    await context.close();
  },

  adminPage: async ({ browser }, use) => {
    const context = await browser.newContext({
      storageState: 'playwright/.auth/admin.json',
    });
    const page = await context.newPage();
    await page.goto('/admin/dashboard');
    await use(page);
    await context.close();
  },

  readOnlyPage: async ({ browser }, use) => {
    const context = await browser.newContext({
      storageState: 'playwright/.auth/readonly.json',
    });
    const page = await context.newPage();
    await page.goto('/dashboard');
    await use(page);
    await context.close();
  },
});

export { expect } from '@playwright/test';
