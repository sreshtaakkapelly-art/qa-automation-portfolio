import { test, expect } from '../../fixtures/banking.fixtures';

test.describe('Transfer Money', () => {

  test.use({ storageState: 'playwright/.auth/user.json' });

  test.describe('Successful Transfers', () => {

    test('should transfer money and receive a transaction ID', async ({
      transferPage, recipientAccountId,
    }) => {
      await transferPage.goto();

      const result = await transferPage.performTransfer({
        recipientAccount: recipientAccountId,
        amount:           100,
        description:      'Portfolio test transfer',
      });

      expect(result.success).toBe(true);
      expect(result.transactionId).toBeTruthy();
    });

    test('should show success message after valid transfer', async ({
      transferPage, recipientAccountId,
    }) => {
      await transferPage.goto();

      await transferPage.fillTransferForm({
        recipientAccount: recipientAccountId,
        amount:           50,
        description:      'Test payment',
      });
      await transferPage.submitTransfer();

      await transferPage.expectSuccessMessage();
    });

    test('should reflect balance decrease after transfer', async ({
      dashboardPage, transferPage, recipientAccountId,
    }) => {
      await dashboardPage.goto();
      const balanceBefore = await dashboardPage.getBalance();

      await transferPage.goto();
      await transferPage.performTransfer({
        recipientAccount: recipientAccountId,
        amount:           200,
      });

      await dashboardPage.goto();
      const balanceAfter = await dashboardPage.getBalance();

      expect(balanceAfter).toBeLessThan(balanceBefore);
    });

    test('should transfer minimum allowed amount', async ({
      transferPage, recipientAccountId,
    }) => {
      await transferPage.goto();

      const result = await transferPage.performTransfer({
        recipientAccount: recipientAccountId,
        amount:           1,
        description:      'Minimum transfer test',
      });

      expect(result.success).toBe(true);
    });
  });

  test.describe('Failed Transfers', () => {

    test('should fail transfer when amount exceeds balance', async ({
      transferPage, recipientAccountId,
    }) => {
      await transferPage.goto();

      await transferPage.fillTransferForm({
        recipientAccount: recipientAccountId,
        amount:           9_999_999,
      });
      await transferPage.submitTransfer();

      await transferPage.expectInsufficientFundsError();
    });

    test('should fail transfer with invalid recipient account', async ({
      transferPage,
    }) => {
      await transferPage.goto();

      await transferPage.fillTransferForm({
        recipientAccount: 'INVALID-ACCOUNT-999',
        amount:           100,
      });
      await transferPage.submitTransfer();

      await transferPage.expectInvalidAccountError();
    });

    test('should fail transfer with zero amount', async ({
      transferPage, recipientAccountId,
    }) => {
      await transferPage.goto();

      await transferPage.fillTransferForm({
        recipientAccount: recipientAccountId,
        amount:           0,
      });

      // Submit button should be disabled for 0 amount
      await expect(transferPage.submitButton).toBeDisabled();
    });

    test('should fail transfer with negative amount', async ({
      transferPage, recipientAccountId,
    }) => {
      await transferPage.goto();

      await transferPage.amountInput.fill('-100');
      await transferPage.recipientAccountInput.fill(recipientAccountId);
      await transferPage.submitTransfer();

      // Expect either validation error or disabled submit
      const errorOrDisabled = (await transferPage.errorMessage.isVisible()) ||
                              (await transferPage.submitButton.isDisabled());
      expect(errorOrDisabled).toBe(true);
    });

    test('should fail transfer to own account', async ({
      transferPage, testUser,
    }) => {
      await transferPage.goto();

      await transferPage.fillTransferForm({
        recipientAccount: testUser.accountId,
        amount:           100,
      });
      await transferPage.submitTransfer();

      await expect(
        transferPage.page.getByText(/cannot transfer to own account/i)
      ).toBeVisible();
    });
  });

  test.describe('Transfer Form Validation', () => {

    test('should require recipient account field', async ({ transferPage }) => {
      await transferPage.goto();
      await transferPage.amountInput.fill('100');
      await transferPage.submitButton.click();

      await expect(
        transferPage.page.getByText(/recipient.*required|required/i)
      ).toBeVisible();
    });

    test('should require amount field', async ({
      transferPage, recipientAccountId,
    }) => {
      await transferPage.goto();
      await transferPage.recipientAccountInput.fill(recipientAccountId);
      await transferPage.submitButton.click();

      await expect(
        transferPage.page.getByText(/amount.*required|required/i)
      ).toBeVisible();
    });

    test('should cancel transfer and return to dashboard', async ({
      transferPage,
    }) => {
      await transferPage.goto();
      await transferPage.cancelButton.click();
      await expect(transferPage.page).toHaveURL(/dashboard/);
    });
  });
});
