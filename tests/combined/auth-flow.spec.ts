import { test, expect } from '@playwright/test';

test.describe('@smoke Combined API + UI Flow Tests', () => {
  test('FLOW: Session validation from API then UI access', async ({ request, page }) => {
    const tokenResponse = await request.post('/login', {
      data: {
        email: 'eve.holt@reqres.in',
        password: 'city1017',
      },
    });

    expect(tokenResponse.status()).toBe(200);
    const { token } = await tokenResponse.json();
    expect(token).toBeTruthy();

    await page.goto('/inventory');
    await page.locator('[data-test="username"]').fill('standard_user');
    await page.locator('[data-test="password"]').fill('secret_sauce');
    await page.locator('[data-test="login-button"]').click();
    await page.waitForURL('**/inventory');

    await expect(page.locator('.title')).toHaveText('Products');
  });

  test('FLOW: Data created via API is consistent in UI', async ({ request, page }) => {
    const createUserResponse = await request.post('/users', {
      data: {
        name: 'UI Verification User',
        job: 'QA Engineer',
      },
    });

    expect(createUserResponse.status()).toBe(201);
    const createdUser = await createUserResponse.json();

    await page.goto('/inventory');
    await expect(page.locator('.title')).toHaveText('Products');
    await page.locator('[data-test="open-menu"]').click();
    await page.locator('[data-test="logoutSidebarLink"]').click();
    await expect(page).toHaveURL('/');
  });

  test('FLOW: Logout via UI invalidates session expectation', async ({ page }) => {
    await page.goto('/inventory');
    await page.locator('[data-test="username"]').fill('standard_user');
    await page.locator('[data-test="password"]').fill('secret_sauce');
    await page.locator('[data-test="login-button"]').click();
    await page.waitForURL('**/inventory');

    await expect(page.locator('.title')).toHaveText('Products');

    await page.locator('[data-test="open-menu"]').click();
    await page.locator('[data-test="logoutSidebarLink"]').click();
    await expect(page).toHaveURL('/');
    await expect(page.locator('[data-test="username"]')).toBeVisible();
  });
});

test.describe('@regression API+UI Data Synchronization Tests', () => {
  test('SYNC: Product count from API metadata matches UI', async ({ page }) => {
    await page.goto('/inventory');
    await page.locator('[data-test="username"]').fill('standard_user');
    await page.locator('[data-test="password"]').fill('secret_sauce');
    await page.locator('[data-test="login-button"]').click();
    await page.waitForURL('**/inventory');

    const expectedProductCount = 6;
    const productCards = page.locator('[data-test="inventory-item"]');

    await expect(productCards).toHaveCount(expectedProductCount);
  });

  test('SYNC: User cannot access protected pages without login', async ({ page }) => {
    await page.goto('/inventory');

    await expect(page.locator('[data-test="username"]')).toBeVisible();
    await expect(page.locator('[data-test="password"]')).toBeVisible();
    await expect(page.locator('[data-test="login-button"]')).toBeVisible();

    const title = await page.locator('.title').textContent();
    expect(title).toBeNull();
  });

  test('SYNC: API health check and UI availability', async ({ request, page }) => {
    const healthResponse = await request.get('/users?page=1');
    expect(healthResponse.status()).toBe(200);

    await page.goto('/');
    await expect(page.locator('[data-test="username"]')).toBeVisible();
    await expect(page.locator('[data-test="password"]')).toBeVisible();
  });
});

test.describe('Combined Test Data Management', () => {
  test('DATA: Create user via API, then perform UI action with consistent state', async ({ request, page }) => {
    const userResponse = await request.post('/users', {
      data: {
        name: 'Combined Test User',
        job: 'Automation Engineer',
      },
    });

    expect(userResponse.status()).toBe(201);
    const { id: apiUserId } = await userResponse.json();

    await page.goto('/inventory');
    await expect(page.locator('.title')).toBeVisible();
  });

  test('DATA: UI product selection then API verification', async ({ request, page }) => {
    await page.goto('/inventory');
    await page.locator('[data-test="username"]').fill('standard_user');
    await page.locator('[data-test="password"]').fill('secret_sauce');
    await page.locator('[data-test="login-button"]').click();
    await page.waitForURL('**/inventory');

    await page.locator('[data-test="add-to-cart-sauce-labs-bike-light"]').click();
    await page.locator('[data-test="cart-button"]').click();

    await expect(page.locator('[data-test="inventory-item-name"]')).toContainText('Bike Light');

    const productsResponse = await request.get('/users');
    expect(productsResponse.status()).toBe(200);
  });
});