import { type APIRequestContext, expect } from '@playwright/test';

export interface LoginResponse {
  token: string;
  userId: string;
  email: string;
  role: string;
}

export interface TransferResponse {
  transactionId: string;
  status: 'success' | 'failed' | 'pending';
  amount: number;
  timestamp: string;
}

export interface AccountResponse {
  accountId: string;
  balance: number;
  currency: string;
  accountNumber: string;
}

export interface TransactionListResponse {
  transactions: Array<{
    id: string;
    amount: number;
    type: 'credit' | 'debit';
    description: string;
    status: string;
    timestamp: string;
  }>;
  total: number;
  page: number;
  pageSize: number;
}

/**
 * BankingApiUtils — reusable API utility class for the QA Playground Bank API.
 * Used both in API tests and as a helper in E2E tests (e.g. seeding test data).
 */
export class BankingApiUtils {
  private request: APIRequestContext;
  private baseUrl: string;
  private authToken: string | null = null;

  constructor(request: APIRequestContext, baseUrl: string) {
    this.request = request;
    this.baseUrl = baseUrl;
  }

  // ── Auth ──────────────────────────────────────────────────────────────────

  async login(email: string, password: string): Promise<LoginResponse> {
    const response = await this.request.post(`${this.baseUrl}/api/auth/login`, {
      data: { email, password },
    });

    expect(response.status()).toBe(200);
    const body: LoginResponse = await response.json();
    this.authToken = body.token;
    return body;
  }

  async logout() {
    await this.request.post(`${this.baseUrl}/api/auth/logout`, {
      headers: this.authHeaders(),
    });
    this.authToken = null;
  }

  // ── Account ───────────────────────────────────────────────────────────────

  async getAccount(accountId: string): Promise<AccountResponse> {
    const response = await this.request.get(`${this.baseUrl}/api/accounts/${accountId}`, {
      headers: this.authHeaders(),
    });
    expect(response.status()).toBe(200);
    return response.json();
  }

  async getBalance(accountId: string): Promise<number> {
    const account = await this.getAccount(accountId);
    return account.balance;
  }

  // ── Transfers ─────────────────────────────────────────────────────────────

  async createTransfer(
    fromAccountId: string,
    toAccountId: string,
    amount: number,
    description = 'Test transfer',
  ): Promise<TransferResponse> {
    const response = await this.request.post(`${this.baseUrl}/api/transfers`, {
      headers: this.authHeaders(),
      data: { fromAccountId, toAccountId, amount, description },
    });
    expect(response.status()).toBe(201);
    return response.json();
  }

  async createTransferExpectingFailure(
    fromAccountId: string,
    toAccountId: string,
    amount: number,
  ): Promise<{ error: string; statusCode: number }> {
    const response = await this.request.post(`${this.baseUrl}/api/transfers`, {
      headers: this.authHeaders(),
      data: { fromAccountId, toAccountId, amount },
    });
    const body = await response.json();
    return { error: body.error ?? body.message, statusCode: response.status() };
  }

  async getTransferById(transactionId: string): Promise<TransferResponse> {
    const response = await this.request.get(`${this.baseUrl}/api/transfers/${transactionId}`, {
      headers: this.authHeaders(),
    });
    expect(response.status()).toBe(200);
    return response.json();
  }

  // ── Transactions ──────────────────────────────────────────────────────────

  async getTransactions(
    accountId: string,
    params: { page?: number; pageSize?: number; type?: string } = {},
  ): Promise<TransactionListResponse> {
    const queryString = new URLSearchParams({
      page:     String(params.page     ?? 1),
      pageSize: String(params.pageSize ?? 10),
      ...(params.type ? { type: params.type } : {}),
    }).toString();

    const response = await this.request.get(
      `${this.baseUrl}/api/accounts/${accountId}/transactions?${queryString}`,
      { headers: this.authHeaders() },
    );
    expect(response.status()).toBe(200);
    return response.json();
  }

  // ── Helpers ───────────────────────────────────────────────────────────────

  private authHeaders(): Record<string, string> {
    if (!this.authToken) throw new Error('Not authenticated — call login() first');
    return {
      Authorization: `Bearer ${this.authToken}`,
      'Content-Type': 'application/json',
    };
  }

  getToken(): string {
    if (!this.authToken) throw new Error('Not authenticated');
    return this.authToken;
  }
}
