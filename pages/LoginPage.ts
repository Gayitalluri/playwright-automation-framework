import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly errorMessage: Locator;
  readonly lockedOutMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.usernameInput = page.locator('[data-test="username"]');
    this.passwordInput = page.locator('[data-test="password"]');
    this.loginButton = page.locator('[data-test="login-button"]');
    this.errorMessage = page.locator('[data-test="error"]');
    this.lockedOutMessage = page.locator('[data-test="error"]');
  }

  async goTo(): Promise<void> {
    await this.page.goto('/');
    await this.page.waitForLoadState('networkidle');
    await this.page.waitForSelector('[data-test="username"]', { timeout: 15_000 });
  }

  async login(username: string, password: string): Promise<void> {
    await this.waitForLoginForm();
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
    await this.page.waitForLoadState('networkidle');
    await this.page.waitForTimeout(500);
  }

  async waitForLoginForm(): Promise<void> {
    await this.page.waitForSelector('[data-test="username"]', { timeout: 15_000 });
  }

  async loginWithStandardUser(): Promise<void> {
    await this.login('standard_user', 'secret_sauce');
  }

  async loginWithLockedOutUser(): Promise<void> {
    await this.login('locked_out_user', 'secret_sauce');
  }

  async loginWithProblemUser(): Promise<void> {
    await this.login('problem_user', 'secret_sauce');
  }

  async loginWithPerformanceUser(): Promise<void> {
    await this.login('performance_sysuser', 'secret_sauce');
  }

  async loginWithInvalidCredentials(username: string = 'invalid_user', password: string = 'invalid_password'): Promise<void> {
    await this.login(username, password);
  }

  async verifySuccessfulLogin(): Promise<void> {
    await this.page.waitForURL(/\/inventory/, { timeout: 10_000 });
    await expect(this.page.locator('.title')).toHaveText('Products');
  }

  async verifyLoginError(expectedMessage: string): Promise<void> {
    await expect(this.errorMessage).toBeVisible();
    await expect(this.errorMessage).toHaveText(expectedMessage);
  }

  async verifyLockedOutError(): Promise<void> {
    await expect(this.errorMessage).toBeVisible();
    await expect(this.errorMessage).toContainText('locked out');
  }

  async verifyInvalidCredentialsError(): Promise<void> {
    await expect(this.errorMessage).toBeVisible();
    await expect(this.errorMessage).toContainText(/do not match/i);
  }

  async verifyLoginErrorContains(text: string): Promise<void> {
    await expect(this.errorMessage).toBeVisible();
    await expect(this.errorMessage).toContainText(text);
  }

  async resetFields(): Promise<void> {
    await this.usernameInput.fill('');
    await this.passwordInput.fill('');
  }
}