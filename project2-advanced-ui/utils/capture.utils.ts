import { type Page, type TestInfo } from '@playwright/test';
import * as path from 'path';
import * as fs from 'fs';

export interface ScreenshotOptions {
  fullPage?:  boolean;
  clip?:      { x: number; y: number; width: number; height: number };
  mask?:      import('@playwright/test').Locator[];
}

/**
 * CaptureUtils — screenshot and trace helpers.
 *
 * Playwright auto-captures screenshots/video when config has
 * screenshot: 'on' / video: 'on', but this class provides
 * manual control for custom capture points in tests.
 */
export class CaptureUtils {
  private readonly screenshotDir: string;

  constructor(
    private readonly page: Page,
    private readonly testInfo: TestInfo,
  ) {
    this.screenshotDir = path.join('test-results', 'screenshots');
    fs.mkdirSync(this.screenshotDir, { recursive: true });
  }

  // ── Screenshots ───────────────────────────────────────────────────────────

  /**
   * Take a named screenshot and attach it to the test report.
   */
  async capture(name: string, options: ScreenshotOptions = {}): Promise<string> {
    const sanitized = name.replace(/[^a-z0-9-_]/gi, '_');
    const filename  = `${sanitized}-${Date.now()}.png`;
    const filepath  = path.join(this.screenshotDir, filename);

    const buffer = await this.page.screenshot({
      fullPage: options.fullPage ?? false,
      clip:     options.clip,
      mask:     options.mask,
    });

    fs.writeFileSync(filepath, buffer);

    // Attach to Playwright HTML report
    await this.testInfo.attach(name, {
      body:      buffer,
      contentType: 'image/png',
    });

    console.log(`📸 Screenshot saved: ${filepath}`);
    return filepath;
  }

  /**
   * Take a full-page screenshot.
   */
  async captureFullPage(name: string): Promise<string> {
    return this.capture(name, { fullPage: true });
  }

  /**
   * Capture a specific element as a screenshot.
   */
  async captureElement(
    locator: import('@playwright/test').Locator,
    name: string,
  ): Promise<string> {
    const sanitized = name.replace(/[^a-z0-9-_]/gi, '_');
    const filename  = `${sanitized}-element-${Date.now()}.png`;
    const filepath  = path.join(this.screenshotDir, filename);

    const buffer = await locator.screenshot();
    fs.writeFileSync(filepath, buffer);

    await this.testInfo.attach(name, {
      body:        buffer,
      contentType: 'image/png',
    });

    return filepath;
  }

  /**
   * Screenshot comparison helper — captures and annotates diff in name.
   */
  async captureStep(stepName: string): Promise<void> {
    const stepNumber = (this.captureStep as any)._count =
      ((this.captureStep as any)._count ?? 0) + 1;
    await this.capture(`step-${stepNumber.toString().padStart(2, '0')}-${stepName}`);
  }

  // ── Trace helpers ─────────────────────────────────────────────────────────

  /**
   * Start a named trace chunk (for manual trace sections within a test).
   */
  async startTraceChunk(name: string): Promise<void> {
    await this.page.context().tracing.startChunk({ title: name });
  }

  /**
   * Stop a trace chunk and save it as an attachment.
   */
  async stopAndSaveTrace(name: string): Promise<void> {
    const sanitized = name.replace(/[^a-z0-9-_]/gi, '_');
    const filename  = `${sanitized}-${Date.now()}.zip`;
    const tracePath = path.join('test-results', 'traces', filename);

    fs.mkdirSync(path.dirname(tracePath), { recursive: true });

    await this.page.context().tracing.stopChunk({ path: tracePath });

    await this.testInfo.attach(`trace: ${name}`, {
      path:        tracePath,
      contentType: 'application/zip',
    });

    console.log(`🔍 Trace saved: ${tracePath}`);
  }

  // ── Annotations ───────────────────────────────────────────────────────────

  annotate(type: 'info' | 'warn' | 'fail', message: string) {
    this.testInfo.annotations.push({ type, description: message });
  }
}
