import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { afterEach, it, expect, vi } from 'vitest';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';
import { AppRoutes } from '../app.routes';
import { createAppStore } from '../store';
import { resolved } from '../auth/auth.slice';
import { charactersService } from '../characters/characters.service';
import { sheetFixture } from './character-sheet.fixture';
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
it('offers refresh-only retry after successful PATCH and failed reload', async () => {
  const saved = sheetFixture('a');
  vi.spyOn(charactersService, 'getAll').mockResolvedValue([]);
  vi.spyOn(charactersService, 'get')
    .mockResolvedValueOnce(saved)
    .mockRejectedValueOnce(new Error('refresh'))
    .mockResolvedValueOnce({ ...saved, beats: 5 });
  const patch = vi.spyOn(charactersService, 'patch').mockResolvedValue(undefined);
  const store = createAppStore();
  store.dispatch(resolved('user'));
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={['/a']}>
        <AppRoutes />
      </MemoryRouter>
    </Provider>,
  );
  fireEvent.click(await screen.findByRole('button', { name: 'Beat 5' }));
  fireEvent.click(screen.getByRole('button', { name: 'Save' }));
  fireEvent.click(await screen.findByRole('button', { name: 'Reload sheet' }));
  expect(
    await screen.findByRole('button', { name: 'Convert five beats to one experience' }),
  ).toBeTruthy();
  expect(patch).toHaveBeenCalledTimes(1);
});
