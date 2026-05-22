import { type Page, type Locator, expect } from '@playwright/test';

export class DashboardPage {
  readonly page: Page;

  readonly welcomeMessage: Locator;
  readonly accountBalance: Locator;
  readonly transferButton: Locator;
  readonly transactionHistoryLink: Locator;
  readonly logoutButton: Locator;
  readonly userMenuButton: Locator;
  readonly navBar: Locator;
  readonly accountNumber: Locator;
  readonly notificationBell: Locator;

  constructor(page: Page) {
    this.page = page;
    this.welcomeMessage        = page.getByTestId('welcome-message');
    this.accountBalance        = page.getByTestId('account-balance');
    this.transferButton        = page.getByRole('button', { name: /transfer/i });
    this.transactionHistoryLink = page.getByRole('link', { name: /transaction history/i });
    this.logoutButton          = page.getByRole('button', { name: /logout/i });
    this.userMenuButton        = page.getByTestId('user-menu');
    this.navBar                = page.getByRole('navigation');
    this.accountNumber         = page.getByTestId('account-number');
    this.notificationBell      = page.getByTestId('notifications');
  }

  async goto() {
    await this.page.goto('/dashboard');
    await this.expectDashboardLoaded();
  }

  async getBalance(): Promise<number> {
    const text = await this.accountBalance.textContent();
    const numericStr = text?.replace(/[^0-9.]/g, '') ?? '0';
    return parseFloat(numericStr);
  }

  async navigateToTransfer() {
    await this.transferButton.click();
    await expect(this.page).toHaveURL(/transfer/);
  }

  async navigateToHistory() {
    await this.transactionHistoryLink.click();
    await expect(this.page).toHaveURL(/transactions/);
  }

  async logout() {
    await this.userMenuButton.click();
    await this.logoutButton.click();
    await expect(this.page).toHaveURL(/login/);
  }

  async expectDashboardLoaded() {
    await expect(this.accountBalance).toBeVisible({ timeout: 10_000 });
    await expect(this.navBar).toBeVisible();
  }

  async expectBalanceToBe(amount: number, tolerance = 0.01) {
    const balance = await this.getBalance();
    expect(Math.abs(balance - amount)).toBeLessThanOrEqual(tolerance);
  }

  async expectWelcomeMessageContains(name: string) {
    await expect(this.welcomeMessage).toContainText(name);
  }
}
