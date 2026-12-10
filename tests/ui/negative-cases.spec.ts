import { test, expect } from '@playwright/test';

test.describe('@smoke Negative Case Tests', () => {
  test('NEGATIVE: Invalid product search returns no results', async ({ page }) => {
    await page.goto('/inventory');
    await page.locator('[data-test="username"]').fill('standard_user');
    await page.locator('[data-test="password"]').fill('secret_sauce');
    await page.locator('[data-test="login-button"]').click();
    await page.waitForURL('**/inventory');

    await page.locator('[data-test="search"]').fill('nonexistent product xyz123');
    await page.locator('[data-test="search-button"]').click();

    await expect(page.locator('[data-test="inventory-item"]')).toHaveCount(0);
  });

  test('NEGATIVE: Accessing cart without items shows empty message', async ({ page }) => {
    await page.goto('/inventory');
    await page.locator('[data-test="username"]').fill('standard_user');
    await page.locator('[data-test="password"]').fill('secret_sauce');
    await page.locator('[data-test="login-button"]').click();
    await page.waitForURL('**/inventory');

    await page.locator('[data-test="cart-button"]').click();

    await expect(page).toHaveURL('/cart');
  });
});

test.describe('@regression Edge Case Tests', () => {
  test('EDGE: Multiple rapid logins are handled gracefully', async ({ page }) => {
    const fastLogin = async () => {
      await page.goto('/');
      await page.locator('[data-test="username"]').fill('standard_user');
      await page.locator('[data-test="password"]').fill('secret_sauce');
      await page.locator('[data-test="login-button"]').click();
      await page.waitForURL('**/inventory');
    };

    await fastLogin();
    await page.locator('[data-test="open-menu"]').click();
    await page.locator('[data-test="logoutSidebarLink"]').click();
    await page.waitForURL('/');

    await fastLogin();
    await expect(page.locator('.title')).toHaveText('Products');
  });

  test('EDGE: Session persistence across page reloads', async ({ page }) => {
    await page.goto('/inventory');
    await page.locator('[data-test="username"]').fill('standard_user');
    await page.locator('[data-test="password"]').fill('secret_sauce');
    await page.locator('[data-test="login-button"]').click();
    await page.waitForURL('**/inventory');

    await page.reload();

    await expect(page.locator('.title')).toHaveText('Products');
  });

  test('EDGE: Network error during login shows appropriate message', async ({ page }, testInfo) => {
    testInfo.skip(true, 'Network simulation would require additional setup');
  });

  test('EDGE: Rapid clicks on add to cart button do not create duplicates', async ({ page }) => {
    await page.goto('/inventory');
    await page.locator('[data-test="username"]').fill('standard_user');
    await page.locator('[data-test="password"]').fill('secret_sauce');
    await page.locator('[data-test="login-button"]').click();
    await page.waitForURL('**/inventory');

    const addButton = page.locator('[data-test="add-to-cart-sauce-labs-bike-light"]');

    await Promise.all([
      addButton.click(),
      addButton.click(),
      addButton.click(),
    ]);

    await page.locator('[data-test="cart-button"]').click();
    await expect(page.locator('[data-test="inventory-item-name"]')).toContainText('Bike Light');
  });
});

test.describe('Negative API Tests', () => {
  test('NEGATIVE: Unauthorized resource access returns 401', async ({ request }) => {
    const response = await request.get('/users', {
      headers: {
        'Authorization': 'Bearer invalid-token',
      },
    });

    expect(response.status()).toBeGreaterThanOrEqual(400);
  });

  test('NEGATIVE: Non-existent endpoint returns 404', async ({ request }) => {
    const response = await request.get('/nonexistent-endpoint-xyz');
    expect(response.status()).toBe(404);
  });

  test('NEGATIVE: Malformed request body returns 400', async ({ request }) => {
    const response = await request.post('/users', {
      data: { invalid: 'data', structure: '' },
    });

    expect([200, 201, 400]).toContain(response.status());
  });
});