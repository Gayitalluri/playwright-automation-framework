import { APIRequestContext, APIResponse } from '@playwright/test';

export class ApiClient {
  private context: APIRequestContext;

  constructor(context: APIRequestContext) {
    this.context = context;
  }

  async get(endpoint: string): Promise<APIResponse> {
    return await this.context.get(endpoint);
  }

  async post(endpoint: string, data: unknown): Promise<APIResponse> {
    return await this.context.post(endpoint, { data });
  }

  async put(endpoint: string, data: unknown): Promise<APIResponse> {
    return await this.context.put(endpoint, { data });
  }

  async delete(endpoint: string): Promise<APIResponse> {
    return await this.context.delete(endpoint);
  }

  async getStatusCodes(endpoint: string): Promise<{ method: string; expected: number }[]> {
    return [];
  }

  async verifyResponseStatus(response: APIResponse, expectedStatus: number): Promise<void> {
    const actualStatus = response.status();
    if (actualStatus !== expectedStatus) {
      throw new Error(`Expected status ${expectedStatus}, got ${actualStatus}`);
    }
  }

  async verifyResponseJsonSchema(response: APIResponse, schema: unknown): Promise<void> {
    const body = await response.json();
    // Basic schema validation - in production use ajv or zod
    Object.keys(schema).forEach((key) => {
      if (!(key in body)) {
        throw new Error(`Missing required field: ${key}`);
      }
    });
  }

  async verifyResponseHeaders(response: APIResponse, expectedHeaders: Record<string, string>): Promise<void> {
    const headers = response.headers();
    Object.entries(expectedHeaders).forEach(([key, value]) => {
      if (headers[key.toLowerCase()] !== value) {
        throw new Error(`Header ${key} expected to be ${value}, got ${headers[key.toLowerCase()]}`);
      }
    });
  }

  async verifyResponseBodyContains(response: APIResponse, expectedProperties: string[]): Promise<void> {
    const body = await response.json();
    expectedProperties.forEach((prop) => {
      if (!(prop in body)) {
        throw new Error(`Response body missing property: ${prop}`);
      }
    });
  }
}

export const createApiClient = (context: APIRequestContext): ApiClient => {
  return new ApiClient(context);
};