import { render, screen, cleanup } from '@testing-library/react';
import { afterEach, it, expect } from 'vitest';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';
import { createAppStore } from '../store';
import { beginVisit, loaded } from '../character-layout/character-visit.slice';
import { sheetFixture } from './character-sheet.fixture';
import { CharacterSheet } from './CharacterSheet';
afterEach(cleanup);
it('presents capacities even at zero and renders actual skill and attribute values', () => {
  const store = createAppStore(),
    action = beginVisit('a', 'sheet');
  store.dispatch(action);
  store.dispatch(
    loaded({ ...action.payload, character: { ...sheetFixture('a'), willpower: 0, integrity: 0 } }),
  );
  render(
    <Provider store={store}>
      <MemoryRouter>
        <CharacterSheet />
      </MemoryRouter>
    </Provider>,
  );
  expect(screen.getByText('Willpower (0 / 4)')).toBeTruthy();
  expect(screen.getByText('Integrity (0 / 7)')).toBeTruthy();
  for (const text of [
    'Health (2 boxes)',
    'Merits',
    'Contacts',
    'Armor',
    'Experience',
    'Attributes',
    'Skills',
    'intelligence',
    'medicine',
  ])
    expect(screen.getByText(text)).toBeTruthy();
});
it('renders sparse groups, specialization and five-dot ratings with read-only attributes', () => {
  const store = createAppStore(),
    action = beginVisit('a', 'sheet');
  store.dispatch(action);
  const character = sheetFixture('a');
  character.skills = {
    mental: { medicine: { level: 1, specification: 'First aid' } },
  } as typeof character.skills;
  store.dispatch(loaded({ ...action.payload, character }));
  render(
    <Provider store={store}>
      <MemoryRouter>
        <CharacterSheet />
      </MemoryRouter>
    </Provider>,
  );
  expect(screen.queryByRole('button', { name: 'intelligence 1' })).toBeNull();
  expect(screen.getAllByRole('button', { name: /^medicine \d$/ })).toHaveLength(5);
  expect(screen.getAllByRole('button', { name: /^Contacts \d$/ })).toHaveLength(5);
  expect(screen.getByTitle('First aid')).toBeTruthy();
  expect(screen.queryByText('firearms')).toBeNull();
});
