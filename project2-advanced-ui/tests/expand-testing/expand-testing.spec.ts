import { test, expect } from '@playwright/test';
import {
  ExpandTestingLoginPage,
  DynamicControlsPage,
  FileUploadPage,
  AlertsPage,
  InfiniteScrollPage,
} from '../../pages/ExpandTestingPages';
import { CaptureUtils } from '../../utils/capture.utils';
import { withRetry, waitForVisible } from '../../utils/retry-wait.utils';
import * as path from 'path';
import * as fs from 'fs';

// ── Configuration ─────────────────────────────────────────────────────────

test.describe('ExpandTesting — Advanced UI Automation', () => {

  // ── Login ───────────────────────────────────────────────────────────────

  test.describe('Login — wait strategies & retry logic', () => {

    test('should login with valid credentials', async ({ page }, testInfo) => {
      const loginPage = new ExpandTestingLoginPage(page);
      const capture   = new CaptureUtils(page, testInfo);

      await loginPage.goto();
      await capture.capture('01-login-page-loaded');

      await loginPage.login('practice', 'SuperSecretPassword!');

      await loginPage.expectFlash(/logged into/i);
      await loginPage.expectLoggedIn();
      await capture.capture('02-logged-in');
    });

    test('should show error with invalid credentials', async ({ page }, testInfo) => {
      const loginPage = new ExpandTestingLoginPage(page);
      const capture   = new CaptureUtils(page, testInfo);

      await loginPage.goto();
      await loginPage.login('wronguser', 'wrongpass');

      await loginPage.expectFlash(/invalid username/i);
      await capture.capture('03-login-error');
    });

    test('should retry login on flaky network — retry utility demonstration', async ({
      page,
    }) => {
      const loginPage = new ExpandTestingLoginPage(page);
      await loginPage.goto();

      // Demonstrate withRetry wrapping a login attempt
      await withRetry(
        async () => {
          await loginPage.login('practice', 'SuperSecretPassword!');
          await loginPage.expectLoggedIn();
        },
        { attempts: 3, delayMs: 1_000 },
      );
    });

    test('should logout successfully', async ({ page }) => {
      const loginPage = new ExpandTestingLoginPage(page);
      await loginPage.goto();
      await loginPage.login('practice', 'SuperSecretPassword!');
      await loginPage.expectLoggedIn();

      await loginPage.logoutButton.click();
      await loginPage.expectFlash(/logged out/i);
    });
  });

  // ── Dynamic Controls ─────────────────────────────────────────────────────

  test.describe('Dynamic Controls — wait strategies', () => {

    test('should enable input field after clicking Enable', async ({
      page,
    }, testInfo) => {
      const dynamicPage = new DynamicControlsPage(page);
      const capture     = new CaptureUtils(page, testInfo);

      await dynamicPage.goto();
      await capture.capture('01-dynamic-controls-loaded');

      await expect(dynamicPage.textInput).toBeDisabled();
      await dynamicPage.enableInput();
      await expect(dynamicPage.textInput).toBeEnabled();

      await capture.capture('02-input-enabled');
    });

    test('should add and remove checkbox dynamically', async ({ page }, testInfo) => {
      const dynamicPage = new DynamicControlsPage(page);
      const capture     = new CaptureUtils(page, testInfo);

      await dynamicPage.goto();

      // Remove
      await dynamicPage.removeCheckbox();
      await expect(dynamicPage.checkbox).not.toBeAttached();
      await capture.capture('01-checkbox-removed');

      // Re-add
      await dynamicPage.addCheckbox();
      await waitForVisible(dynamicPage.checkbox);
      await capture.capture('02-checkbox-added');
    });

    test('should show message after enabling input', async ({ page }) => {
      const dynamicPage = new DynamicControlsPage(page);
      await dynamicPage.goto();
      await dynamicPage.enableInput();
      await expect(dynamicPage.message).toContainText(/enabled/i);
    });
  });

  // ── File Upload ───────────────────────────────────────────────────────────

  test.describe('File Upload', () => {

    test('should upload a text file successfully', async ({ page }, testInfo) => {
      const uploadPage = new FileUploadPage(page);
      const capture    = new CaptureUtils(page, testInfo);

      // Create a temp file to upload
      const tmpDir  = path.join('test-results', 'temp');
      fs.mkdirSync(tmpDir, { recursive: true });
      const tmpFile = path.join(tmpDir, 'test-upload.txt');
      fs.writeFileSync(tmpFile, 'This is a test file for upload automation');

      await uploadPage.goto();
      await uploadPage.uploadFile(tmpFile);

      await expect(uploadPage.uploadedFilename).toContainText('test-upload.txt');
      await capture.capture('file-upload-success');

      // Cleanup
      fs.unlinkSync(tmpFile);
    });
  });

  // ── JavaScript Alerts ─────────────────────────────────────────────────────

  test.describe('JavaScript Alerts', () => {

    test('should accept a JS alert', async ({ page }, testInfo) => {
      const alertsPage = new AlertsPage(page);
      const capture    = new CaptureUtils(page, testInfo);

      await alertsPage.goto();
      const message = await alertsPage.acceptAlert();
      expect(message).toContain('I am a JS Alert');

      await expect(alertsPage.alertResult).toContainText(/accepted/i);
      await capture.capture('alert-accepted');
    });

    test('should dismiss a JS confirm dialog', async ({ page }) => {
      const alertsPage = new AlertsPage(page);
      await alertsPage.goto();
      await alertsPage.dismissConfirm();
    });

    test('should accept a JS prompt with custom text', async ({ page }) => {
      const alertsPage = new AlertsPage(page);
      await alertsPage.goto();
      await alertsPage.acceptPrompt('Automation test input');
    });
  });

  // ── Infinite Scroll ───────────────────────────────────────────────────────

  test.describe('Infinite Scroll', () => {

    test('should load more content on scroll', async ({ page }, testInfo) => {
      const scrollPage = new InfiniteScrollPage(page);
      const capture    = new CaptureUtils(page, testInfo);

      await scrollPage.goto();
      const initialCount = await scrollPage.paragraphs.count();

      await scrollPage.scrollUntilCount(initialCount + 3);
      const newCount = await scrollPage.paragraphs.count();

      expect(newCount).toBeGreaterThan(initialCount);
      await capture.captureFullPage('infinite-scroll-loaded-more');
    });
  });

  // ── Cross-browser Visual Checks ───────────────────────────────────────────

  test.describe('Cross-browser Visual Verification', () => {

    test('login page renders consistently', async ({ page, browserName }, testInfo) => {
      const loginPage = new ExpandTestingLoginPage(page);
      const capture   = new CaptureUtils(page, testInfo);

      await loginPage.goto();
      await capture.captureFullPage(`login-page-${browserName}`);

      // Key elements must be present regardless of browser
      await expect(loginPage.usernameInput).toBeVisible();
      await expect(loginPage.passwordInput).toBeVisible();
      await expect(loginPage.loginButton).toBeVisible();

      testInfo.annotations.push({
        type: 'info',
        description: `Verified on ${browserName}`,
      });
    });
  });
});
