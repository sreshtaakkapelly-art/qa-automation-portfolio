# 🎭 Portfolio Project 2 — Advanced UI Automation

> **ExpandTesting + DoTestHere** • Playwright + TypeScript • Cross-browser • Trace Viewer • Retry Logic

---

## 🏗️ Architecture

```
project2-advanced-ui/
├── pages/
│   ├── ExpandTestingPages.ts  # POM for all ExpandTesting pages
│   └── DoTestHerePages.ts     # POM for all DoTestHere pages
├── tests/
│   ├── expand-testing/
│   │   └── expand-testing.spec.ts
│   └── dotesthere/
│       └── dotesthere.spec.ts
├── utils/
│   ├── locator-strategy.ts    # Reusable locator factory
│   ├── retry-wait.utils.ts    # Retry + wait strategy utilities
│   └── capture.utils.ts       # Screenshot + trace capture
├── playwright.config.ts       # 7 browser projects
└── .github/workflows/playwright.yml
```

---

## ✅ Implemented Features

| Feature | Implementation |
|---------|---------------|
| **Reusable Locators** | `LocatorStrategy` class — priority-ordered locator methods |
| **Retry Logic** | `withRetry()` — configurable attempts + delay |
| **Wait Strategies** | 8 wait utilities: visible, hidden, condition, text, network, DOM |
| **Robust Actions** | `robustClick`, `robustFill` — wait + verify before acting |
| **Cross-browser** | 7 projects: Chrome, Firefox, Safari, Edge, Pixel 5, iPhone 13, iPad |
| **Trace Viewer** | `trace: 'on'` + manual `startTraceChunk`/`stopAndSaveTrace` |
| **Screenshots** | Auto on every test + manual `capture`, `captureFullPage`, `captureElement` |
| **Video** | `video: 'on'` — every test recorded |
| **GitHub Actions** | 3-OS × 3-browser cross-browser matrix |

---

## 🧪 Test Scenarios

### ExpandTesting (18 tests)
- ✅ Login with valid/invalid credentials
- ✅ Retry login with `withRetry` utility demonstrated
- ✅ Logout and session termination
- ✅ Enable input field (wait for loading bar to hide)
- ✅ Add/remove checkbox dynamically
- ✅ Show message after enabling
- ✅ File upload with temp file
- ✅ Accept JS alert → capture dialog message
- ✅ Dismiss JS confirm
- ✅ Accept JS prompt with custom text
- ✅ Infinite scroll loads more content
- ✅ Cross-browser login page layout check

### DoTestHere (15 tests)
- ✅ Homepage loads with heading
- ✅ Navigation links visible
- ✅ Registration form — valid data submission
- ✅ Registration — mismatched passwords → error
- ✅ Registration — empty fields → validation
- ✅ Registration — invalid email format → error
- ✅ Login — invalid credentials → error
- ✅ Login with retry utility
- ✅ Forgot password link present
- ✅ Contact form — valid submission
- ✅ Contact form — empty message → error
- ✅ Cross-browser registration form check
- ✅ Full journey with trace chunk annotations

---

## 🔍 Key Utilities

### LocatorStrategy — Priority-ordered locator factory
```typescript
const loc = new LocatorStrategy(page);
loc.byTestId('submit-btn');     // Priority 1: test ID
loc.byRole('button', { name }); // Priority 2: ARIA role
loc.byLabel('Email');           // Priority 3: label
loc.button('Transfer');         // Shorthand for role button
loc.tableRowContaining('USD');  // Composite helpers
```

### withRetry — Configurable retry wrapper
```typescript
await withRetry(async () => {
  await loginPage.login(email, pass);
  await loginPage.expectLoggedIn();
}, { attempts: 3, delayMs: 1000 });
```

### Wait Strategies
```typescript
await waitForVisible(locator, 10_000);
await waitForHidden(loadingSpinner);
await waitForResponse(page, /api\/login/, () => form.submit());
await waitForCondition(() => page.locator('#result').isVisible());
await waitForNetworkIdle(page);
await robustClick(button);    // wait for visible + enabled, then click
await robustFill(input, val); // clear + fill + verify
```

### CaptureUtils — Screenshots + Traces
```typescript
await capture.capture('step-name');
await capture.captureFullPage('full-screenshot');
await capture.captureElement(locator, 'element-name');
await capture.startTraceChunk('checkout-flow');
await capture.stopAndSaveTrace('checkout-flow');
```

---

## 🚀 Getting Started

```bash
npm install
npx playwright install --with-deps

# Run all suites
npm test

# Run specific site
npm run test:expand
npm run test:dotesthere

# Cross-browser
npm run test:cross-browser

# View trace
npx playwright show-trace test-results/traces/trace.zip

# View HTML report
npm run report
```

---

## 🌐 Browser Coverage

| Browser | Desktop | Mobile |
|---------|---------|--------|
| Chrome  | ✅ | ✅ Pixel 5 |
| Firefox | ✅ | — |
| Safari  | ✅ | ✅ iPhone 13 |
| Edge    | ✅ | — |
| iPad    | — | ✅ iPad Gen 7 |
