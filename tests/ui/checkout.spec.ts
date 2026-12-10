import { test, expect } from '@playwright/test';
import { ProductsPage } from '../../pages/ProductsPage';
import { CartPage } from '../../pages/CartPage';
import { CheckoutPage } from '../../pages/CheckoutPage';
import { Helpers } from '../../utils/helpers';

test.describe('@smoke Checkout Tests', () => {
  let productsPage: ProductsPage;
  let cartPage: CartPage;
  let checkoutPage: CheckoutPage;

  test.beforeEach(async ({ page }) => {
    productsPage = new ProductsPage(page);
    cartPage = new CartPage(page);
    checkoutPage = new CheckoutPage(page);

    await page.goto('/inventory');
    await page.locator('[data-test="username"]').fill('standard_user');
    await page.locator('[data-test="password"]').fill('secret_sauce');
    await page.locator('[data-test="login-button"]').click();
    await page.waitForURL('**/inventory');
  });

  test('SUCCESS: Complete full checkout flow', async () => {
    await test.step('Add items to cart', async () => {
      await productsPage.addBikeLightToCart();
      await productsPage.addBackpackToCart();
    });

    await test.step('Proceed to checkout', async () => {
      await productsPage.clickCartIcon();
      await cartPage.verifyItemCount(2);
      await cartPage.clickCheckout();
    });

    await test.step('Fill checkout information', async () => {
      await checkoutPage.verifyCheckoutPage();
      await checkoutPage.fillValidCheckoutInfo();
      await checkoutPage.clickContinue();
    });

    await test.step('Verify order overview', async () => {
      await checkoutPage.verifyOverviewPage();
    });

    await test.step('Complete purchase', async () => {
      await checkoutPage.clickFinish();
      await checkoutPage.verifyOrderComplete();
      await checkoutPage.verifyOrderNumber();
    });
  });

  test('SUCCESS: Cancel checkout returns to cart', async () => {
    await productsPage.addBikeLightToCart();
    await productsPage.clickCartIcon();
    await cartPage.clickCheckout();
    await checkoutPage.clickCancel();

    await productsPage.page.locator('[data-test="username"]').fill('standard_user');
    await productsPage.page.locator('[data-test="password"]').fill('secret_sauce');
    await productsPage.page.locator('[data-test="login-button"]').click();
    await productsPage.page.waitForURL('**/inventory');
  });
});

test.describe('@regression Checkout Validation Tests', () => {
  let checkoutPage: CheckoutPage;
  let cartPage: CartPage;

  test.beforeEach(async ({ page }) => {
    checkoutPage = new CheckoutPage(page);
    cartPage = new CartPage(page);

    await page.goto('/inventory');
    await page.locator('[data-test="username"]').fill('standard_user');
    await page.locator('[data-test="password"]').fill('secret_sauce');
    await page.locator('[data-test="login-button"]').click();
    await page.waitForURL('**/inventory');

    await page.locator('[data-test="add-to-cart-sauce-labs-bike-light"]').click();
    await page.locator('[data-test="cart-button"]').click();
    await cartPage.clickCheckout();
  });

  test('FAILURE: Empty first name shows error', async () => {
    await checkoutPage.fillCheckoutInfo('', 'Doe', '12345');
    await checkoutPage.clickContinue();

    await checkoutPage.verifyFirstNameError();
  });

  test('FAILURE: Empty last name shows error', async () => {
    await checkoutPage.fillCheckoutInfo('John', '', '12345');
    await checkoutPage.clickContinue();

    await checkoutPage.verifyLastNameError();
  });

  test('FAILURE: Empty postal code shows error', async () => {
    await checkoutPage.fillCheckoutInfo('John', 'Doe', '');
    await checkoutPage.clickContinue();

    await checkoutPage.verifyPostalCodeError();
  });

  test('FAILURE: All fields empty shows multiple errors', async () => {
    await checkoutPage.fillCheckoutInfo('', '', '');
    await checkoutPage.clickContinue();

    await checkoutPage.verifyFirstNameError();
    await checkoutPage.verifyLastNameError();
    await checkoutPage.verifyPostalCodeError();
  });
});

test.describe('Data-Driven Checkout Tests', () => {
  const userData = Helpers.parseJsonFile('test-data/credentials.json').testUsers as {
    firstName: string;
    lastName: string;
    postalCode: string;
  };

  test('SUCCESS: Checkout with test user data', async ({ page }) => {
    const checkoutPage = new CheckoutPage(page);

    await page.goto('/inventory');
    await page.locator('[data-test="username"]').fill('standard_user');
    await page.locator('[data-test="password"]').fill('secret_sauce');
    await page.locator('[data-test="login-button"]').click();
    await page.waitForURL('**/inventory');

    await page.locator('[data-test="add-to-cart-sauce-labs-bike-light"]').click();
    await page.locator('[data-test="cart-button"]').click();
    await page.locator('[data-test="checkout"]').click();

    await checkoutPage.fillCheckoutInfo(userData.firstName, userData.lastName, userData.postalCode);
    await checkoutPage.verifyOverviewPage();
  });

  test('FAILURE: Invalid postal code format is accepted', async ({ page }) => {
    const checkoutPage = new CheckoutPage(page);

    await page.goto('/inventory');
    await page.locator('[data-test="username"]').fill('standard_user');
    await page.locator('[data-test="password"]').fill('secret_sauce');
    await page.locator('[data-test="login-button"]').click();
    await page.waitForURL('**/inventory');

    await page.locator('[data-test="add-to-cart-sauce-labs-bike-light"]').click();
    await page.locator('[data-test="cart-button"]').click();
    await page.locator('[data-test="checkout"]').click();

    await checkoutPage.fillCheckoutInfo('John', 'Doe', 'ABC123');
    await checkoutPage.verifyOverviewPage();
  });
});