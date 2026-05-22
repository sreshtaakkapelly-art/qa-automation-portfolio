import { test, expect } from '../../fixtures/banking.fixtures';

test.describe('Login — Authentication Scenarios', () => {

  test.describe('Successful Login', () => {

    test('should login with valid credentials and reach dashboard', async ({
      loginPage, testUser,
    }) => {
      await loginPage.goto();
      await loginPage.login(testUser.email, testUser.password);

      await expect(loginPage.page).toHaveURL(/dashboard/);
    });

    test('should display welcome message with user name after login', async ({
      loginPage, dashboardPage, testUser,
    }) => {
      await loginPage.loginAndVerify(testUser.email, testUser.password);
      await expect(dashboardPage.welcomeMessage).toBeVisible();
    });

    test('should persist session after page reload', async ({
      loginPage, testUser,
    }) => {
      await loginPage.loginAndVerify(testUser.email, testUser.password);
      await loginPage.page.reload();
      await expect(loginPage.page).toHaveURL(/dashboard/);
    });

    test('should login with admin credentials and see admin dashboard', async ({
      loginPage, adminUser,
    }) => {
      await loginPage.loginAndVerify(adminUser.email, adminUser.password);
      await expect(loginPage.page).toHaveURL(/dashboard/);
    });
  });

  test.describe('Failed Login', () => {

    test('should show error with wrong password', async ({ loginPage, testUser }) => {
      await loginPage.goto();
      await loginPage.login(testUser.email, 'wrongpassword');
      await loginPage.expectErrorMessage(/invalid credentials|wrong password/i);
    });

    test('should show error with unregistered email', async ({ loginPage }) => {
      await loginPage.goto();
      await loginPage.login('nonexistent@example.com', 'anypassword');
      await loginPage.expectErrorMessage(/user not found|invalid credentials/i);
    });

    test('should show error when email field is empty', async ({ loginPage }) => {
      await loginPage.goto();
      await loginPage.fillPassword('somepassword');
      await loginPage.clickLogin();
      await loginPage.expectErrorMessage(/email.*required|required/i);
    });

    test('should show error when password field is empty', async ({ loginPage, testUser }) => {
      await loginPage.goto();
      await loginPage.fillEmail(testUser.email);
      await loginPage.clickLogin();
      await loginPage.expectErrorMessage(/password.*required|required/i);
    });

    test('should reject malformed email format', async ({ loginPage }) => {
      await loginPage.goto();
      await loginPage.login('not-an-email', 'password123');
      await loginPage.expectErrorMessage(/invalid email|valid email/i);
    });

    test('should remain on login page after failed login', async ({ loginPage, testUser }) => {
      await loginPage.goto();
      await loginPage.login(testUser.email, 'badpassword');
      await expect(loginPage.page).toHaveURL(/login/);
    });
  });

  test.describe('Logout', () => {

    test('should logout successfully and redirect to login', async ({
      loginPage, dashboardPage, testUser,
    }) => {
      await loginPage.loginAndVerify(testUser.email, testUser.password);
      await dashboardPage.logout();
      await expect(loginPage.page).toHaveURL(/login/);
    });

    test('should not allow accessing dashboard after logout', async ({
      loginPage, dashboardPage, testUser,
    }) => {
      await loginPage.loginAndVerify(testUser.email, testUser.password);
      await dashboardPage.logout();
      await loginPage.page.goto('/dashboard');
      // Should redirect back to login
      await expect(loginPage.page).toHaveURL(/login/);
    });
  });

  test.describe('Security', () => {

    test('should mask password input', async ({ loginPage }) => {
      await loginPage.goto();
      await expect(loginPage.passwordInput).toHaveAttribute('type', 'password');
    });

    test('should not autofill credentials on fresh login page', async ({ page }) => {
      await page.goto('/login');
      const emailValue = await page.getByLabel('Email').inputValue();
      expect(emailValue).toBe('');
    });
  });
});
