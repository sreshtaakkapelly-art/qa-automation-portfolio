import { type Page, type Locator, expect } from '@playwright/test';

export interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  type: 'credit' | 'debit';
  status: string;
}

export class TransactionHistoryPage {
  readonly page: Page;

  readonly pageHeading: Locator;
  readonly transactionTable: Locator;
  readonly transactionRows: Locator;
  readonly searchInput: Locator;
  readonly dateFromFilter: Locator;
  readonly dateToFilter: Locator;
  readonly typeFilter: Locator;
  readonly statusFilter: Locator;
  readonly applyFilterButton: Locator;
  readonly clearFilterButton: Locator;
  readonly exportCsvButton: Locator;
  readonly paginationNext: Locator;
  readonly paginationPrev: Locator;
  readonly emptyState: Locator;
  readonly loadingSpinner: Locator;
  readonly totalTransactions: Locator;

  constructor(page: Page) {
    this.page = page;
    this.pageHeading       = page.getByRole('heading', { name: /transaction history/i });
    this.transactionTable  = page.getByRole('table');
    this.transactionRows   = page.getByRole('row').filter({ hasNot: page.getByRole('columnheader') });
    this.searchInput       = page.getByPlaceholder(/search transactions/i);
    this.dateFromFilter    = page.getByLabel(/from date/i);
    this.dateToFilter      = page.getByLabel(/to date/i);
    this.typeFilter        = page.getByLabel(/transaction type/i);
    this.statusFilter      = page.getByLabel(/status/i);
    this.applyFilterButton = page.getByRole('button', { name: /apply filter/i });
    this.clearFilterButton = page.getByRole('button', { name: /clear/i });
    this.exportCsvButton   = page.getByRole('button', { name: /export csv/i });
    this.paginationNext    = page.getByRole('button', { name: /next page/i });
    this.paginationPrev    = page.getByRole('button', { name: /previous page/i });
    this.emptyState        = page.getByTestId('empty-transactions');
    this.loadingSpinner    = page.getByTestId('loading-spinner');
    this.totalTransactions = page.getByTestId('total-transactions');
  }

  async goto() {
    await this.page.goto('/transactions');
    await this.waitForLoad();
  }

  async waitForLoad() {
    await expect(this.pageHeading).toBeVisible();
    // Wait for spinner to disappear
    await this.loadingSpinner.waitFor({ state: 'hidden', timeout: 10_000 }).catch(() => {});
  }

  async getRowCount(): Promise<number> {
    return this.transactionRows.count();
  }

  async getTransactionById(transactionId: string): Promise<Locator> {
    return this.transactionRows.filter({ hasText: transactionId });
  }

  async getAllTransactions(): Promise<Transaction[]> {
    const rows = await this.transactionRows.all();
    const transactions: Transaction[] = [];

    for (const row of rows) {
      const cells = row.getByRole('cell');
      const id          = (await cells.nth(0).textContent()) ?? '';
      const date        = (await cells.nth(1).textContent()) ?? '';
      const description = (await cells.nth(2).textContent()) ?? '';
      const amountText  = (await cells.nth(3).textContent()) ?? '0';
      const type        = (await cells.nth(4).textContent()) as 'credit' | 'debit';
      const status      = (await cells.nth(5).textContent()) ?? '';

      transactions.push({
        id: id.trim(),
        date: date.trim(),
        description: description.trim(),
        amount: parseFloat(amountText.replace(/[^0-9.-]/g, '')),
        type,
        status: status.trim(),
      });
    }
    return transactions;
  }

  async searchByKeyword(keyword: string) {
    await this.searchInput.fill(keyword);
    await this.page.keyboard.press('Enter');
    await this.waitForLoad();
  }

  async filterByDateRange(from: string, to: string) {
    await this.dateFromFilter.fill(from);
    await this.dateToFilter.fill(to);
    await this.applyFilterButton.click();
    await this.waitForLoad();
  }

  async filterByType(type: 'credit' | 'debit' | 'all') {
    await this.typeFilter.selectOption(type);
    await this.applyFilterButton.click();
    await this.waitForLoad();
  }

  async expectTransactionVisible(transactionId: string) {
    const row = await this.getTransactionById(transactionId);
    await expect(row).toBeVisible();
  }

  async expectRowCount(count: number) {
    await expect(this.transactionRows).toHaveCount(count);
  }

  async expectEmptyState() {
    await expect(this.emptyState).toBeVisible();
  }

  async expectTransactionAmount(transactionId: string, expectedAmount: number) {
    const row = await this.getTransactionById(transactionId);
    await expect(row).toContainText(String(expectedAmount));
  }
}
