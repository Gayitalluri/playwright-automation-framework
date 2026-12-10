import fs from 'fs';
import path from 'path';

export class Helpers {
  static async wait(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  static generateRandomEmail(): string {
    const timestamp = Date.now();
    return `test_${timestamp}@example.com`;
  }

  static generateRandomString(length: number): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  static formatDate(date: Date = new Date()): string {
    return date.toISOString().split('T')[0];
  }

  static parseJsonFile(filePath: string): Record<string, unknown> {
    const absolutePath = path.isAbsolute(filePath) ? filePath : path.join(process.cwd(), filePath);
    const content = fs.readFileSync(absolutePath, 'utf-8');
    return JSON.parse(content);
  }

  static loadTestUserData(filePath: string): Record<string, unknown> {
    return this.parseJsonFile(filePath);
  }

  static loadCredentials(): Record<string, Record<string, string>> {
    return this.parseJsonFile('test-data/credentials.json').validUsers as Record<string, Record<string, string>>;
  }

  static calculateTotal(...prices: number[]): number {
    return prices.reduce((sum, price) => sum + price, 0);
  }

  static escapeHtml(text: string): string {
    const map: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;',
    };
    return text.replace(/[&<>"']/g, (m) => map[m]);
  }

  static truncateText(text: string, maxLength: number): string {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength - 3) + '...';
  }
}

export const generateTestCaseFromStory = (userStory: string): Record<string, unknown> => {
  const testCase: Record<string, unknown> = {};

  const storyLower = userStory.toLowerCase();

  if (storyLower.includes('login') || storyLower.includes('sign in')) {
    testCase.testSteps = ['Navigate to login page', 'Enter credentials', 'Click login', 'Verify successful login'];
  }

  if (storyLower.includes('search') || storyLower.includes('find')) {
    testCase.testSteps = ['Navigate to products page', 'Enter search query', 'Submit search', 'Verify results'];
  }

  if (storyLower.includes('add to cart') || storyLower.includes('cart')) {
    testCase.testSteps = ['Navigate to products', 'Select product', 'Add to cart', 'Verify cart update'];
  }

  if (storyLower.includes('checkout') || storyLower.includes('purchase')) {
    testCase.testSteps = ['Add items to cart', 'Proceed to checkout', 'Fill shipping info', 'Complete order'];
  }

  return testCase;
};