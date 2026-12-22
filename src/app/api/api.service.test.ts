import { describe, it, expect, vi } from 'vitest';
import { ApiService, ApiError } from './api.service';

describe('authenticated API', () => {
  it('waits for the token and sets JSON headers on configured requests', async () => {
    let resolveToken!: (token: string) => void;
    const token = new Promise<string>((resolve) => {
      resolveToken = resolve;
    });
    const fetcher = vi.fn(async () => new Response('', { status: 200 }));
    const api = new ApiService('http://api.test', () => token, fetcher);
    const result = api.request('/characters/a', { method: 'PATCH', body: { beats: 1 } });
    expect(fetcher).not.toHaveBeenCalled();
    resolveToken('current');
    await expect(result).resolves.toBeUndefined();
    expect(fetcher).toHaveBeenCalledWith(
      'http://api.test/characters/a',
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: 'Bearer current',
          'Content-Type': 'application/json',
        }),
        body: '{"beats":1}',
      }),
    );
    await expect(api.request('https://foreign.test/')).rejects.toThrow();
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
  it('reads JSON and preserves rejected response status and body', async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(new Response('[1]'))
      .mockResolvedValueOnce(new Response('{"rejected":[1]}', { status: 400 }));
    const api = new ApiService('http://api.test', async () => 'token', fetcher);
    await expect(api.request('/characters')).resolves.toEqual([1]);
    await expect(api.request('/characters')).rejects.toMatchObject({
      status: 400,
      body: { rejected: [1] },
    } satisfies Partial<ApiError>);
  });
});
it('gets current token for each call, preserves abort signal and rejects outside configured base', async () => {
  const token = vi.fn().mockResolvedValueOnce('first').mockResolvedValueOnce('second');
  const fetcher = vi.fn(async () => new Response('{}'));
  const api = new ApiService('http://api.test/v1', token, fetcher);
  const controller = new AbortController();
  await api.request('/characters', { signal: controller.signal });
  await api.request('/characters');
  expect(fetcher.mock.calls).toHaveLength(2);
  expect(fetcher).toHaveBeenNthCalledWith(
    1,
    'http://api.test/v1/characters',
    expect.objectContaining({
      signal: controller.signal,
      headers: { Authorization: 'Bearer first' },
    }),
  );
  expect(fetcher).toHaveBeenNthCalledWith(
    2,
    'http://api.test/v1/characters',
    expect.objectContaining({ headers: { Authorization: 'Bearer second' } }),
  );
  await expect(api.request('/../private')).rejects.toThrow();
  expect(token).toHaveBeenCalledTimes(2);
});
