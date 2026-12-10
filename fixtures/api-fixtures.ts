import { test as apiTest, request, APIRequestContext } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

interface ApiConfig {
  baseUrl: string;
  endpoints: {
    users: string;
    register: string;
    login: string;
    user: string;
  };
}

interface TestApiKeyContext {
  apiKey: string;
}

export const apiTest = apiTest.extend<TestApiKeyContext>({
  apiKey: ['', { scope: 'test' }],
});

export const apiRequestContext = apiTest.extend<{
  apiContext: APIRequestContext;
}>({
  apiContext: async ({ request }, use) => {
    const data = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'test-data', 'api-users.json'), 'utf-8'));
    const config: ApiConfig = data.reqres;

    const apiContext = await request.newContext({
      baseURL: config.baseUrl,
     _extraHTTPHeaders: {
        'Content-Type': 'application/json',
        'x-api-key': 'reqres_v2_token_5b61bd3c31b6c8a2e54b98d8',
      },
    });

    await use(apiContext);
    await apiContext.dispose();
  },
});

export { request } from '@playwright/test';