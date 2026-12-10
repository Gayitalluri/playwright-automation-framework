import { test, expect } from '@playwright/test';

test.describe('@smoke API CRUD Tests', () => {
  let createdUserId: number;

  test.afterAll(async ({ request }) => {
    if (createdUserId) {
      await request.delete(`/users/${createdUserId}`);
    }
  });

  test('CREATE: User can be created successfully', async ({ request }) => {
    const response = await request.post('/users', {
      data: {
        name: 'Test User',
        job: 'QA Engineer',
      },
    });

    expect(response.status()).toBe(201);

    const body = await response.json();
    expect(body).toHaveProperty('id');
    expect(body).toHaveProperty('name', 'Test User');
    expect(body).toHaveProperty('job', 'QA Engineer');

    createdUserId = parseInt(body.id);
  });

  test('READ: Created user can be retrieved', async ({ request }) => {
    const createUserResponse = await request.post('/users', {
      data: {
        name: 'Read Test User',
        job: 'Tester',
      },
    });

    const userId = (await createUserResponse.json()).id;

    const getUserResponse = await request.get(`/users/${userId}`);
    expect(getUserResponse.status()).toBe(200);

    const body = await getUserResponse.json();
    expect(body).toHaveProperty('id', userId);
    expect(body).toHaveProperty('name', 'Read Test User');
  });

  test('UPDATE: User can be updated', async ({ request }) => {
    const createUserResponse = await request.post('/users', {
      data: {
        name: 'Update Test User',
        job: 'Developer',
      },
    });

    const userId = (await createUserResponse.json()).id;

    const updateResponse = await request.put(`/users/${userId}`, {
      data: {
        name: 'Updated User',
        job: 'Senior QA Engineer',
      },
    });

    expect(updateResponse.status()).toBe(200);

    const body = await updateResponse.json();
    expect(body).toHaveProperty('name', 'Updated User');
    expect(body).toHaveProperty('job', 'Senior QA Engineer');
  });

  test('DELETE: User can be deleted', async ({ request }) => {
    const createUserResponse = await request.post('/users', {
      data: {
        name: 'Delete Test User',
        job: 'Tester',
      },
    });

    const userId = (await createUserResponse.json()).id;

    const deleteResponse = await request.delete(`/users/${userId}`);
    expect(deleteResponse.status()).toBe(204);

    const getResponse = await request.get(`/users/${userId}`);
    expect(getResponse.status()).toBe(404);
  });
});

test.describe('@regression API Status Code Tests', () => {
  test('STATUS: GET users list returns 200', async ({ request }) => {
    const response = await request.get('/users');
    expect(response.status()).toBe(200);
  });

  test('STATUS: Single user GET returns 200', async ({ request }) => {
    const response = await request.get('/users/1');
    expect(response.status()).toBe(200);
  });

  test('STATUS: Non-existent user returns 404', async ({ request }) => {
    const response = await request.get('/users/999999');
    expect(response.status()).toBe(404);
  });

  test('STATUS: Create user returns 201', async ({ request }) => {
    const response = await request.post('/users', {
      data: { name: 'Status Test', job: 'Tester' },
    });
    expect(response.status()).toBe(201);
  });

  test('STATUS: Update user returns 200', async ({ request }) => {
    const createResponse = await request.post('/users', {
      data: { name: 'Update Status Test', job: 'Tester' },
    });
    const userId = (await createResponse.json()).id;

    const response = await request.put(`/users/${userId}`, {
      data: { name: 'Updated Name', job: 'Engineer' },
    });
    expect(response.status()).toBe(200);
  });

  test('STATUS: Delete user returns 204', async ({ request }) => {
    const createResponse = await request.post('/users', {
      data: { name: 'Delete Status Test', job: 'Tester' },
    });
    const userId = (await createResponse.json()).id;

    const response = await request.delete(`/users/${userId}`);
    expect(response.status()).toBe(204);
  });
});

test.describe('API Data Validation Tests', () => {
  test('DATA: User response has consistent data types', async ({ request }) => {
    const response = await request.get('/users/1');
    const body = await response.json();

    expect(typeof body.id).toBe('number');
    expect(typeof body.email).toBe('string');
    expect(typeof body.first_name).toBe('string');
    expect(typeof body.last_name).toBe('string');
    expect(typeof body.avatar).toBe('string');

    expect(body.email).toContain('@');
    expect(body.avatar).toMatch(/^https?:\/\/.+\.(jpg|png)$/);
  });

  test('DATA: Email format is valid', async ({ request }) => {
    const response = await request.get('/users');
    const body = await response.json();

    body.data.forEach((user: { email: string }) => {
      expect(user.email).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
    });
  });
});