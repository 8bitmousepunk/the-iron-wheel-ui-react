import { render, screen, cleanup } from '@testing-library/react';
import { afterEach, it, expect } from 'vitest';
import { Provider } from 'react-redux';
import { createAppStore } from '../store';
import { beginVisit, loaded } from '../character-layout/character-visit.slice';
import { sheetFixture } from '../character-sheet/character-sheet.fixture';
import { CharacterInventory } from './CharacterInventory';
afterEach(cleanup);
it('renders category headings in order, columns and distinct duplicate rows', () => {
  const store = createAppStore(),
    action = beginVisit('a', 'inventory');
  store.dispatch(action);
  const character = sheetFixture('a');
  character.inventory = ['one', 'two'].map((id) => ({
    id,
    name: 'Knife',
    description: 'Blade',
    weight: 0,
    price: 1,
    type: 'weapon',
  }));
  store.dispatch(loaded({ ...action.payload, character }));
  render(
    <Provider store={store}>
      <CharacterInventory />
    </Provider>,
  );
  expect(screen.getAllByRole('columnheader').map((x) => x.textContent)).toEqual([
    'Name',
    'Description',
    'Weight',
    'Price',
    'Actions',
  ]);
  expect(screen.getAllByRole('rowheader').map((x) => x.textContent)).toEqual([
    'Weapon',
    'Armor',
    'Consumables',
    'Other',
  ]);
  expect(screen.getAllByRole('button', { name: 'Delete' })).toHaveLength(2);
  expect(screen.getByRole('button', { name: 'Add' })).toBeTruthy();
});

it('always exposes Add for a successfully loaded empty inventory', () => {
  const store = createAppStore(),
    visit = beginVisit('empty', 'inventory');
  store.dispatch(visit);
  store.dispatch(loaded({ ...visit.payload, character: sheetFixture('empty') }));
  render(
    <Provider store={store}>
      <CharacterInventory />
    </Provider>,
  );
  expect(screen.queryByRole('button', { name: 'Edit' })).toBeNull();
  expect(screen.queryByRole('button', { name: 'Delete' })).toBeNull();
  expect((screen.getByRole('button', { name: 'Add' }) as HTMLButtonElement).disabled).toBe(false);
});
