import { test as baseTest, Page, BrowserContext } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { ProductsPage } from '../pages/ProductsPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import * as fs from 'fs';
import * as path from 'path';

type credentials = {
  username: string;
  password: string;
};

type testUsers = {
  firstName: string;
  lastName: string;
  postalCode: string;
};

interface FixturePages {
  loginPage: LoginPage;
  productsPage: ProductsPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  credentials: credentials;
  testUsers: testUsers;
}

export const test = baseTest.extend<FixturePages>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  productsPage: async ({ page }, use) => {
    await use(new ProductsPage(page));
  },

  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },

  checkoutPage: async ({ page }, use) => {
    await use(new CheckoutPage(page));
  },

  credentials: async ({ }, use) => {
    const data = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'test-data', 'credentials.json'), 'utf-8'));
    await use(data.validUsers.standardUser);
  },

  testUsers: async ({ }, use) => {
    const data = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'test-data', 'credentials.json'), 'utf-8'));
    await use(data.testUsers);
  },
});

export { expect } from '@playwright/test';

export const taggedTest = test.extend({
  smoke: async ({ }, use) => {
    test.info().annotations.push({
      type: 'smoke',
      description: 'Smoke test',
    });
    await use();
  },
  regression: async ({ }, use) => {
    test.info().annotations.push({
      type: 'regression',
      description: 'Regression test',
    });
    await use();
  },
});