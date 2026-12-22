import { environment } from '@environment';
import { authService } from '../auth/auth.service';
export class ApiError extends Error {
  constructor(
    public status: number,
    public body: unknown,
  ) {
    super(`Request failed (${status})`);
  }
}
type RequestOptions = Omit<RequestInit, 'body'> & {
  body?: unknown;
  expectedSuccess?: { status: number; body: 'json' | 'empty' };
};
export class ApiService {
  constructor(
    private base: string,
    private token: () => Promise<string>,
    private fetcher: typeof fetch = (...args) => fetch(...args),
  ) {}
  async request<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const base = this.base.replace(/\/$/, '');
    if (
      !path.startsWith('/') ||
      path.startsWith('//') ||
      !new URL(base + path).href.startsWith(base + '/')
    )
      throw new Error('Invalid API path');
    const { body, expectedSuccess, ...rest } = options;
    const headers = {
      Authorization: `Bearer ${await this.token()}`,
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
    };
    const response = await this.fetcher(base + path, {
      ...rest,
      redirect: 'error',
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const text = await response.text();
    if (response.ok && expectedSuccess && (
      response.status !== expectedSuccess.status ||
      (expectedSuccess.body === 'empty' ? text !== '' : text === '')
    )) throw new Error('Unexpected successful response');
    let result: unknown;
    if (text) {
      try {
        result = JSON.parse(text);
      } catch {
        if (response.ok) throw new Error('Invalid response JSON');
        result = text;
      }
    }
    if (!response.ok) throw new ApiError(response.status, result);
    return result as T;
  }
}
export const apiService = new ApiService(environment.baseUrl, authService.token);
