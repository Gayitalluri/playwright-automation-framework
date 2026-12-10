import { Page, Locator, expect } from '@playwright/test';

export abstract class BasePage {
  protected page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async navigateTo(path: string = '/'): Promise<void> {
    await this.page.goto(path);
    await this.waitForLoadState();
  }

  async waitForLoadState(): Promise<void> {
    await this.page.waitForLoadState('networkidle');
  }

  async verifyPageTitle(expectedTitle: string): Promise<void> {
    await expect(this.page).toHaveTitle(expectedTitle, { timeout: 10_000 });
  }

  async verifyUrlContains(expectedPart: string): Promise<void> {
    await expect(this.page).toHaveURL(expectedPart);
  }

  async takeScreenshot(name: string): Promise<void> {
    await this.page.screenshot({ path: `screenshots/${name}.png`, fullPage: true });
  }

  async verifyElementVisible(locator: Locator, message: string = 'Element should be visible'): Promise<void> {
    await expect(locator, message).toBeVisible();
  }

  async verifyElementHidden(locator: Locator, message: string = 'Element should be hidden'): Promise<void> {
    await expect(locator, message).toBeHidden();
  }

  async verifyElementText(locator: Locator, expectedText: string | RegExp): Promise<void> {
    await expect(locator).toHaveText(expectedText);
  }

  async verifyElementHasClass(locator: Locator, className: string): Promise<void> {
    await expect(locator).toHaveClass(className);
  }

  async clickElement(locator: Locator): Promise<void> {
    await locator.click();
  }

  async fillInput(locator: Locator, value: string): Promise<void> {
    await locator.fill(value);
  }

  async selectOption(locator: Locator, value: string): Promise<void> {
    await locator.selectOption(value);
  }

  async getPageWidth(): Promise<number> {
    return this.page.viewportSize()?.width || 1280;
  }

  async getPageHeight(): Promise<number> {
    return this.page.viewportSize()?.height || 720;
  }
}