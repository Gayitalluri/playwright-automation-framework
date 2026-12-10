import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class CheckoutPage extends BasePage {
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly postalCodeInput: Locator;
  readonly continueButton: Locator;
  readonly cancelButton: Locator;
  readonly finishButton: Locator;
  readonly checkoutHeader: Locator;
  readonly firstNameError: Locator;
  readonly lastNameError: Locator;
  readonly postalCodeError: Locator;
  readonly orderId: Locator;
  readonly completeHeader: Locator;

  constructor(page: Page) {
    super(page);
    this.firstNameInput = page.locator('[data-test="firstName"]');
    this.lastNameInput = page.locator('[data-test="lastName"]');
    this.postalCodeInput = page.locator('[data-test="postalCode"]');
    this.continueButton = page.locator('[data-test="continue"]');
    this.cancelButton = page.locator('[data-test="cancel"]');
    this.finishButton = page.locator('[data-test="finish"]');
    this.checkoutHeader = page.locator('.title');
    this.firstNameError = page.locator('[data-test="firstName-error"]');
    this.lastNameError = page.locator('[data-test="lastName-error"]');
    this.postalCodeError = page.locator('[data-test="postalCode-error"]');
    this.orderId = page.locator('[data-test="order-number"]');
    this.completeHeader = page.locator('.complete-header');
  }

  async verifyCheckoutPage(): Promise<void> {
    await expect(this.page).toHaveURL('/checkout-info');
    await expect(this.checkoutHeader).toHaveText('Checkout: Your Information');
  }

  async fillCheckoutInfo(firstName: string, lastName: string, postalCode: string): Promise<void> {
    await this.firstNameInput.fill(firstName);
    await this.lastNameInput.fill(lastName);
    await this.postalCodeInput.fill(postalCode);
  }

  async fillValidCheckoutInfo(): Promise<void> {
    await this.fillCheckoutInfo('John', 'Doe', '12345');
  }

  async clickContinue(): Promise<void> {
    await this.continueButton.click();
  }

  async clickCancel(): Promise<void> {
    await this.cancelButton.click();
  }

  async verifyFirstNameError(): Promise<void> {
    await expect(this.firstNameError).toBeVisible();
    await expect(this.firstNameError).toHaveText('First Name is required');
  }

  async verifyLastNameError(): Promise<void> {
    await expect(this.lastNameError).toBeVisible();
    await expect(this.lastNameError).toHaveText('Last Name is required');
  }

  async verifyPostalCodeError(): Promise<void> {
    await expect(this.postalCodeError).toBeVisible();
    await expect(this.postalCodeError).toHaveText('Postal Code is required');
  }

  async completeCheckout(): Promise<void> {
    await this.fillValidCheckoutInfo();
    await this.clickContinue();
    await this.verifyOverviewPage();
    await this.clickFinish();
    await this.verifyOrderComplete();
  }

  async verifyOverviewPage(): Promise<void> {
    await expect(this.page).toHaveURL('/checkout-overview');
    await expect(this.page.locator('.title')).toHaveText('Checkout: Overview');
  }

  async clickFinish(): Promise<void> {
    await this.finishButton.click();
  }

  async verifyOrderComplete(): Promise<void> {
    await expect(this.page).toHaveURL('/checkout-complete');
    await expect(this.completeHeader).toHaveText('Thank you for your order!');
  }

  async verifyOrderNumber(): Promise<void> {
    await expect(this.orderId).toBeVisible();
  }

  async verifyCheckoutError(): Promise<void> {
    await expect(this.page).toHaveURL('/checkout-info');
  }
}