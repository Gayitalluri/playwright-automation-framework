import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { Helpers } from '../../utils/helpers';

test.describe('@smoke Login Tests', () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.goTo();
  });

  test('SUCCESS: Standard user can login successfully', async ({ page }) => {
    const testTag = '@smoke';
    console.log(`Running test with tag: ${testTag}`);

    await test.step('Login with standard user credentials', async () => {
      await loginPage.login('standard_user', 'secret_sauce');
    });

    await test.step('Verify successful login redirects to products page', async () => {
      await loginPage.verifySuccessfulLogin();
      await expect(page.locator('.title')).toHaveText('Products');
    });

    await test.step('Verify burger menu is visible', async () => {
      await expect(page.locator('#react-burger-menu-btn')).toBeVisible();
    });
  });

  test('FAILURE: Locked out user cannot login', async ({ page }) => {
    await loginPage.loginWithLockedOutUser();

    await test.step('Verify locked out error message is displayed', async () => {
      await loginPage.verifyLockedOutError();
    });

    await test.step('Verify user remains on login page', async () => {
      await expect(loginPage.errorMessage).toBeVisible();
    });
  });

  test('FAILURE: Invalid credentials show error', async ({ page }, testInfo) => {
    testInfo.annotations.push({
      type: 'negative-test',
      description: 'Test invalid login flow',
    });

    await loginPage.loginWithInvalidCredentials('wrong_user', 'wrong_password');

    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toContainText(/do not match/i);
  });

  test('FAILURE: Empty username shows validation error', async ({ page }) => {
    await loginPage.login('', 'secret_sauce');

    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toContainText(' Username ');
  });

  test('FAILURE: Empty password shows validation error', async ({ page }) => {
    await loginPage.login('standard_user', '');

    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toContainText(' Password ');
  });

  test('SUCCESS: Problem user login shows error but can proceed', async ({ page }) => {
    await loginPage.loginWithProblemUser();

    await expect(page.locator('.title')).toHaveText('Products');
    await expect(page.locator('img[alt="Sauce Labs Backpack"]')).toBeVisible();
  });
});

test.describe('@regression Login Security Tests', () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.goTo();
  });

  test('SECURITY: SQL injection attempt in username is blocked', async ({ page }) => {
    const sqlInjectionPayload = "admin' OR '1'='1";

    await loginPage.login(sqlInjectionPayload, 'anything');

    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).not.toHaveText(/Welcome/i);
  });

  test('SECURITY: XSS attempt in password is sanitized', async ({ page }) => {
    const xssPayload = '<script>alert("xss")</script>';

    await loginPage.login('standard_user', xssPayload);

    await expect(loginPage.errorMessage).toBeVisible();
    const pageContent = await page.content();
    expect(pageContent).not.toContain('<script>alert("xss")</script>');
  });

  test('SECURITY: Brute force - multiple failed logins show consistent errors', async ({ page }) => {
    for (let i = 0; i < 3; i++) {
      await loginPage.login('standard_user', `wrong_password_${i}`);
      await expect(loginPage.errorMessage).toBeVisible();
      await loginPage.resetFields();
    }
  });
});

test.describe('Data-Driven Login Tests', () => {
  const credentialsData = Helpers.parseJsonFile('test-data/credentials.json');
  const invalidUsers = (credentialsData.invalidUsers as Record<string, Record<string, string>>);

  Object.entries(invalidUsers).forEach(([name, userData]) => {
    test(`FAILURE: ${name} login fails with expected error`, async ({ page }) => {
      const loginPage = new LoginPage(page);
      await loginPage.goTo();

      const username = userData.username;
      const password = userData.password;

      await loginPage.login(username, password);

      await expect(loginPage.errorMessage).toBeVisible();
    });
  });
});