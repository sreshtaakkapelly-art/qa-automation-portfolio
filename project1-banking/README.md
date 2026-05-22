# 🏦 Portfolio Project 1 — Banking Test Automation Framework

> **QA Playground Bank App** • Playwright + TypeScript • POM • Fixtures • API • Parallel • CI

---

## 🏗️ Architecture

```
project1-banking/
├── pages/                        # Page Object Models
│   ├── LoginPage.ts              # Login POM
│   ├── DashboardPage.ts          # Dashboard POM
│   ├── TransferPage.ts           # Transfer POM
│   └── TransactionHistoryPage.ts # History POM
├── fixtures/
│   └── banking.fixtures.ts       # Extended test fixtures
├── tests/
│   ├── auth.setup.ts             # Auth state setup (runs once)
│   ├── e2e/
│   │   ├── login.spec.ts         # Login scenarios
│   │   ├── transfer.spec.ts      # Transfer scenarios
│   │   ├── transaction-history.spec.ts
│   │   └── role-validations.spec.ts
│   └── api/
│       └── banking.api.spec.ts   # API-layer tests
├── utils/
│   └── api.utils.ts              # Reusable API utilities
├── playwright.config.ts
└── .github/workflows/playwright.yml
```

---

## ✅ Implemented Features

| Feature | Implementation |
|---------|---------------|
| **POM** | 4 full page objects with typed locators |
| **Fixtures** | Extended `test` with page objects, API utils, auth states |
| **API Utilities** | `BankingApiUtils` — auth, accounts, transfers, transactions |
| **Parallel Execution** | `fullyParallel: true`, workers configurable via CI |
| **Auth Setup** | `auth.setup.ts` saves 3 storage states (user/admin/readonly) |
| **HTML Reports** | `playwright show-report` |
| **Allure Reports** | `allure-playwright` + GitHub Pages deployment |
| **GitHub Actions** | Parallel sharded matrix (chromium × firefox × 4 shards) |

---

## 🧪 Test Scenarios

### Login (10 tests)
- ✅ Valid credentials → dashboard redirect
- ✅ Wrong password → error message
- ✅ Empty fields → validation errors
- ✅ Malformed email → format error
- ✅ Session persistence after reload
- ✅ Logout → redirect to login
- ✅ Password field masked
- ✅ No autofill on fresh page

### Transfer Money (12 tests)
- ✅ Successful transfer → transaction ID returned
- ✅ Balance decreases after transfer
- ✅ Minimum amount transfer
- ✅ Insufficient funds → error
- ✅ Invalid recipient → error
- ✅ Zero amount → button disabled
- ✅ Negative amount → validation
- ✅ Self-transfer → blocked
- ✅ Required field validation

### Transaction History (10 tests)
- ✅ History page loads and shows table
- ✅ New transfer appears in history
- ✅ Correct amount in history row
- ✅ Filter by debit/credit type
- ✅ Filter by date range
- ✅ Empty state when no results
- ✅ Search by keyword
- ✅ Clear filter restores all rows

### Role-Based Validations (12 tests)
- ✅ Standard user — view, transfer, history; blocked from admin
- ✅ Admin user — admin dashboard, user list, audit log
- ✅ Read-only user — view; no transfer button/page; no CSV export
- ✅ Unauthenticated — redirected from all protected pages

### API Tests (12 tests)
- ✅ Login returns token
- ✅ Wrong password → 401
- ✅ Get account details
- ✅ Create transfer → 201
- ✅ Insufficient funds → 400
- ✅ Invalid recipient → 404
- ✅ Transaction list pagination

---

## 🚀 Getting Started

```bash
# Install dependencies
npm install
npx playwright install --with-deps

# Copy and configure environment
cp .env.example .env

# Run auth setup (saves browser state)
npx playwright test tests/auth.setup.ts

# Run all tests
npm test

# Run specific suite
npm run test:login
npm run test:transfer

# Run in parallel (4 workers)
npm run test:parallel

# View HTML report
npm run report:html

# Generate Allure report
npm run report:allure
```

---

## 🔧 Environment Variables

| Variable | Description |
|----------|-------------|
| `BASE_URL` | App base URL |
| `USER_EMAIL` / `USER_PASSWORD` | Standard user credentials |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Admin credentials |
| `READONLY_EMAIL` / `READONLY_PASSWORD` | Read-only credentials |

---

## 🔄 CI/CD

The GitHub Actions workflow:
1. **Lint** TypeScript on every push
2. **Sharded parallel matrix** — chromium + firefox × 4 shards
3. **API tests** in separate job
4. **Allure report generation** — merges all shards
5. **Deploy to GitHub Pages** on main branch
