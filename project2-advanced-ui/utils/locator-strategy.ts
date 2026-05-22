import { type Page, type Locator } from '@playwright/test';

/**
 * LocatorStrategy — centralised, reusable locator factory.
 *
 * Prefer data-testid > role > label > text > CSS in that priority order.
 * Avoids brittle XPath and positional selectors.
 */
export class LocatorStrategy {
  constructor(private readonly page: Page) {}

  // ── Priority 1 — test IDs ─────────────────────────────────────────────

  byTestId(testId: string): Locator {
    return this.page.getByTestId(testId);
  }

  // ── Priority 2 — ARIA roles ───────────────────────────────────────────

  byRole(
    role: Parameters<Page['getByRole']>[0],
    options?: Parameters<Page['getByRole']>[1],
  ): Locator {
    return this.page.getByRole(role, options);
  }

  button(name: string | RegExp): Locator {
    return this.page.getByRole('button', { name });
  }

  link(name: string | RegExp): Locator {
    return this.page.getByRole('link', { name });
  }

  heading(name: string | RegExp, level?: 1 | 2 | 3 | 4 | 5 | 6): Locator {
    return this.page.getByRole('heading', { name, level });
  }

  // ── Priority 3 — Labels ───────────────────────────────────────────────

  byLabel(label: string | RegExp): Locator {
    return this.page.getByLabel(label);
  }

  // ── Priority 4 — Placeholder ──────────────────────────────────────────

  byPlaceholder(placeholder: string | RegExp): Locator {
    return this.page.getByPlaceholder(placeholder);
  }

  // ── Priority 5 — Text ─────────────────────────────────────────────────

  byText(text: string | RegExp, exact = false): Locator {
    return this.page.getByText(text, { exact });
  }

  // ── Priority 6 — Alt text (images) ───────────────────────────────────

  byAltText(alt: string | RegExp): Locator {
    return this.page.getByAltText(alt);
  }

  // ── Priority 7 — CSS (fallback only) ─────────────────────────────────

  byCss(selector: string): Locator {
    return this.page.locator(selector);
  }

  // ── Composite helpers ─────────────────────────────────────────────────

  /**
   * Find a row in a table that contains the given text.
   */
  tableRowContaining(text: string): Locator {
    return this.page.getByRole('row').filter({ hasText: text });
  }

  /**
   * Find a form field by its visible label text.
   */
  formField(labelText: string | RegExp): Locator {
    return this.page.getByLabel(labelText);
  }

  /**
   * Get the nth item in a list (0-indexed).
   */
  listItemAt(index: number): Locator {
    return this.page.getByRole('listitem').nth(index);
  }

  /**
   * Find an element within a named section/region.
   */
  withinSection(sectionName: string | RegExp): Locator {
    return this.page.getByRole('region', { name: sectionName });
  }
}
