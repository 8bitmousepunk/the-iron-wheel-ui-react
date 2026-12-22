import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';
import { afterEach, it, expect, vi } from 'vitest';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';
import { AppRoutes } from '../app.routes';
import { createAppStore } from '../store';
import { resolved } from '../auth/auth.slice';
import { charactersService } from '../characters/characters.service';
import { ApiService, apiService } from '../api/api.service';
import { sheetFixture } from '../character-sheet/character-sheet.fixture';
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
it('loads the same character anew when switching to inventory', async () => {
  const get = vi.spyOn(charactersService, 'get').mockResolvedValue(sheetFixture('rowan'));
  vi.spyOn(charactersService, 'getAll').mockResolvedValue([]);
  const store = createAppStore();
  store.dispatch(resolved('user'));
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={['/rowan']}>
        <AppRoutes />
      </MemoryRouter>
    </Provider>,
  );
  fireEvent.click(await screen.findByRole('link', { name: 'Inventory' }));
  expect(await screen.findByRole('table', { name: 'Inventory' })).toBeTruthy();
  expect(get).toHaveBeenCalledTimes(2);
  expect(screen.getByText('Rowan')).toBeTruthy();
});
it('handles direct inventory, active navigation, pending load and unavailable character', async () => {
  vi.spyOn(charactersService, 'getAll').mockResolvedValue([
    { id: 'a', name: 'Rowan', playerName: 'Morgan' },
    { id: 'b', name: 'Other', playerName: 'Taylor' },
  ] as never);
  let resolve!: (character: ReturnType<typeof sheetFixture>) => void;
  vi.spyOn(charactersService, 'get')
    .mockImplementationOnce(
      () =>
        new Promise((r) => {
          resolve = r;
        }),
    )
    .mockRejectedValueOnce(new Error('missing'));
  const store = createAppStore();
  store.dispatch(resolved('user'));
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={['/a/inventory']}>
        <AppRoutes />
      </MemoryRouter>
    </Provider>,
  );
  expect(screen.getByText('Loading character inventory…')).toBeTruthy();
  const link = await screen.findByRole('link', { name: 'Other · Taylor' });
  fireEvent.click(link);
  expect(await screen.findByRole('alert')).toBeTruthy();
  resolve(sheetFixture('a'));
  expect(screen.getByRole('link', { name: 'Return to roster' })).toBeTruthy();
  expect(link.getAttribute('aria-current')).toBe('page');
  expect(screen.queryByRole('table', { name: 'Inventory' })).toBeNull();
});

it.each(['add', 'edit', 'delete'] as const)('requires GET reconciliation after unexpected HTTP success during %s', async (operation) => {
  const character = sheetFixture('a');
  character.inventory = [{ id: 'item', name: 'Knife', description: '', price: 1, weight: 1, type: 'weapon' }];
  const legacy = { ...sheetFixture('a'), armor: undefined, inventory: undefined } as unknown as typeof character;
  vi.spyOn(charactersService, 'getAll').mockResolvedValue([]);
  const read = vi.spyOn(charactersService, 'get')
    .mockResolvedValueOnce(character)
    .mockResolvedValueOnce(undefined as unknown as typeof character)
    .mockResolvedValueOnce(legacy);
  const fetcher = vi.fn(async () => new Response('{}', { status: 200 }));
  const transport = new ApiService('http://api.test', async () => 'token', fetcher);
  vi.spyOn(apiService, 'request').mockImplementation(transport.request.bind(transport));
  const store = createAppStore();
  store.dispatch(resolved('user'));
  render(<Provider store={store}><MemoryRouter initialEntries={['/a/inventory']}><AppRoutes /></MemoryRouter></Provider>);
  await screen.findByText('Knife');
  if (operation === 'add') {
    fireEvent.click(screen.getByRole('button', { name: 'Add' }));
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'New item' } });
    fireEvent.change(screen.getByLabelText('Price'), { target: { value: '0' } });
    fireEvent.change(screen.getByLabelText('Weight'), { target: { value: '0' } });
    fireEvent.click(screen.getAllByRole('button', { name: 'Add' }).at(-1)!);
  } else if (operation === 'edit') {
    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'New item' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
  } else {
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
  }
  const reload = await screen.findByRole('button', { name: 'Reload inventory' });
  expect(screen.getByRole('alert').textContent).toContain('Could not confirm');
  expect(screen.getByText('Knife')).toBeTruthy();
  expect((screen.getByRole('button', { name: 'Delete' }) as HTMLButtonElement).disabled).toBe(true);
  fireEvent.click(reload);
  await waitFor(() => expect(screen.getByRole('alert').textContent).toContain('Could not reload'));
  expect(screen.getByText('Knife')).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Reload inventory' }));
  await waitFor(() => expect(screen.queryByText('Knife')).toBeNull());
  expect(screen.getByText('Rowan')).toBeTruthy();
  expect(screen.getByRole('table', { name: 'Inventory' })).toBeTruthy();
  expect(store.getState().visit.saved?.armor).toEqual({ melee: 0, ranged: 0 });
  expect(fetcher).toHaveBeenCalledTimes(1);
  expect(read).toHaveBeenCalledTimes(3);
});
