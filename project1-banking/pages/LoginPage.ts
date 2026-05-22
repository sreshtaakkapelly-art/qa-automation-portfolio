import { type Page, type Locator, expect } from '@playwright/test';

/**
 * LoginPage — Page Object Model
 * Covers the QA Playground Bank login screen.
 */
export class LoginPage {
  readonly page: Page;

  // ── Locators ──────────────────────────────────────────────────────────────
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly errorMessage: Locator;
  readonly rememberMeCheckbox: Locator;
  readonly forgotPasswordLink: Locator;
  readonly pageHeading: Locator;

  constructor(page: Page) {
    this.page = page;
    this.emailInput       = page.getByLabel('Email');
    this.passwordInput    = page.getByLabel('Password');
    this.loginButton      = page.getByRole('button', { name: /sign in/i });
    this.errorMessage     = page.getByTestId('login-error');
    this.rememberMeCheckbox = page.getByLabel('Remember me');
    this.forgotPasswordLink = page.getByRole('link', { name: /forgot password/i });
    this.pageHeading      = page.getByRole('heading', { name: /sign in/i });
  }

  // ── Navigation ────────────────────────────────────────────────────────────
  async goto() {
    await this.page.goto('/login');
    await expect(this.pageHeading).toBeVisible();
  }

  // ── Actions ───────────────────────────────────────────────────────────────
  async fillEmail(email: string) {
    await this.emailInput.fill(email);
  }

  async fillPassword(password: string) {
    await this.passwordInput.fill(password);
  }

  async clickLogin() {
    await this.loginButton.click();
  }

  /**
   * Full login flow — fills credentials and clicks Sign In.
   * @param email    user email
   * @param password user password
   */
  async login(email: string, password: string) {
    await this.goto();
    await this.fillEmail(email);
    await this.fillPassword(password);
    await this.clickLogin();
  }

  /**
   * Login and assert successful redirect to dashboard.
   */
  async loginAndVerify(email: string, password: string) {
    await this.login(email, password);
    await expect(this.page).toHaveURL(/dashboard/);
  }

  // ── Assertions ────────────────────────────────────────────────────────────
  async expectErrorMessage(message: string | RegExp) {
    await expect(this.errorMessage).toBeVisible();
    await expect(this.errorMessage).toContainText(message);
  }

  async expectLoginPage() {
    await expect(this.pageHeading).toBeVisible();
    await expect(this.emailInput).toBeVisible();
    await expect(this.passwordInput).toBeVisible();
  }

  async expectLoginButtonDisabled() {
    await expect(this.loginButton).toBeDisabled();
  }
}
