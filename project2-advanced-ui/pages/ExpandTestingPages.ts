import { type Page, type Locator, expect } from '@playwright/test';
import { LocatorStrategy } from '../../utils/locator-strategy';
import { robustClick, robustFill, waitForVisible, waitForHidden } from '../../utils/retry-wait.utils';

// ─────────────────────────────────────────────────────────────────────────────
// ExpandTesting — https://practice.expandtesting.com
// ─────────────────────────────────────────────────────────────────────────────

export class ExpandTestingHomePage {
  readonly loc: LocatorStrategy;
  readonly heading: Locator;
  readonly practiceLinks: Locator;

  constructor(readonly page: Page) {
    this.loc          = new LocatorStrategy(page);
    this.heading      = this.loc.heading(/playwright practice/i);
    this.practiceLinks = page.getByRole('link');
  }

  async goto() {
    await this.page.goto('https://practice.expandtesting.com');
    await waitForVisible(this.heading);
  }
}

// ── Login Page ────────────────────────────────────────────────────────────

export class ExpandTestingLoginPage {
  readonly loc: LocatorStrategy;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly flashMessage: Locator;
  readonly logoutButton: Locator;
  readonly pageHeading: Locator;

  constructor(readonly page: Page) {
    this.loc           = new LocatorStrategy(page);
    this.usernameInput = page.getByLabel(/username/i);
    this.passwordInput = page.getByLabel(/password/i);
    this.loginButton   = page.getByRole('button', { name: /login/i });
    this.flashMessage  = page.locator('#flash');
    this.logoutButton  = page.getByRole('link', { name: /logout/i });
    this.pageHeading   = page.getByRole('heading', { name: /test login page/i });
  }

  async goto() {
    await this.page.goto('https://practice.expandtesting.com/login');
    await waitForVisible(this.pageHeading);
  }

  async login(username: string, password: string) {
    await robustFill(this.usernameInput, username);
    await robustFill(this.passwordInput, password);
    await robustClick(this.loginButton);
  }

  async expectFlash(text: string | RegExp) {
    await waitForVisible(this.flashMessage);
    await expect(this.flashMessage).toContainText(text);
  }

  async expectLoggedIn() {
    await expect(this.page).toHaveURL(/secure/);
    await waitForVisible(this.logoutButton);
  }
}

// ── Dynamic Controls Page ─────────────────────────────────────────────────

export class DynamicControlsPage {
  readonly loc: LocatorStrategy;
  readonly enableButton: Locator;
  readonly disableButton: Locator;
  readonly addButton: Locator;
  readonly removeButton: Locator;
  readonly checkbox: Locator;
  readonly textInput: Locator;
  readonly loadingBar: Locator;
  readonly message: Locator;

  constructor(readonly page: Page) {
    this.loc           = new LocatorStrategy(page);
    this.enableButton  = page.getByRole('button', { name: /enable/i });
    this.disableButton = page.getByRole('button', { name: /disable/i });
    this.addButton     = page.getByRole('button', { name: /add/i });
    this.removeButton  = page.getByRole('button', { name: /remove/i });
    this.checkbox      = page.locator('#checkbox');
    this.textInput     = page.locator('input[type="text"]');
    this.loadingBar    = page.locator('#loading');
    this.message       = page.locator('#message');
  }

  async goto() {
    await this.page.goto('https://practice.expandtesting.com/dynamic-controls');
  }

  async enableInput() {
    await robustClick(this.enableButton);
    await waitForHidden(this.loadingBar, 10_000);
    await expect(this.textInput).toBeEnabled({ timeout: 10_000 });
  }

  async addCheckbox() {
    await robustClick(this.addButton);
    await waitForHidden(this.loadingBar, 10_000);
    await waitForVisible(this.checkbox);
  }

  async removeCheckbox() {
    await robustClick(this.removeButton);
    await waitForHidden(this.loadingBar, 10_000);
    await expect(this.checkbox).not.toBeAttached({ timeout: 8_000 });
  }
}

// ── File Upload Page ──────────────────────────────────────────────────────

export class FileUploadPage {
  readonly loc: LocatorStrategy;
  readonly fileInput: Locator;
  readonly uploadButton: Locator;
  readonly uploadedFilename: Locator;
  readonly dropZone: Locator;

  constructor(readonly page: Page) {
    this.loc             = new LocatorStrategy(page);
    this.fileInput       = page.locator('#file-upload');
    this.uploadButton    = page.locator('#file-submit');
    this.uploadedFilename = page.locator('#uploaded-files');
    this.dropZone        = page.locator('#drag-drop-upload');
  }

  async goto() {
    await this.page.goto('https://practice.expandtesting.com/upload');
  }

  async uploadFile(filePath: string) {
    await this.fileInput.setInputFiles(filePath);
    await robustClick(this.uploadButton);
    await waitForVisible(this.uploadedFilename);
  }
}

// ── Alerts Page ───────────────────────────────────────────────────────────

export class AlertsPage {
  readonly loc: LocatorStrategy;
  readonly jsAlertButton: Locator;
  readonly jsConfirmButton: Locator;
  readonly jsPromptButton: Locator;
  readonly alertResult: Locator;

  constructor(readonly page: Page) {
    this.loc             = new LocatorStrategy(page);
    this.jsAlertButton   = page.getByRole('button', { name: /click for js alert/i });
    this.jsConfirmButton = page.getByRole('button', { name: /click for js confirm/i });
    this.jsPromptButton  = page.getByRole('button', { name: /click for js prompt/i });
    this.alertResult     = page.locator('#result');
  }

  async goto() {
    await this.page.goto('https://practice.expandtesting.com/javascript-alerts');
  }

  async acceptAlert(): Promise<string> {
    let dialogMessage = '';
    this.page.once('dialog', async dialog => {
      dialogMessage = dialog.message();
      await dialog.accept();
    });
    await robustClick(this.jsAlertButton);
    return dialogMessage;
  }

  async dismissConfirm(): Promise<void> {
    this.page.once('dialog', dialog => dialog.dismiss());
    await robustClick(this.jsConfirmButton);
    await expect(this.alertResult).toContainText(/cancel/i);
  }

  async acceptPrompt(inputText: string): Promise<void> {
    this.page.once('dialog', dialog => dialog.accept(inputText));
    await robustClick(this.jsPromptButton);
    await expect(this.alertResult).toContainText(inputText);
  }
}

// ── Infinite Scroll Page ──────────────────────────────────────────────────

export class InfiniteScrollPage {
  readonly loc: LocatorStrategy;
  readonly paragraphs: Locator;

  constructor(readonly page: Page) {
    this.loc       = new LocatorStrategy(page);
    this.paragraphs = page.locator('.jscroll-added, p');
  }

  async goto() {
    await this.page.goto('https://practice.expandtesting.com/infinite-scroll');
  }

  async scrollToBottom() {
    await this.page.evaluate(() =>
      window.scrollTo(0, document.body.scrollHeight),
    );
  }

  async scrollUntilCount(minCount: number, maxScrolls = 5) {
    for (let i = 0; i < maxScrolls; i++) {
      const count = await this.paragraphs.count();
      if (count >= minCount) return;
      await this.scrollToBottom();
      await this.page.waitForTimeout(800);
    }
  }
}
