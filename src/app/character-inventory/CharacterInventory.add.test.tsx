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
it('reconciles uncertain additions by reading the character without resubmitting', async () => {
  const store = createAppStore(),
    visit = beginVisit('a', 'inventory');
  store.dispatch(visit);
  store.dispatch(loaded({ ...visit.payload, character: sheetFixture('a') }));
  const add = vi
    .spyOn(charactersService, 'addInventoryItem')
    .mockRejectedValue(new Error('network'));
  const character = sheetFixture('a');
  character.inventory = [
    { id: 'added', name: 'Knife', description: '', price: 0, weight: 0, type: 'weapon' },
  ];
  vi.spyOn(charactersService, 'get').mockResolvedValue(character);
  render(
    <Provider store={store}>
      <CharacterInventory />
    </Provider>,
  );
  fireEvent.click(screen.getByRole('button', { name: 'Add' }));
  fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Knife' } });
  fireEvent.change(screen.getByLabelText('Price'), { target: { value: '0' } });
  fireEvent.change(screen.getByLabelText('Weight'), { target: { value: '0' } });
  fireEvent.click(screen.getAllByRole('button', { name: 'Add' }).at(-1)!);
  fireEvent.click(await screen.findByRole('button', { name: 'Reload inventory' }));
  await waitFor(() => expect(screen.getByText('Knife')).toBeTruthy());
  expect(add).toHaveBeenCalledTimes(1);
});
