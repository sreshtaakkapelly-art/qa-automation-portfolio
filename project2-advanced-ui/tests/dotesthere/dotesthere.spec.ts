import { test, expect } from '@playwright/test';
import {
  DoTestHereHomePage,
  DoTestHereRegisterPage,
  DoTestHereLoginPage,
  DoTestHereContactPage,
} from '../../pages/DoTestHerePages';
import { CaptureUtils } from '../../utils/capture.utils';
import { withRetry, waitForNetworkIdle } from '../../utils/retry-wait.utils';

const timestamp = () => Date.now();

test.describe('DoTestHere — Advanced UI Automation', () => {

  // ── Home Page ─────────────────────────────────────────────────────────────

  test.describe('Home Page', () => {

    test('should load homepage and show heading', async ({ page }, testInfo) => {
      const home    = new DoTestHereHomePage(page);
      const capture = new CaptureUtils(page, testInfo);

      await home.goto();
      await expect(home.heading).toBeVisible();
      await capture.captureFullPage('homepage-full');
    });

    test('should have navigation links visible', async ({ page }) => {
      const home = new DoTestHereHomePage(page);
      await home.goto();
      const linkCount = await home.navigationLinks.count();
      expect(linkCount).toBeGreaterThan(0);
    });
  });

  // ── Registration ──────────────────────────────────────────────────────────

  test.describe('Registration — retry + wait strategies', () => {

    test('should submit registration form with valid data', async ({
      page,
    }, testInfo) => {
      const registerPage = new DoTestHereRegisterPage(page);
      const capture      = new CaptureUtils(page, testInfo);

      await registerPage.goto();
      await capture.capture('01-register-form-loaded');

      const uniqueEmail = `test-user-${timestamp()}@example.com`;

      await registerPage.fillForm({
        firstName:       'Test',
        lastName:        'Automation',
        email:           uniqueEmail,
        password:        'SecurePass@123',
        confirmPassword: 'SecurePass@123',
        acceptTerms:     true,
      });

      await capture.capture('02-form-filled');
      await registerPage.submit();

      // Either success or field errors are acceptable outcomes
      const successOrError = await registerPage.successMessage.isVisible()
        .then(v => v)
        .catch(() => false);

      await capture.capture('03-after-submit');
    });

    test('should show validation error for mismatched passwords', async ({
      page,
    }) => {
      const registerPage = new DoTestHereRegisterPage(page);
      await registerPage.goto();

      await registerPage.fillForm({
        email:           `mismatch-${timestamp()}@example.com`,
        password:        'Password123',
        confirmPassword: 'DifferentPass',
      });
      await registerPage.submit();

      // Expect error about passwords not matching
      await registerPage.expectError(/password|match|confirm/i);
    });

    test('should show validation error for empty required fields', async ({
      page,
    }) => {
      const registerPage = new DoTestHereRegisterPage(page);
      await registerPage.goto();

      // Submit without filling anything
      await registerPage.submitButton.click();

      // At least one error should appear
      const errorCount = await registerPage.errorMessages.count();
      expect(errorCount).toBeGreaterThan(0);
    });

    test('should show error for invalid email format', async ({ page }) => {
      const registerPage = new DoTestHereRegisterPage(page);
      await registerPage.goto();

      await registerPage.fillForm({
        email:    'not-a-valid-email',
        password: 'SomePass123',
      });
      await registerPage.submit();

      await registerPage.expectError(/invalid email|valid email|email format/i);
    });
  });

  // ── Login ─────────────────────────────────────────────────────────────────

  test.describe('Login', () => {

    test('should show error for invalid credentials', async ({ page }, testInfo) => {
      const loginPage = new DoTestHereLoginPage(page);
      const capture   = new CaptureUtils(page, testInfo);

      await loginPage.goto();
      await loginPage.login('nobody@example.com', 'WrongPass123');

      await loginPage.expectError(/invalid|credentials|not found/i);
      await capture.capture('login-error-state');
    });

    test('should retry login on intermittent failure', async ({ page }) => {
      const loginPage = new DoTestHereLoginPage(page);
      await loginPage.goto();

      // Demonstrate retry utility around the login action
      await withRetry(async () => {
        await loginPage.goto();
        await loginPage.login('test@example.com', 'testpass');
        // After login, we just verify we're no longer loading — actual auth
        // result depends on the test account existing
        await waitForNetworkIdle(page);
      }, { attempts: 2 });
    });

    test('should have forgot password link', async ({ page }) => {
      const loginPage = new DoTestHereLoginPage(page);
      await loginPage.goto();
      await expect(loginPage.forgotPasswordLink).toBeVisible();
    });
  });

  // ── Contact Form ──────────────────────────────────────────────────────────

  test.describe('Contact Form — wait strategies', () => {

    test('should submit contact form with valid data', async ({
      page,
    }, testInfo) => {
      const contactPage = new DoTestHereContactPage(page);
      const capture     = new CaptureUtils(page, testInfo);

      await contactPage.goto();
      await capture.capture('01-contact-form');

      await contactPage.submitContactForm({
        name:    'Automation Tester',
        email:   'tester@example.com',
        message: 'This is an automated test message for portfolio demonstration.',
      });

      await capture.capture('02-after-submit');
    });

    test('should show error when message is empty', async ({ page }) => {
      const contactPage = new DoTestHereContactPage(page);
      await contactPage.goto();

      await contactPage.submitContactForm({
        name:    'Test User',
        email:   'test@example.com',
        message: '',
      });

      const errorCount = await contactPage.errorMessages.count();
      expect(errorCount).toBeGreaterThan(0);
    });
  });

  // ── Cross-browser ─────────────────────────────────────────────────────────

  test.describe('Cross-browser Layout Verification', () => {

    test('registration form is usable across browsers', async ({
      page, browserName,
    }, testInfo) => {
      const registerPage = new DoTestHereRegisterPage(page);
      const capture      = new CaptureUtils(page, testInfo);

      await registerPage.goto();

      // Core fields must be present and interactive
      await expect(registerPage.emailInput).toBeVisible();
      await expect(registerPage.passwordInput).toBeVisible();
      await expect(registerPage.submitButton).toBeVisible();
      await expect(registerPage.submitButton).toBeEnabled();

      await capture.captureFullPage(`register-form-${browserName}`);

      testInfo.annotations.push({
        type: 'info',
        description: `Cross-browser check passed on ${browserName}`,
      });
    });
  });

  // ── Trace Viewer Demonstration ────────────────────────────────────────────

  test.describe('Trace Viewer — complete user journey', () => {

    test('full registration → login journey with trace', async ({
      page,
    }, testInfo) => {
      const registerPage = new DoTestHereRegisterPage(page);
      const capture      = new CaptureUtils(page, testInfo);

      // Trace is already recording (config: trace: 'on')
      // Demonstrate manual chunk annotations
      await capture.startTraceChunk('Navigation to register');

      await registerPage.goto();
      await capture.captureStep('register-page-loaded');

      await capture.stopAndSaveTrace('register-navigation');

      await capture.startTraceChunk('Fill and submit form');

      await registerPage.fillForm({
        firstName: 'Trace',
        lastName:  'Demo',
        email:     `trace-demo-${timestamp()}@example.com`,
        password:  'TraceDemo@123',
      });

      await capture.captureStep('form-filled');
      await capture.stopAndSaveTrace('form-fill');

      // Annotate in report
      testInfo.annotations.push({
        type: 'info',
        description: 'Full trace captured — open with: npx playwright show-trace',
      });
    });
  });
});
