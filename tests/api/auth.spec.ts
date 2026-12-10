import { test, expect } from '@playwright/test';
import { Helpers } from '../../utils/helpers';

test.describe('@smoke API Authentication Tests', () => {
  const apiConfig = Helpers.parseJsonFile('test-data/api-users.json');

  test('SUCCESS: User registration returns 200 status', async ({ request }) => {
    const response = await request.post('/register', {
      data: {
        email: 'eve.holt@reqres.in',
        password: 'password123',
      },
    });

    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body).toHaveProperty('id');
    expect(body).toHaveProperty('token');
  });

  test('SUCCESS: User login with valid credentials', async ({ request }) => {
    const response = await request.post('/login', {
      data: {
        email: apiConfig.reqres.validEmail,
        password: apiConfig.reqres.validPassword,
      },
    });

    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body).toHaveProperty('token');
  });

  test('FAILURE: Login with missing password returns 400', async ({ request }) => {
    const response = await request.post('/login', {
      data: {
        email: 'test@example.com',
      },
    });

    expect(response.status()).toBe(400);
  });

  test('FAILURE: Registration with invalid email returns 400', async ({ request }) => {
    const response = await request.post('/register', {
      data: {
        email: 'invalid-email',
        password: 'password123',
      },
    });

    expect(response.status()).toBe(400);
  });
});

test.describe('@regression API Schema Validation Tests', () => {
  test('SCHEMA: User response contains expected properties', async ({ request }) => {
    const response = await request.get('/users/7');

    expect(response.status()).toBe(200);

    const body = await response.json();

    const expectedProperties = ['id', 'email', 'first_name', 'last_name', 'avatar'];

    expectedProperties.forEach((prop) => {
      expect(body).toHaveProperty(prop);
    });

    expect(body.id).toBe(7);
    expect(body.email).toBe('eve.holt@reqres.in');
    expect(body.first_name).toBe('Eve');
    expect(body.last_name).toBe('Holt');
  });

  test('SCHEMA: Paginated users list has correct structure', async ({ request }) => {
    const response = await request.get('/users?page=2');

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(body).toHaveProperty('page');
    expect(body).toHaveProperty('per_page');
    expect(body).toHaveProperty('total');
    expect(body).toHaveProperty('total_pages');
    expect(body).toHaveProperty('data');

    expect(Array.isArray(body.data)).toBe(true);
    expect(body.data.length).toBeGreaterThan(0);

    const firstUser = body.data[0];
    expect(firstUser).toHaveProperty('id');
    expect(firstUser).toHaveProperty('email');
    expect(firstUser).toHaveProperty('first_name');
    expect(firstUser).toHaveProperty('last_name');
    expect(firstUser).toHaveProperty('avatar');
  });
});

test.describe('API Headers Validation Tests', () => {
  test('HEADERS: API returns correct content-type', async ({ request }) => {
    const response = await request.get('/users/2');

    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/json');
  });

  test('HEADERS: Unsupported media type returns 401', async ({ request }) => {
    const response = await request.get('/users', {
      headers: {
        'x-api-key': 'invalid-key',
      },
    });

    expect(response.status()).toBe(401);
  });
});