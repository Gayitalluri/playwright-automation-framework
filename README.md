# Playwright Automation Framework

A portfolio-grade E2E testing framework for modern web applications, built with Playwright and TypeScript.

[![CI](https://github.com/your-username/playwright-automation-framework/actions/workflows/ci.yml/badge.svg)](https://github.com/your-username/playwright-automation-framework/actions)

## Overview

This framework is designed to showcase professional-grade test automation skills. It follows industry best practices including Page Object Model (POM), data-driven testing, and comprehensive reporting.

## Table of Contents

- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Features](#features)
- [Setup](#setup)
- [Running Tests](#running-tests)
- [Project Structure](#project-structure)
- [CI/CD](#cicd)
- [What I'd Improve Next](#what-id-improve-next)

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Test Execution                           │
├─────────────────────────────────────────────────────────────────┤
│  Playwright Test Runner  │  Reporter (HTML/Allure)              │
├─────────────────────────────────────────────────────────────────┤
│                    Page Object Model (POM)                      │
│  LoginPage │ ProductsPage │ CartPage │ CheckoutPage │ BasePage   │
├─────────────────────────────────────────────────────────────────┤
│                      Test Layers                                 │
│  UI Tests │ API Tests │ Combined Flows │ Data-Driven │ Negative  │
├─────────────────────────────────────────────────────────────────┤
│                  Test Data & Fixtures                          │
│  credentials.json │ api-users.json │ users.json │ helpers.ts   │
├─────────────────────────────────────────────────────────────────┤
│                    Configuration                                 │
│  playwright.config.ts │ .env │ tsconfig.json                      │
└─────────────────────────────────────────────────────────────────┘
```

## Tech Stack

| Category | Technology |
|----------|------------|
| Test Runner | Playwright Test v1.65+ |
| Language | TypeScript |
| Assertion | Playwright Expect |
| Reporting | HTML Report, Allure Reports |
| CI/CD | GitHub Actions |
| Container | Docker |
| Accessibility | axe-core |
| Visual Testing | Playwright Screenshot Comparison |

## Features

### ✅ UI Testing
- **Login Flow Tests**: Valid/invalid credentials, locked-out users
- **Negative Cases**: Empty fields, SQL injection, XSS attempts
- **Security Tests**: Brute force detection, input sanitization
- **Cross-browser**: Chromium, Firefox, WebKit
- **Mobile Viewport**: Pixel 5 simulation

### ✅ API Testing
- **REST API Tests**: GET, POST, PUT, DELETE operations
- **Schema Validation**: Response structure validation
- **Status Code Assertions**: Proper HTTP code verification
- **Request Context**: Reusable API client

### ✅ Combined Testing
- **API + UI Flows**: Session validation, data consistency checks
- **State Synchronization**: Verify UI reflects API state

### ✅ Advanced Features
- **Visual Regression**: Screenshot comparison
- **Accessibility**: axe-core integration
- **Parallel Execution**: Configurable workers
- **Automatic Retries**: Flaky test mitigation
- **Tracing & Video**: Debugging artifacts on failure

### ✅ Test Organization
- **Tagged Suites**: `@smoke`, `@regression`, `@security`
- **Data-Driven**: External JSON test data
- **Environment Config**: `.env` file support

## Setup

### Prerequisites
- Node.js 20.x or higher
- npm 10.x or higher

### Installation

```bash
# Clone the repository
git clone https://github.com/your-username/playwright-automation-framework.git
cd playwright-automation-framework

# Install dependencies
npm ci

# Install Playwright browsers
npx playwright install

# OR install all browsers
npx playwright install chromium firefox webkit
```

### Environment Configuration

```bash
# Copy the example env file
cp .env.example .env

# Update values in .env
BASE_URL=https://www.saucedemo.com
SAUCE_USERNAME=standard_user
SAUCE_PASSWORD=secret_sauce
```

## Running Tests

### Interactive mode (UI Test Runner)
```bash
npm run test:ui
```

### Headless mode (all projects)
```bash
npm test
```

### Specific browsers
```bash
npm run test:chromium
npm run test:firefox
npm run test:webkit
npm run test:mobile
```

### Specific test tags
```bash
npm run test:smoke          # Runs only @smoke tagged tests
npm run test:regression     # Runs @regression tagged tests
```

### Specific test file
```bash
npx playwright test tests/ui/login.spec.ts
```

### Debug mode
```bash
npx playwright test --debug
```

### Generate HTML report
```bash
npx playwright show-report
```

### Allure report
```bash
# Generate Allure report
npm run allure:generate

# Open Allure report
npm run allure:open
```

## Project Structure

```
playwright-automation-framework/
├── .github/
│   └── workflows/
│       └── ci.yml              # GitHub Actions workflow
├── .playwright/
│   └── report/                 # Generated reports
├── tests/
│   ├── ui/                     # UI test files
│   │   ├── login.spec.ts
│   │   ├── products.spec.ts
│   │   ├── checkout.spec.ts
│   │   └── negative-cases.spec.ts
│   ├── api/                    # API test files
│   │   ├── auth.spec.ts
│   │   └── crud.spec.ts
│   └── combined/               # API+UI flow tests
│       └── auth-flow.spec.ts
├── pages/                      # Page Object Model classes
│   ├── BasePage.ts
│   ├── LoginPage.ts
│   ├── ProductsPage.ts
│   ├── CartPage.ts
│   └── CheckoutPage.ts
├── fixtures/                   # Test fixtures & helpers
│   ├── test-fixtures.ts
│   └── api-fixtures.ts
├── utils/                      # Utility functions
│   ├── api-client.ts
│   ├── helpers.ts
│   └── generate-tests-from-story.ts  # AI-assisted test generation
├── test-data/                  # JSON/CSV test data
│   ├── credentials.json
│   ├── products.json
│   └── api-users.json
├── .env                        # Environment config
├── Dockerfile                  # Container deployment
├── playwright.config.ts        # Playwright configuration
├── package.json
├── tsconfig.json
└── README.md
```

## CI/CD

The framework includes a complete GitHub Actions workflow that:

1. **Security Scan**: Runs `npm audit` to check for vulnerabilities
2. **UI Tests**: Runs smoke tests across multiple browsers
3. **API Tests**: Validates REST API endpoints
4. **Report Generation**: Creates HTML and Allure reports
5. **Artifact Publishing**: Uploads reports as workflow artifacts

### Required GitHub Secrets

No secrets are required for this public demo project. For private projects with real APIs:

| Secret Name | Description |
|-------------|-------------|
| `API_KEY` | API authentication key |
| `BASE_URL` | Base URL for the application |

### Badges

Add these badges to your README for CI status:

```markdown
[![CI](https://github.com/your-username/playwright-automation-framework/actions/workflows/ci.yml/badge.svg)](https://github.com/your-username/playwright-automation-framework/actions)
[![Playwright](https://img.shields.io/badge/Playwright-1.65.2-brightgreen.svg)](https://playwright.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-blue.svg)](https://www.typescriptlang.org/)
```

## Docker Usage

```bash
# Build the Docker image
docker build -t playwright-framework .

# Run tests in container
docker run --rm -it playwright-framework
```

## What I'd Improve Next

1. **Visual Regression Testing**: Integrate with Percy or Applitools for AI-powered visual diffs
2. **Performance Testing**: Add k6 integration for API load testing
3. **Contract Testing**: Add Pact for API contract verification
4. **Test Data Management**: Integrate with Dockerized test database
5. **Mobile Testing**: Add Appium for real mobile device testing
6. **API Documentation**: Generate OpenAPI spec from tests
7. **Accessibility Reporting**: Use Pa11y for WCAG compliance
8. **Code Generation**: AI-powered test case generation from requirements

## Interview Talking Points

See [Interview-Talking-Points.md](Interview-Talking-Points.md) for 10 common interview questions and strong answers.

## Resume Impact

See [Resume-Bullets.md](Resume-Bullets.md) for resume bullet points that highlight your automation expertise.

## License

This project is for portfolio/demo purposes. Feel free to fork and use as a template for your own projects.

---
🤖 Generated with [Claude Code](https://claude.com/claude-code)