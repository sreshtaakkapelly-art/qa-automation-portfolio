import { type Page, type Locator, expect } from '@playwright/test';

export interface TransferPayload {
  recipientAccount: string;
  amount: number;
  description?: string;
  currency?: string;
}

export interface TransferResult {
  success: boolean;
  transactionId?: string;
  errorMessage?: string;
}

export class TransferPage {
  readonly page: Page;

  readonly recipientAccountInput: Locator;
  readonly amountInput: Locator;
  readonly descriptionInput: Locator;
  readonly currencySelect: Locator;
  readonly submitButton: Locator;
  readonly cancelButton: Locator;
  readonly successMessage: Locator;
  readonly errorMessage: Locator;
  readonly transactionIdDisplay: Locator;
  readonly confirmationModal: Locator;
  readonly confirmButton: Locator;
  readonly pageHeading: Locator;
  readonly insufficientFundsError: Locator;
  readonly invalidAccountError: Locator;

  constructor(page: Page) {
    this.page = page;
    this.recipientAccountInput = page.getByLabel(/recipient account/i);
    this.amountInput           = page.getByLabel(/amount/i);
    this.descriptionInput      = page.getByLabel(/description/i);
    this.currencySelect        = page.getByLabel(/currency/i);
    this.submitButton          = page.getByRole('button', { name: /transfer now|submit/i });
    this.cancelButton          = page.getByRole('button', { name: /cancel/i });
    this.successMessage        = page.getByTestId('transfer-success');
    this.errorMessage          = page.getByTestId('transfer-error');
    this.transactionIdDisplay  = page.getByTestId('transaction-id');
    this.confirmationModal     = page.getByRole('dialog');
    this.confirmButton         = page.getByRole('button', { name: /confirm/i });
    this.pageHeading           = page.getByRole('heading', { name: /transfer/i });
    this.insufficientFundsError = page.getByText(/insufficient funds/i);
    this.invalidAccountError   = page.getByText(/invalid account/i);
  }

  async goto() {
    await this.page.goto('/transfer');
    await expect(this.pageHeading).toBeVisible();
  }

  async fillTransferForm(payload: TransferPayload) {
    await this.recipientAccountInput.fill(payload.recipientAccount);
    await this.amountInput.fill(String(payload.amount));
    if (payload.description) {
      await this.descriptionInput.fill(payload.description);
    }
    if (payload.currency) {
      await this.currencySelect.selectOption(payload.currency);
    }
  }

  async submitTransfer(): Promise<TransferResult> {
    await this.submitButton.click();

    // Handle optional confirmation modal
    try {
      await this.confirmationModal.waitFor({ state: 'visible', timeout: 3_000 });
      await this.confirmButton.click();
    } catch {
      // No modal — continue
    }

    // Determine success or failure
    const successVisible = await this.successMessage
      .waitFor({ state: 'visible', timeout: 8_000 })
      .then(() => true)
      .catch(() => false);

    if (successVisible) {
      const txId = (await this.transactionIdDisplay.textContent()) ?? undefined;
      return { success: true, transactionId: txId?.trim() };
    }

    const errorText = (await this.errorMessage.textContent()) ?? 'Unknown error';
    return { success: false, errorMessage: errorText.trim() };
  }

  /**
   * Complete end-to-end transfer helper.
   */
  async performTransfer(payload: TransferPayload): Promise<TransferResult> {
    await this.fillTransferForm(payload);
    return this.submitTransfer();
  }

  async expectSuccessMessage() {
    await expect(this.successMessage).toBeVisible();
  }

  async expectInsufficientFundsError() {
    await expect(this.insufficientFundsError).toBeVisible();
  }

  async expectInvalidAccountError() {
    await expect(this.invalidAccountError).toBeVisible();
  }

  async expectTransactionId() {
    await expect(this.transactionIdDisplay).toBeVisible();
    const txId = await this.transactionIdDisplay.textContent();
    expect(txId?.trim()).toBeTruthy();
    return txId?.trim();
  }
}
