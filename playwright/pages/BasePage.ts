import { expect, Locator, Page } from '@playwright/test';

export class BasePage {
  constructor(protected readonly page: Page) { }

  async navigate(url: string) {
    await this.page.goto(url);
  }

  async click(locator: Locator) {
    await locator.click();
  }

  async fill(locator: Locator, value: string) {
    await locator.fill(value);
  }

  protected fieldError(testId: string) {
    return this.page.locator(`[data-test="${testId}"]`).getByRole('paragraph');
  }

  async isVisible(locator: Locator) {
    return await locator.isVisible();
  }

  async waitForVisible(locator: Locator) {
    await expect(locator).toBeVisible();
  }

  async expectUrl(pattern: RegExp) {
    await expect(this.page).toHaveURL(pattern);
  }

  async expectUrlNot(pattern: RegExp) {
    await expect(this.page).not.toHaveURL(pattern);
  }

  async getPageTitle() {
    return await this.page.title();
  }
}
