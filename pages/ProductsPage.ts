import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class ProductsPage extends BasePage {
  readonly productCards: Locator;
  readonly productTitle: Locator;
  readonly cartButton: Locator;
  readonly burgerMenuButton: Locator;
  readonly logoutButton: Locator;
  readonly filterDropdown: Locator;
  readonly inventoryItem: Locator;

  constructor(page: Page) {
    super(page);
    this.productTitle = page.locator('.title');
    this.productCards = page.locator('[data-test="inventory-item"]');
    this.cartButton = page.locator('[data-test="cart-button"]');
    this.burgerMenuButton = page.locator('#react-burger-menu-btn');
    this.logoutButton = page.locator('[data-test="logoutSidebarLink"]');
    this.filterDropdown = page.locator('[data-test="product-sort-container"]');
    this.inventoryItem = page.locator('[data-test="inventory-item"]');
  }

  async verifyProductsPage(): Promise<void> {
    await expect(this.productTitle).toHaveText('Products');
    await expect(this.productCards).toHaveCount(6);
  }

  async loginAndNavigate(): Promise<void> {
    await this.page.goto('/');
    await this.page.waitForSelector('[data-test="username"]', { timeout: 10_000 });
    await this.page.locator('[data-test="username"]').fill('standard_user');
    await this.page.locator('[data-test="password"]').fill('secret_sauce');
    await this.page.locator('[data-test="login-button"]').click();
    await this.page.waitForURL('**/inventory');
    await this.page.waitForLoadState('networkidle');
  }

  async addBikeLightToCart(): Promise<void> {
    await this.page.locator('[data-test="add-to-cart-sauce-labs-bike-light"]').click();
  }

  async addBackpackToCart(): Promise<void> {
    await this.page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
  }

  async addTshirtToCart(): Promise<void> {
    await this.page.locator('[data-test="add-to-cart-sauce-labs-t-shirt"]').click();
  }

  async clickCartIcon(): Promise<void> {
    await this.cartButton.click();
  }

  async openBurgerMenu(): Promise<void> {
    await this.burgerMenuButton.click();
  }

  async logout(): Promise<void> {
    await this.openBurgerMenu();
    await this.page.locator('[data-test="logoutSidebarLink"]').click();
  }

  async sortProducts(option: string): Promise<void> {
    await this.filterDropdown.selectOption(option);
  }

  async verifyProductCount(count: number): Promise<void> {
    await expect(this.productCards).toHaveCount(count);
  }

  async verifyCartBadge(count: number): Promise<void> {
    if (count === 0) {
      await expect(this.page.locator('[data-test="cart-badge"]')).toBeHidden();
    } else {
      await expect(this.page.locator('[data-test="cart-badge"]')).toHaveText(count.toString());
    }
  }

  async getProductName(productIndex: number): Promise<string> {
    return await this.inventoryItem.nth(productIndex).locator('.inventory-item-name').textContent();
  }

  async getProductPrice(productIndex: number): Promise<number> {
    const priceText = await this.inventoryItem.nth(productIndex).locator('.inventory-item-price').textContent();
    return parseFloat(priceText.replace('$', ''));
  }

  async verifyLoggedInUser(): Promise<void> {
    await expect(this.page).toHaveURL(/\/inventory/);
    await expect(this.page.locator('.title')).toHaveText('Products');
  }
}