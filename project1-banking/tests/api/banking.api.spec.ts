import { test, expect } from '../../fixtures/banking.fixtures';

test.describe('Banking API Tests', () => {

  let authToken: string;
  const testAccountId = process.env.USER_ACCOUNT_ID ?? 'acc-001';
  const recipientId   = process.env.RECIPIENT_ACCOUNT_ID ?? 'acc-002';

  test.beforeAll(async ({ apiUtils }) => {
    const loginData = await apiUtils.login(
      process.env.USER_EMAIL    ?? 'user@qa-playground.com',
      process.env.USER_PASSWORD ?? 'welcome2qaplayground',
    );
    authToken = loginData.token;
    expect(authToken).toBeTruthy();
  });

  // ── Auth API ──────────────────────────────────────────────────────────────

  test.describe('Auth', () => {

    test('POST /api/auth/login returns 200 with valid credentials', async ({
      request,
    }) => {
      const response = await request.post('/api/auth/login', {
        data: {
          email:    process.env.USER_EMAIL    ?? 'user@qa-playground.com',
          password: process.env.USER_PASSWORD ?? 'welcome2qaplayground',
        },
      });
      expect(response.status()).toBe(200);
      const body = await response.json();
      expect(body.token).toBeTruthy();
      expect(body.userId).toBeTruthy();
    });

    test('POST /api/auth/login returns 401 with wrong password', async ({
      request,
    }) => {
      const response = await request.post('/api/auth/login', {
        data: {
          email:    process.env.USER_EMAIL ?? 'user@qa-playground.com',
          password: 'wrongpassword',
        },
      });
      expect(response.status()).toBe(401);
    });

    test('POST /api/auth/login returns 422 with missing fields', async ({
      request,
    }) => {
      const response = await request.post('/api/auth/login', {
        data: { email: '' },
      });
      expect([400, 422]).toContain(response.status());
    });
  });

  // ── Account API ───────────────────────────────────────────────────────────

  test.describe('Accounts', () => {

    test('GET /api/accounts/:id returns account details', async ({ apiUtils }) => {
      const account = await apiUtils.getAccount(testAccountId);
      expect(account.accountId).toBeTruthy();
      expect(account.balance).toBeGreaterThanOrEqual(0);
      expect(account.currency).toBeTruthy();
    });

    test('GET /api/accounts/:id returns 404 for unknown account', async ({
      request,
    }) => {
      const response = await request.get('/api/accounts/nonexistent-id', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      expect(response.status()).toBe(404);
    });

    test('GET /api/accounts/:id returns 401 without auth token', async ({
      request,
    }) => {
      const response = await request.get(`/api/accounts/${testAccountId}`);
      expect(response.status()).toBe(401);
    });
  });

  // ── Transfer API ──────────────────────────────────────────────────────────

  test.describe('Transfers', () => {

    test('POST /api/transfers creates transfer and returns 201', async ({
      apiUtils,
    }) => {
      const result = await apiUtils.createTransfer(
        testAccountId, recipientId, 25, 'API test transfer',
      );
      expect(result.transactionId).toBeTruthy();
      expect(result.status).toBe('success');
      expect(result.amount).toBe(25);
    });

    test('POST /api/transfers returns 400 for insufficient funds', async ({
      apiUtils,
    }) => {
      const { statusCode, error } = await apiUtils.createTransferExpectingFailure(
        testAccountId, recipientId, 999_999_999,
      );
      expect(statusCode).toBe(400);
      expect(error.toLowerCase()).toMatch(/insufficient/);
    });

    test('POST /api/transfers returns 404 for invalid recipient', async ({
      apiUtils,
    }) => {
      const { statusCode } = await apiUtils.createTransferExpectingFailure(
        testAccountId, 'INVALID-ACC', 10,
      );
      expect([400, 404]).toContain(statusCode);
    });

    test('GET /api/transfers/:id returns transfer details', async ({ apiUtils }) => {
      const created = await apiUtils.createTransfer(
        testAccountId, recipientId, 15, 'Retrieval test',
      );
      const retrieved = await apiUtils.getTransferById(created.transactionId);
      expect(retrieved.transactionId).toBe(created.transactionId);
      expect(retrieved.amount).toBe(15);
    });
  });

  // ── Transactions API ──────────────────────────────────────────────────────

  test.describe('Transactions', () => {

    test('GET /api/accounts/:id/transactions returns list', async ({ apiUtils }) => {
      const result = await apiUtils.getTransactions(testAccountId);
      expect(result.transactions).toBeInstanceOf(Array);
      expect(result.total).toBeGreaterThanOrEqual(0);
    });

    test('pagination returns correct page size', async ({ apiUtils }) => {
      const result = await apiUtils.getTransactions(testAccountId, {
        page:     1,
        pageSize: 5,
      });
      expect(result.transactions.length).toBeLessThanOrEqual(5);
    });

    test('transaction list reflects a new transfer', async ({ apiUtils }) => {
      // Create transfer
      const tx = await apiUtils.createTransfer(
        testAccountId, recipientId, 33, 'List verification',
      );

      // Fetch transactions and find it
      const result = await apiUtils.getTransactions(testAccountId);
      const match = result.transactions.find(t => t.id === tx.transactionId);
      expect(match).toBeDefined();
      expect(match?.amount).toBe(33);
    });
  });
});
