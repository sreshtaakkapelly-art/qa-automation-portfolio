import { type Page, type Locator, expect } from '@playwright/test';
import { LocatorStrategy } from '../../utils/locator-strategy';
import { robustClick, robustFill, waitForVisible, waitForNetworkIdle } from '../../utils/retry-wait.utils';

// ─────────────────────────────────────────────────────────────────────────────
// DoTestHere — https://dotesthere.com
// ─────────────────────────────────────────────────────────────────────────────

export class DoTestHereHomePage {
  readonly loc: LocatorStrategy;
  readonly heading: Locator;
  readonly navigationLinks: Locator;

  constructor(readonly page: Page) {
    this.loc             = new LocatorStrategy(page);
    this.heading         = page.getByRole('heading').first();
    this.navigationLinks = page.getByRole('navigation').getByRole('link');
  }

  async goto() {
    await this.page.goto('https://dotesthere.com');
    await waitForVisible(this.heading, 15_000);
  }
}

// ── Registration / Sign-Up ────────────────────────────────────────────────

export class DoTestHereRegisterPage {
  readonly loc: LocatorStrategy;
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly confirmPasswordInput: Locator;
  readonly submitButton: Locator;
  readonly errorMessages: Locator;
  readonly successMessage: Locator;
  readonly termsCheckbox: Locator;

  constructor(readonly page: Page) {
    this.loc                  = new LocatorStrategy(page);
    this.firstNameInput       = page.getByLabel(/first name/i);
    this.lastNameInput        = page.getByLabel(/last name/i);
    this.emailInput           = page.getByLabel(/email/i);
    this.passwordInput        = page.getByLabel(/^password$/i);
    this.confirmPasswordInput = page.getByLabel(/confirm password/i);
    this.submitButton         = page.getByRole('button', { name: /register|sign up|submit/i });
    this.errorMessages        = page.locator('.error, [data-testid*="error"], .alert-danger');
    this.successMessage       = page.locator('.success, [data-testid*="success"], .alert-success');
    this.termsCheckbox        = page.getByLabel(/terms/i);
  }

  async goto() {
    await this.page.goto('https://dotesthere.com/register');
  }

  async fillForm(data: {
    firstName?:       string;
    lastName?:        string;
    email?:           string;
    password?:        string;
    confirmPassword?: string;
    acceptTerms?:     boolean;
  }) {
    if (data.firstName)       await robustFill(this.firstNameInput, data.firstName);
    if (data.lastName)        await robustFill(this.lastNameInput,  data.lastName);
    if (data.email)           await robustFill(this.emailInput,     data.email);
    if (data.password)        await robustFill(this.passwordInput,  data.password);
    if (data.confirmPassword) await robustFill(this.confirmPasswordInput, data.confirmPassword);
    if (data.acceptTerms) {
      const checked = await this.termsCheckbox.isChecked().catch(() => false);
      if (!checked) await this.termsCheckbox.check();
    }
  }

  async submit() {
    await robustClick(this.submitButton);
  }

  async expectError(text: string | RegExp) {
    await waitForVisible(this.errorMessages);
    await expect(this.errorMessages.first()).toContainText(text);
  }

  async expectSuccess() {
    await waitForVisible(this.successMessage, 10_000);
  }
}

// ── Login ─────────────────────────────────────────────────────────────────

export class DoTestHereLoginPage {
  readonly loc: LocatorStrategy;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly errorMessage: Locator;
  readonly forgotPasswordLink: Locator;

  constructor(readonly page: Page) {
    this.loc               = new LocatorStrategy(page);
    this.emailInput        = page.getByLabel(/email/i);
    this.passwordInput     = page.getByLabel(/password/i);
    this.loginButton       = page.getByRole('button', { name: /login|sign in/i });
    this.errorMessage      = page.locator('.error, .alert-danger, [data-testid="error"]');
    this.forgotPasswordLink = page.getByRole('link', { name: /forgot/i });
  }

  async goto() {
    await this.page.goto('https://dotesthere.com/login');
  }

  async login(email: string, password: string) {
    await robustFill(this.emailInput, email);
    await robustFill(this.passwordInput, password);
    await robustClick(this.loginButton);
    await waitForNetworkIdle(this.page);
  }

  async expectError(message: string | RegExp) {
    await waitForVisible(this.errorMessage);
    await expect(this.errorMessage).toContainText(message);
  }
}

// ── Contact Form ──────────────────────────────────────────────────────────

export class DoTestHereContactPage {
  readonly loc: LocatorStrategy;
  readonly nameInput: Locator;
  readonly emailInput: Locator;
  readonly messageInput: Locator;
  readonly submitButton: Locator;
  readonly successMessage: Locator;
  readonly errorMessages: Locator;

  constructor(readonly page: Page) {
    this.loc            = new LocatorStrategy(page);
    this.nameInput      = page.getByLabel(/name/i);
    this.emailInput     = page.getByLabel(/email/i);
    this.messageInput   = page.getByLabel(/message/i);
    this.submitButton   = page.getByRole('button', { name: /send|submit/i });
    this.successMessage = page.locator('.success, .alert-success, [data-testid*="success"]');
    this.errorMessages  = page.locator('.error, .alert-danger, [data-testid*="error"]');
  }

  async goto() {
    await this.page.goto('https://dotesthere.com/contact');
  }

  async submitContactForm(data: { name: string; email: string; message: string }) {
    await robustFill(this.nameInput,    data.name);
    await robustFill(this.emailInput,   data.email);
    await robustFill(this.messageInput, data.message);
    await robustClick(this.submitButton);
  }

  async expectSuccess() {
    await waitForVisible(this.successMessage, 10_000);
  }

  async expectValidationError(field: string | RegExp) {
    await waitForVisible(this.errorMessages);
    await expect(this.errorMessages.first()).toContainText(field);
  }
}
