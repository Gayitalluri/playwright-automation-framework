import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class CartPage extends BasePage {
  readonly cartItems: Locator;
  readonly cartItemNames: Locator;
  readonly cartItemPrices: Locator;
  readonly quantityInputs: Locator;
  readonly removeButtons: Locator;
  readonly checkoutButton: Locator;
  readonly continueShoppingButton: Locator;
  readonly cartSubtitle: Locator;
  readonly totalPrice: Locator;
  readonly shippingInformation: Locator;

  constructor(page: Page) {
    super(page);
    this.cartItems = page.locator('[data-test="cart-item"]');
    this.cartItemNames = page.locator('[data-test="inventory-item-name"]');
    this.cartItemPrices = page.locator('[data-test="inventory-item-price"]');
    this.quantityInputs = page.locator('[data-test="cart-quantity"]');
    this.removeButtons = page.locator('[data-test="remove"]');
    this.checkoutButton = page.locator('[data-test="checkout"]');
    this.continueShoppingButton = page.locator('[data-test="continue-shopping"]');
    this.cartSubtitle = page.locator('.subheader');
    this.totalPrice = page.locator('[data-test="total-price"]');
    this.shippingInformation = page.locator('[data-test="shipping-information"]');
  }

  async verifyCartPage(): Promise<void> {
    await expect(this.page).toHaveURL('/cart');
    await expect(this.cartSubtitle).toHaveText('Your Cart');
  }

  async verifyItemCount(expectedCount: number): Promise<void> {
    await expect(this.cartItems).toHaveCount(expectedCount);
  }

  async verifyItemInCart(itemName: string): Promise<void> {
    await expect(this.cartItemNames.filter({ hasText: itemName })).toBeVisible();
  }

  async removeItem(itemName: string): Promise<void> {
    const itemRow = this.page.locator(`[data-test="${itemName}-remove-button"]`);
    await itemRow.click();
  }

  async clickRemoveButton(itemIndex: number): Promise<void> {
    await this.removeButtons.nth(itemIndex).click();
  }

  async clickCheckout(): Promise<void> {
    await this.checkoutButton.click();
  }

  async clickContinueShopping(): Promise<void> {
    await this.continueShoppingButton.click();
  }

  async getItemPrice(itemName: string): Promise<number> {
    const priceText = await this.cartItemPrices.filter({ hasText: itemName }).textContent();
    return parseFloat(priceText.replace('$', ''));
  }

  async getTotalItems(): Promise<number> {
    return await this.cartItems.count();
  }

  async verifyCartIsEmpty(): Promise<void> {
    await expect(this.cartItems).toBeHidden();
    await expect(this.page.locator('[data-test="empty-cart"]')).toBeVisible();
  }

  async getCartTotal(): Promise<number> {
    const totalText = await this.totalPrice.textContent();
    return parseFloat(totalText.replace('$', ''));
  }
}