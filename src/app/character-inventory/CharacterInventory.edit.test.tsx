import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';
import { afterEach, it, expect, vi } from 'vitest';
import { Provider } from 'react-redux';
import { createAppStore } from '../store';
import { beginVisit, loaded } from '../character-layout/character-visit.slice';
import { sheetFixture } from '../character-sheet/character-sheet.fixture';
import { charactersService } from '../characters/characters.service';
import { CharacterInventory } from './CharacterInventory';
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
it('edits exact duplicate identity and preserves optional combat fields', async () => {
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
    damage: 2,
  }));
  store.dispatch(loaded({ ...visit.payload, character }));
  const update = vi.spyOn(charactersService, 'updateInventoryItem').mockResolvedValue(undefined);
  render(
    <Provider store={store}>
      <CharacterInventory />
    </Provider>,
  );
  fireEvent.click(screen.getAllByRole('button', { name: 'Edit' })[1]);
  expect((screen.getByLabelText('Name') as HTMLInputElement).value).toBe('Knife');
  expect(screen.queryByLabelText('Type')).toBeNull();
  fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'New blade' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save' }));
  await waitFor(() => expect(screen.getByText('New blade')).toBeTruthy());
  expect(update).toHaveBeenCalledWith('a', 'two', {
    name: 'New blade',
    description: 'Blade',
    price: 1,
    weight: 1,
  });
  expect(store.getState().visit.saved?.inventory).toEqual([
    character.inventory[0],
    { ...character.inventory[1], name: 'New blade' },
  ]);
});
