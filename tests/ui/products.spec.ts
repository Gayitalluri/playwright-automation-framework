import { test, expect } from '@playwright/test';
import { ProductsPage } from '../../pages/ProductsPage';
import { CartPage } from '../../pages/CartPage';
import { Helpers } from '../../utils/helpers';

test.describe('@smoke Products Tests', () => {
  let productsPage: ProductsPage;
  let cartPage: CartPage;

  test.beforeEach(async ({ page }) => {
    productsPage = new ProductsPage(page);
    cartPage = new CartPage(page);

    await page.goto('/inventory');
    await page.locator('[data-test="username"]').fill('standard_user');
    await page.locator('[data-test="password"]').fill('secret_sauce');
    await page.locator('[data-test="login-button"]').click();
    await page.waitForURL('**/inventory');
  });

  test('SUCCESS: Products page loads with all items', async () => {
    await productsPage.verifyProductsPage();
    await productsPage.verifyProductCount(6);
  });

  test('SUCCESS: Add single product to cart', async () => {
    const initialCartCount = await productsPage.page.locator('[data-test="cart-badge"]').count();

    await productsPage.addBikeLightToCart();

    const badge = productsPage.page.locator('[data-test="cart-badge"]');
    await expect(badge).toBeVisible();
    await expect(badge).toHaveText('1');
  });

  test('SUCCESS: Add multiple products to cart', async () => {
    await productsPage.addBikeLightToCart();
    await productsPage.addBackpackToCart();

    const badge = productsPage.page.locator('[data-test="cart-badge"]');
    await expect(badge).toBeVisible();
    await expect(badge).toHaveText('2');
  });

  test('SUCCESS: Cart badge updates correctly', async () => {
    await productsPage.page.locator('[data-test="add-to-cart-sauce-labs-bike-light"]').click();
    await productsPage.page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();

    await productsPage.cartButton.click();

    await cartPage.verifyItemCount(2);
  });

  test('SUCCESS: Remove product from cart', async () => {
    await productsPage.addBikeLightToCart();
    await productsPage.clickCartIcon();
    await cartPage.removeItem('Sauce Labs Bike Light');
    await cartPage.verifyCartIsEmpty();
  });

  test('SUCCESS: Sort products by price (low to high)', async () => {
    await productsPage.sortProducts('price_low_to_high');

    const prices = await productsPage.page.locator('.inventory-itemPrice').allTextContents();
    const numericPrices = prices.map((p) => parseFloat(p.replace('$', '')));

    for (let i = 0; i < numericPrices.length - 1; i++) {
      expect(numericPrices[i]).toBeLessThanOrEqual(numericPrices[i + 1]);
    }
  });

  test('SUCCESS: Sort products by name (A to Z)', async () => {
    await productsPage.sortProducts('name_a_to_z');

    const names = await productsPage.page.locator('.inventory-itemName').allTextContents();
    const sortedNames = [...names].sort();

    expect(names).toEqual(sortedNames);
  });

  test('FAILURE: Product without image loads correctly', async () => {
    await productsPage.page.locator('[data-test="product-sort-container"]').selectOption('price_low_to_high');

    await expect(productsPage.page.locator('.inventory-item img[src=""]')).toBeHidden();
  });
});

test.describe('@regression Cart Tests', () => {
  let productsPage: ProductsPage;
  let cartPage: CartPage;

  test.beforeEach(async ({ page }) => {
    productsPage = new ProductsPage(page);
    cartPage = new CartPage(page);

    await page.goto('/inventory');
    await page.locator('[data-test="username"]').fill('standard_user');
    await page.locator('[data-test="password"]').fill('secret_sauce');
    await page.locator('[data-test="login-button"]').click();
    await page.waitForURL('**/inventory');
  });

  test('SUCCESS: Continue shopping returns to products page', async () => {
    await productsPage.addBikeLightToCart();
    await productsPage.clickCartIcon();
    await cartPage.clickContinueShopping();

    await productsPage.verifyProductsPage();
  });

  test('SUCCESS: Checkout button navigates to checkout', async () => {
    await productsPage.addBikeLightToCart();
    await productsPage.clickCartIcon();
    await cartPage.clickCheckout();

    await expect(productsPage.page).toHaveURL('/checkout-info');
  });

  test('SUCCESS: Multiple items have correct total', async () => {
    await productsPage.addBikeLightToCart();
    await productsPage.addBackpackToCart();
    await productsPage.clickCartIcon();

    const total = await cartPage.getCartTotal();
    expect(total).toBeCloseTo(39.98);
  });

  test('SUCCESS: Cart displays correct item quantities', async () => {
    await productsPage.addBikeLightToCart();
    await productsPage.addBikeLightToCart();

    await productsPage.clickCartIcon();
    await cartPage.verifyItemCount(1);
  });
});

test.describe('Visual Regression Tests', () => {
  let productsPage: ProductsPage;

  test.beforeEach(async ({ page }) => {
    productsPage = new ProductsPage(page);
    await page.goto('/inventory');
    await page.locator('[data-test="username"]').fill('standard_user');
    await page.locator('[data-test="password"]').fill('secret_sauce');
    await page.locator('[data-test="login-button"]').click();
    await page.waitForURL('**/inventory');
  });

  test('VISUAL: Products page header matches baseline', async ({ page }) => {
    await expect(page.locator('.title')).toHaveText('Products');
    await expect(page.locator('.title')).toBeVisible();
  });

  test('VISUAL: Cart icon is in correct position', async ({ page }) => {
    const cartIcon = page.locator('[data-test="cart-button"]');
    await expect(cartIcon).toBeVisible();
    await expect(cartIcon).toHaveCSS('position', 'relative');
  });

  test('VISUAL: Product cards display correctly', async ({ page }) => {
    const firstProduct = page.locator('.inventory-item').first();
    await expect(firstProduct).toBeVisible();
    await expect(firstProduct.locator('.inventory-item-name')).toBeVisible();
    await expect(firstProduct.locator('.inventory-item-price')).toBeVisible();
  });
});

test.describe('Accessibility Tests', () => {
  let productsPage: ProductsPage;

  test.beforeEach(async ({ page }) => {
    productsPage = new ProductsPage(page);
    await page.goto('/inventory');
    await page.locator('[data-test="username"]').fill('standard_user');
    await page.locator('[data-test="password"]').fill('secret_sauce');
    await page.locator('[data-test="login-button"]').click();
    await page.waitForURL('**/inventory');
  });

  test('ACCESSIBILITY: Main navigation has proper landmarks', async ({ page }) => {
    await expect(page.locator('header')).toBeVisible();
    await expect(page.locator('main')).toBeVisible();
    await expect(page.locator('.inventory_list')).toBeVisible();
  });

  test('ACCESSIBILITY: Product images have alt text', async ({ page }) => {
    const images = await page.locator('.inventory-item img').all();
    for (const img of images) {
      const alt = await img.getAttribute('alt');
      expect(alt).toBeTruthy();
      expect(alt).not.toBe('');
    }
  });

  test('ACCESSIBILITY: Buttons are focusable', async ({ page }) => {
    await page.locator('[data-test="open-menu"]').focus();
    await expect(page.locator('[data-test="open-menu"]')).toBeFocused();
  });

  test('ACCESSIBILITY: Forms have proper labels', async ({ page }) => {
    await page.goto('/');
    const usernameInput = page.locator('[data-test="username"]');
    const passwordInput = page.locator('[data-test="password"]');

    await expect(usernameInput).toHaveAttribute('id');
    await expect(passwordInput).toHaveAttribute('id');
  });
});