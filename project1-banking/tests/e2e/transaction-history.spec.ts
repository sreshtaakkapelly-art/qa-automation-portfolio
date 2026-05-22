import { test, expect } from '../../fixtures/banking.fixtures';

test.describe('Transaction History', () => {

  test.use({ storageState: 'playwright/.auth/user.json' });

  // Seed one transfer before all tests via API so history is populated
  test.beforeAll(async ({ apiUtils, testUser, recipientAccountId }) => {
    await apiUtils.login(
      process.env.USER_EMAIL    ?? 'user@qa-playground.com',
      process.env.USER_PASSWORD ?? 'welcome2qaplayground',
    );
    // Seed 3 transfers for history tests
    for (let i = 0; i < 3; i++) {
      await apiUtils.createTransfer(
        testUser.accountId,
        recipientAccountId,
        10 * (i + 1),
        `Seed transaction ${i + 1}`,
      );
    }
  });

  test.describe('Viewing Transactions', () => {

    test('should display transaction history page', async ({
      transactionHistoryPage,
    }) => {
      await transactionHistoryPage.goto();
      await expect(transactionHistoryPage.pageHeading).toBeVisible();
      await expect(transactionHistoryPage.transactionTable).toBeVisible();
    });

    test('should show at least one transaction row after seeding', async ({
      transactionHistoryPage,
    }) => {
      await transactionHistoryPage.goto();
      const rowCount = await transactionHistoryPage.getRowCount();
      expect(rowCount).toBeGreaterThan(0);
    });

    test('should display correct transaction data in rows', async ({
      transactionHistoryPage,
    }) => {
      await transactionHistoryPage.goto();
      const transactions = await transactionHistoryPage.getAllTransactions();
      expect(transactions.length).toBeGreaterThan(0);

      const first = transactions[0];
      expect(first.id).toBeTruthy();
      expect(first.amount).toBeGreaterThan(0);
      expect(['credit', 'debit']).toContain(first.type);
    });
  });

  test.describe('Transaction After Transfer', () => {

    test('should appear in history after a new UI transfer', async ({
      transferPage, transactionHistoryPage, recipientAccountId,
    }) => {
      // Perform transfer
      await transferPage.goto();
      const result = await transferPage.performTransfer({
        recipientAccount: recipientAccountId,
        amount:           75,
        description:      'History verification transfer',
      });
      expect(result.success).toBe(true);
      const txId = result.transactionId!;

      // Navigate to history and verify
      await transactionHistoryPage.goto();
      await transactionHistoryPage.expectTransactionVisible(txId);
    });

    test('should show correct amount for the transfer in history', async ({
      transferPage, transactionHistoryPage, recipientAccountId,
    }) => {
      const amount = 42;
      await transferPage.goto();
      const result = await transferPage.performTransfer({
        recipientAccount: recipientAccountId,
        amount,
        description:      'Amount verification',
      });
      expect(result.success).toBe(true);

      await transactionHistoryPage.goto();
      await transactionHistoryPage.expectTransactionAmount(result.transactionId!, amount);
    });
  });

  test.describe('Filtering', () => {

    test('should filter by debit type and show only debits', async ({
      transactionHistoryPage,
    }) => {
      await transactionHistoryPage.goto();
      await transactionHistoryPage.filterByType('debit');

      const transactions = await transactionHistoryPage.getAllTransactions();
      for (const tx of transactions) {
        expect(tx.type).toBe('debit');
      }
    });

    test('should filter by date range and return relevant transactions', async ({
      transactionHistoryPage,
    }) => {
      await transactionHistoryPage.goto();
      const today = new Date().toISOString().split('T')[0];
      await transactionHistoryPage.filterByDateRange('2024-01-01', today);

      const rowCount = await transactionHistoryPage.getRowCount();
      expect(rowCount).toBeGreaterThan(0);
    });

    test('should show empty state when filter returns no results', async ({
      transactionHistoryPage,
    }) => {
      await transactionHistoryPage.goto();
      // Use a very old date range likely to have no transactions
      await transactionHistoryPage.filterByDateRange('2000-01-01', '2000-01-02');
      await transactionHistoryPage.expectEmptyState();
    });

    test('should search by keyword', async ({ transactionHistoryPage }) => {
      await transactionHistoryPage.goto();
      await transactionHistoryPage.searchByKeyword('History verification');
      const rowCount = await transactionHistoryPage.getRowCount();
      expect(rowCount).toBeGreaterThan(0);
    });

    test('should clear filter and restore all transactions', async ({
      transactionHistoryPage,
    }) => {
      await transactionHistoryPage.goto();
      const originalCount = await transactionHistoryPage.getRowCount();

      await transactionHistoryPage.filterByType('credit');
      await transactionHistoryPage.clearFilterButton.click();
      await transactionHistoryPage.waitForLoad();

      const clearedCount = await transactionHistoryPage.getRowCount();
      expect(clearedCount).toBe(originalCount);
    });
  });
});
