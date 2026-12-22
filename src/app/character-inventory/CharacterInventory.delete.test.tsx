import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';
import { afterEach, it, expect, vi } from 'vitest';
import { Provider } from 'react-redux';
import { createAppStore } from '../store';
import { beginVisit, loaded } from '../character-layout/character-visit.slice';
import { sheetFixture } from '../character-sheet/character-sheet.fixture';
import { charactersService } from '../characters/characters.service';
import { CharacterInventory } from './CharacterInventory';
import { ApiError } from '../api/api.service';
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
it('deletes immediately by identity, retains rejected item and handles last item', async () => {
  const store = createAppStore(),
    visit = beginVisit('a', 'inventory');
  store.dispatch(visit);
  const character = sheetFixture('a');
  character.inventory = ['one', 'two'].map((id) => ({
    id,
    name: 'Knife',
    description: 'Blade',
    price: 1,
    weight: 1,
    type: 'weapon',
  }));
  store.dispatch(loaded({ ...visit.payload, character }));
  const remove = vi
    .spyOn(charactersService, 'deleteInventoryItem')
    .mockResolvedValueOnce(undefined)
    .mockRejectedValueOnce(new ApiError(404, {}))
    .mockResolvedValueOnce(undefined);
  render(
    <Provider store={store}>
      <CharacterInventory />
    </Provider>,
  );
  fireEvent.click(screen.getAllByRole('button', { name: 'Delete' })[1]);
  await waitFor(() => expect(screen.getAllByRole('button', { name: 'Delete' })).toHaveLength(1));
  expect(remove).toHaveBeenCalledWith('a', 'two');
  fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
  expect(await screen.findByRole('alert')).toBeTruthy();
  expect(screen.getAllByRole('button', { name: 'Delete' })).toHaveLength(1);
  fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
  await waitFor(() => expect(screen.queryByRole('button', { name: 'Delete' })).toBeNull());
  expect(screen.getByRole('button', { name: 'Add' })).toBeTruthy();
});
