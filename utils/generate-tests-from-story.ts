/**
 * AI-Assisted Test Case Generator
 *
 * This script generates Playwright test cases from user story descriptions.
 * Usage: npx tsx utils/generate-tests-from-story.ts "user story text"
 */

import { writeFileSync } from 'fs';
import { join } from 'path';

interface GeneratedTestCase {
  description: string;
  preconditions: string[];
  testSteps: string[];
  expectedResults: string[];
  tags: string[];
}

const generateTestCaseFromStory = (userStory: string): GeneratedTestCase => {
  const storyLower = userStory.toLowerCase();
  const testCase: GeneratedTestCase = {
    description: userStory,
    preconditions: [],
    testSteps: [],
    expectedResults: [],
    tags: ['@generated'],
  };

  // Login-related stories
  if (storyLower.includes('login') || storyLower.includes('sign in') || storyLower.includes('authenticate')) {
    testCase.preconditions = ['User is on the login page', 'Application is accessible'];
    testCase.testSteps = [
      'Navigate to login page',
      'Enter valid username',
      'Enter valid password',
      'Click login button',
    ];
    testCase.expectedResults = ['User is redirected to dashboard', 'User session is established'];
    testCase.tags.push('@smoke', '@authentication');
  }

  // Search-related stories
  if (storyLower.includes('search') || storyLower.includes('find')) {
    testCase.preconditions = ['User is logged in', 'Product listing page is visible'];
    testCase.testSteps = [
      'Locate search input field',
      'Enter search query',
      'Submit search',
      'Verify search results',
    ];
    testCase.expectedResults = ['Search results are displayed', 'Results match the query'];
    testCase.tags.push('@search');
  }

  // Add to cart stories
  if (storyLower.includes('add to cart') || storyLower.includes('cart') || storyLower.includes('wishlist')) {
    testCase.preconditions = ['User is logged in', 'Product listing page is visible'];
    testCase.testSteps = [
      'Locate product to add',
      'Click add to cart button',
      'Verify item is added to cart',
      'Check cart badge updates',
    ];
    testCase.expectedResults = ['Product is added to cart', 'Cart badge reflects new count'];
    testCase.tags.push('@cart', '@regression');
  }

  // Checkout stories
  if (storyLower.includes('checkout') || storyLower.includes('purchase') || storyLower.includes('order')) {
    testCase.preconditions = ['User has items in cart', 'User is on checkout page'];
    testCase.testSteps = [
      'Verify cart contents',
      'Enter shipping information',
      'Submit order',
      'Verify confirmation',
    ];
    testCase.expectedResults = ['Order is placed successfully', 'Order confirmation is displayed'];
    testCase.tags.push('@checkout', '@regression');
  }

  // Validation/error case stories
  if (storyLower.includes('error') || storyLower.includes('validation') || storyLower.includes('invalid')) {
    testCase.preconditions = ['Form is displayed', 'No invalid data entered yet'];
    testCase.testSteps = [
      'Enter invalid data in field',
      'Attempt to submit form',
      'Verify error message is displayed',
    ];
    testCase.expectedResults = ['Error message is shown', 'Form is not submitted'];
    testCase.tags.push('@negative', '@validation');
  }

  // Security-related stories
  if (storyLower.includes('security') || storyLower.includes('unauthorized') || storyLower.includes('login') && storyLower.includes('failed')) {
    testCase.tags.push('@security');
  }

  return testCase;
};

const generatePlaywrightTest = (testCase: GeneratedTestCase, testName: string): string => {
  const tags = testCase.tags.join(' ');
  const steps = testCase.testSteps
    .map((step, i) => {
      return `    await test.step('${step}', async () => {
      // TODO: Implement step ${i + 1}
      await expect(page.locator('body')).toBeVisible();
    });`;
    })
    .join('\n\n');

  return `import { test, expect } from '@playwright/test';

test.describe('${tags} Generated Test: ${testName}', () => {
  test('${testName}', async ({ page }) => {
    // Preconditions
    ${testCase.preconditions.map((p) => `// - ${p}`).join('\n    ')}

    ${steps}

    // Expected Results
    ${testCase.expectedResults.map((r) => `// - ${r}`).join('\n    ')}
  });
});
`;
};

const main = () => {
  const args = process.argv.slice(2);

  if (args.length === 0) {
    console.log('Usage: npx tsx utils/generate-tests-from-story.ts "user story text" [test-name]');
    console.log('\nExample:');
    console.log('  npx tsx utils/generate-tests-from-story.ts "As a user I want to login with valid credentials"');
    console.log('  npx tsx utils/generate-tests-from-story.ts "Add product to cart" "AddBikeLightToCart"');
    process.exit(1);
  }

  const userStory = args[0];
  const testName = args[1] || `test-${Date.now()}`;

  console.log('='.repeat(60));
  console.log('AI Test Case Generator');
  console.log('='.repeat(60));
  console.log('\nUser Story:');
  console.log(userStory);
  console.log('\n' + '-'.repeat(60));

  const testCase = generateTestCaseFromStory(userStory);

  console.log('\nGenerated Test Case:');
  console.log('-'.repeat(60));
  console.log(`Description: ${testCase.description}`);
  console.log(`Tags: ${testCase.tags.join(' ')}`);
  console.log('\nPreconditions:');
  testCase.preconditions.forEach((p) => console.log(`  - ${p}`));
  console.log('\nTest Steps:');
  testCase.testSteps.forEach((s, i) => console.log(`  ${i + 1}. ${s}`));
  console.log('\nExpected Results:');
  testCase.expectedResults.forEach((e) => console.log(`  - ${e}`));

  const playwrightTest = generatePlaywrightTest(testCase, testName);

  const outputPath = join(process.cwd(), 'tests', 'generated', `${testName}.spec.ts`);

  console.log('\n' + '-'.repeat(60));
  console.log('\nGenerated Playwright Test Code:');
  console.log('-'.repeat(60));
  console.log(playwrightTest);

  console.log('\nTo save to file, run with write flag:');
  console.log(`  npx tsx utils/generate-tests-from-story.ts "${userStory}" "${testName}" --write`);

  if (process.argv.includes('--write')) {
    const fs = require('fs');
    const outputDir = join(process.cwd(), 'tests', 'generated');
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }
    writeFileSync(outputPath, playwrightTest);
    console.log(`\n✓ Test written to: ${outputPath}`);
  }
};

main();