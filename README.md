# 🚀 QA Automation Portfolio — 2 Complete Projects

> Playwright + TypeScript • POM • API Testing • Cross-browser • CI/CD

---

## 📁 Projects

| | Project | Target App | Tests |
|-|---------|-----------|-------|
| 🏦 | [project1-banking](./project1-banking) | QA Playground Bank | 56 |
| 🎭 | [project2-advanced-ui](./project2-advanced-ui) | ExpandTesting + DoTestHere | 33 |

---

## ⚡ Quick Start

```bash
# Project 1 — Banking
cd project1-banking
npm install && npx playwright install --with-deps
cp .env.example .env   # add your credentials
npm test

# Project 2 — Advanced UI
cd project2-advanced-ui
npm install && npx playwright install --with-deps
npm test
```

---

## 🛠️ Tech Stack

- **Playwright 1.44+** with TypeScript
- **Page Object Model** for all pages
- **Custom Fixtures** for dependency injection
- **API Utilities** for test data seeding & API-layer validation
- **Allure + HTML Reports** for test visibility
- **GitHub Actions** with matrix strategies for cross-browser/OS CI

---

## 📊 Portfolio Highlights

### Project 1 — Banking
- Global auth setup saves 3 browser storage states (user/admin/readonly)
- Sharded parallel test execution (4 shards × 2 browsers in CI)
- API utility class wraps the entire bank API for clean test code
- Role-based access tests validate permissions at both UI and API level
- Allure report auto-deployed to GitHub Pages on merge to main

### Project 2 — Advanced UI
- `LocatorStrategy` class enforces best-practice locator priority
- `withRetry` and 8 `waitFor*` helpers handle real-world flakiness
- Manual trace chunk annotations pinpoint failures inside long tests
- `CaptureUtils` attaches named screenshots to test reports automatically
- 7-project cross-browser config covers desktop + mobile + tablet
