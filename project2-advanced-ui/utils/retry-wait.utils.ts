import { type Page, type Locator, expect } from '@playwright/test';

// ── Retry config ──────────────────────────────────────────────────────────

export interface RetryOptions {
  attempts?: number;
  delayMs?:  number;
  timeout?:  number;
}

const DEFAULTS: Required<RetryOptions> = {
  attempts: 3,
  delayMs:  1_000,
  timeout:  10_000,
};

// ── Core retry helper ─────────────────────────────────────────────────────

/**
 * Retry an async action up to `attempts` times with a delay between tries.
 * Throws on final failure.
 */
export async function withRetry<T>(
  fn: () => Promise<T>,
  options: RetryOptions = {},
): Promise<T> {
  const { attempts, delayMs } = { ...DEFAULTS, ...options };

  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      if (attempt === attempts) throw error;
      console.warn(`⚠️  Attempt ${attempt}/${attempts} failed — retrying in ${delayMs}ms`);
      await sleep(delayMs);
    }
  }
  throw new Error('unreachable');
}

// ── Wait strategies ───────────────────────────────────────────────────────

/**
 * Wait for a locator to be visible with a custom timeout.
 */
export async function waitForVisible(
  locator: Locator,
  timeout = DEFAULTS.timeout,
): Promise<void> {
  await expect(locator).toBeVisible({ timeout });
}

/**
 * Wait for a locator to disappear (e.g. loading spinner).
 */
export async function waitForHidden(
  locator: Locator,
  timeout = DEFAULTS.timeout,
): Promise<void> {
  await expect(locator).toBeHidden({ timeout });
}

/**
 * Wait for a network response matching a URL pattern.
 */
export async function waitForResponse(
  page: Page,
  urlPattern: string | RegExp,
  action: () => Promise<void>,
  timeout = 15_000,
) {
  const [response] = await Promise.all([
    page.waitForResponse(urlPattern, { timeout }),
    action(),
  ]);
  return response;
}

/**
 * Wait for a page to reach a stable network state.
 */
export async function waitForNetworkIdle(page: Page, timeout = 10_000) {
  await page.waitForLoadState('networkidle', { timeout });
}

/**
 * Wait for the DOM to fully load.
 */
export async function waitForDomContentLoaded(page: Page, timeout = 10_000) {
  await page.waitForLoadState('domcontentloaded', { timeout });
}

/**
 * Poll a condition function until it returns true or timeout is reached.
 */
export async function waitForCondition(
  condition: () => Promise<boolean>,
  options: { pollIntervalMs?: number; timeoutMs?: number } = {},
): Promise<void> {
  const { pollIntervalMs = 500, timeoutMs = DEFAULTS.timeout } = options;
  const deadline = Date.now() + timeoutMs;

  while (Date.now() < deadline) {
    if (await condition()) return;
    await sleep(pollIntervalMs);
  }
  throw new Error(`Condition not met within ${timeoutMs}ms`);
}

/**
 * Wait for an element to contain specific text, polling until ready.
 */
export async function waitForText(
  locator: Locator,
  text: string | RegExp,
  timeout = DEFAULTS.timeout,
): Promise<void> {
  await expect(locator).toContainText(text, { timeout });
}

/**
 * Robust click — waits for element to be stable, then clicks with retry.
 */
export async function robustClick(
  locator: Locator,
  options: RetryOptions = {},
): Promise<void> {
  await withRetry(async () => {
    await expect(locator).toBeVisible({ timeout: 5_000 });
    await expect(locator).toBeEnabled({ timeout: 5_000 });
    await locator.click();
  }, options);
}

/**
 * Robust fill — clears and fills an input with retry.
 */
export async function robustFill(
  locator: Locator,
  value: string,
  options: RetryOptions = {},
): Promise<void> {
  await withRetry(async () => {
    await expect(locator).toBeVisible({ timeout: 5_000 });
    await locator.clear();
    await locator.fill(value);
    // Verify value was set correctly
    const actual = await locator.inputValue();
    if (actual !== value) throw new Error(`Fill failed: expected "${value}", got "${actual}"`);
  }, options);
}

// ── Utils ─────────────────────────────────────────────────────────────────

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}
