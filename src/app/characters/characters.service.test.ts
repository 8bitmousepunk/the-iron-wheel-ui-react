import { it, expect, vi } from 'vitest';
import { CharactersService } from './characters.service';
import { ApiService } from '../api/api.service';
it('uses compact query only when requested and encodes IDs', async () => {
  const request = vi.fn().mockResolvedValue([]);
  const service = new CharactersService({ request } as unknown as ApiService);
  await service.getAll({ compact: true });
  await service.getAll();
  await service.get('a/b');
  expect(request.mock.calls.map((call) => call[0])).toEqual([
    '/characters?compact=true',
    '/characters',
    '/characters/a%2Fb',
  ]);
});
it('creates one inventory item and preserves server-assigned identity', async () => {
  const item = {
    name: 'Knife',
    description: 'Blade',
    price: 0,
    weight: 1,
    type: 'weapon' as const,
  };
  const result = { added: [{ ...item, id: 'server' }], rejected: [] };
  const request = vi.fn().mockResolvedValue(result);
  const service = new CharactersService({ request } as unknown as ApiService);
  await expect(service.addInventoryItem('a/b', item)).resolves.toEqual(result);
  expect(request).toHaveBeenCalledWith('/characters/a%2Fb/inventory', {
    method: 'POST',
    body: item,
    expectedSuccess: { status: 201, body: 'json' },
  });
});
it('sends only the captured sheet patch to the encoded character ID', async () => {
  const request = vi.fn().mockResolvedValue(undefined);
  const service = new CharactersService({ request } as unknown as ApiService);
  await service.patch('a/b', { 'skills.mental.medicine.level': 2 });
  expect(request).toHaveBeenCalledWith('/characters/a%2Fb', {
    method: 'PATCH',
    body: { 'skills.mental.medicine.level': 2 },
  });
});
it('patches an encoded inventory item with four fields', async () => {
  const request = vi.fn().mockResolvedValue(undefined);
  const service = new CharactersService({ request } as unknown as ApiService);
  const changes = { name: '', description: 'new', price: 0, weight: 2 };
  await service.updateInventoryItem('a/b', 'c/d', changes);
  expect(request).toHaveBeenCalledWith('/characters/a%2Fb/inventory/c%2Fd', {
    method: 'PATCH',
    body: changes,
    expectedSuccess: { status: 200, body: 'empty' },
  });
});
it('deletes an encoded targeted item with no JSON body', async () => {
  const request = vi.fn().mockResolvedValue(undefined);
  const service = new CharactersService({ request } as unknown as ApiService);
  await service.deleteInventoryItem('a/b', 'c/d');
  expect(request).toHaveBeenCalledWith('/characters/a%2Fb/inventory/c%2Fd', { method: 'DELETE', expectedSuccess: { status: 200, body: 'empty' } });
});
it('preserves full character reads and HTTP rejection status and details on real fetch transport', async () => {
  const body = { added: [], rejected: [{ index: 0, errors: ['invalid weight'] }] };
  const fetcher = vi
    .fn()
    .mockResolvedValueOnce(new Response('{"id":"a/b","inventory":[]}'))
    .mockResolvedValueOnce(new Response(JSON.stringify(body), { status: 400 }))
    .mockResolvedValueOnce(new Response('', { status: 200 }))
    .mockResolvedValueOnce(new Response('', { status: 404 }));
  const service = new CharactersService(
    new ApiService('http://api.test', async () => 'token', fetcher),
  );
  await expect(service.get('a/b')).resolves.toEqual({ id: 'a/b', inventory: [] });
  await expect(
    service.addInventoryItem('a/b', {
      name: '',
      description: '',
      type: 'weapon',
      price: 0,
      weight: 0,
    }),
  ).rejects.toMatchObject({ status: 400, body });
  await expect(service.deleteInventoryItem('a/b', 'already-absent')).resolves.toBeUndefined();
  await expect(
    service.updateInventoryItem('missing', 'item', { name: 'new' }),
  ).rejects.toMatchObject({ status: 404 });
  expect(fetcher).toHaveBeenNthCalledWith(
    3,
    'http://api.test/characters/a%2Fb/inventory/already-absent',
    expect.objectContaining({
      method: 'DELETE',
      headers: { Authorization: 'Bearer token' },
      body: undefined,
    }),
  );
});

it('requires exact inventory mutation success statuses and bodies', async () => {
  const item = { name: '', description: '', price: 0, weight: 0, type: 'other' as const };
  const result = { added: [{ ...item, id: 'server' }], rejected: [] };
  const fetcher = vi.fn()
    .mockResolvedValueOnce(new Response(JSON.stringify(result), { status: 201 }))
    .mockResolvedValueOnce(new Response(JSON.stringify(result), { status: 200 }))
    .mockResolvedValueOnce(new Response('', { status: 201 }))
    .mockResolvedValueOnce(new Response('{}', { status: 200 }))
    .mockResolvedValueOnce(new Response(null, { status: 204 }))
    .mockResolvedValueOnce(new Response('', { status: 200 }));
  const service = new CharactersService(new ApiService('http://api.test', async () => 'token', fetcher));
  await expect(service.addInventoryItem('a', item)).resolves.toEqual(result);
  await expect(service.addInventoryItem('a', item)).rejects.toThrow();
  await expect(service.addInventoryItem('a', item)).rejects.toThrow();
  await expect(service.updateInventoryItem('a', 'item', item)).rejects.toThrow();
  await expect(service.deleteInventoryItem('a', 'item')).rejects.toThrow();
  await expect(service.updateInventoryItem('a', 'item', item)).resolves.toBeUndefined();
});
