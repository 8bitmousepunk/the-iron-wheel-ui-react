import { it, expect } from 'vitest';
import reducer, { beginVisit, leaveVisit, loaded, unavailable } from './character-visit.slice';
import { sheetFixture } from '../character-sheet/character-sheet.fixture';
it('isolates same-ID visits and ignores obsolete request completions', () => {
  const first = beginVisit('a', 'sheet');
  let state = reducer(undefined, first);
  expect(state.status).toBe('loading');
  state = reducer(state, leaveVisit(first.payload.visitId));
  const second = beginVisit('a', 'inventory');
  expect(second.payload.visitId).not.toBe(first.payload.visitId);
  expect(second.payload.requestId).not.toBe(first.payload.requestId);
  state = reducer(state, second);
  state = reducer(state, loaded({ ...first.payload, character: sheetFixture('a') }));
  expect(state.status).toBe('loading');
  state = reducer(state, unavailable(second.payload));
  expect(state.status).toBe('unavailable');
  const third = beginVisit('a', 'sheet');
  state = reducer(state, third);
  state = reducer(state, loaded({ ...third.payload, character: sheetFixture('a') }));
  expect(state.status).toBe('ready');
  expect(state.draft?.id).toBe('a');
});

import { vi } from 'vitest';
import { createAppStore } from '../store';
import { charactersService } from '../characters/characters.service';
import { ApiError } from '../api/api.service';
import {
  addItem,
  deleteItem,
  editItem,
  editSheet,
  openAdd,
  openEdit,
  reloadInventory,
  revertSheet,
  saveSheet,
} from './character-visit.slice';
import type { InventoryAdditionResult } from '../characters/characters.model';
import { sparseFixture } from '../character-sheet/character-sheet.fixture';
function enter(store: ReturnType<typeof createAppStore>, id: string, view: 'sheet' | 'inventory') {
  const action = beginVisit(id, view);
  const character = sheetFixture(id);
  character.inventory = [
    {
      id: 'item',
      name: 'Knife',
      description: 'Blade',
      type: 'weapon',
      weight: 1,
      price: 1,
      damage: 3,
    },
  ];
  store.dispatch(action);
  store.dispatch(loaded({ ...action.payload, character }));
  return character;
}
it('normalizes sparse armor without introducing missing ratings', () => {
  const action = beginVisit('a', 'sheet');
  const state = reducer(
    reducer(undefined, action),
    loaded({ ...action.payload, character: sparseFixture('a') }),
  );
  expect(state.draft?.armor).toEqual({ melee: 0, ranged: 0 });
  expect(state.draft?.skills.physical).toBeUndefined();
});
it('gates duplicate addition and isolates results through A-B-A re-entry', async () => {
  const store = createAppStore(),
    item = { name: 'new', description: '', type: 'other' as const, weight: 0, price: 0 };
  enter(store, 'a', 'inventory');
  store.dispatch(openAdd());
  let complete!: (value: InventoryAdditionResult) => void;
  const add = vi.spyOn(charactersService, 'addInventoryItem').mockImplementationOnce(
    () =>
      new Promise((r) => {
        complete = r;
      }),
  );
  const first = store.dispatch(addItem(item));
  await store.dispatch(addItem(item));
  expect(add).toHaveBeenCalledTimes(1);
  enter(store, 'b', 'inventory');
  const current = enter(store, 'a', 'inventory');
  complete({ added: [{ ...item, id: 'new-id' }], rejected: [] });
  await first;
  expect(store.getState().visit.saved).toEqual(current);
  expect(store.getState().visit.operation.dialog).toBe(false);
  add.mockRestore();
});
it('keeps prior confirmed rows and blocks writes on malformed result until successful reconciliation', async () => {
  const store = createAppStore(),
    item = { name: 'new', description: '', type: 'other' as const, weight: 0, price: 0 };
  const baseline = enter(store, 'a', 'inventory');
  store.dispatch(openAdd());
  const add = vi
    .spyOn(charactersService, 'addInventoryItem')
    .mockResolvedValueOnce({
      added: [{ id: 'bad' }],
      rejected: [],
    } as unknown as InventoryAdditionResult);
  await store.dispatch(addItem(item));
  expect(store.getState().visit.operation.uncertain).toBe(true);
  expect(store.getState().visit.saved).toEqual(baseline);
  await store.dispatch(addItem(item));
  expect(add).toHaveBeenCalledTimes(1);
  const read = vi
    .spyOn(charactersService, 'get')
    .mockRejectedValueOnce(new Error('network'))
    .mockResolvedValueOnce({
      ...baseline,
      inventory: [...baseline.inventory, { ...item, id: 'confirmed' }],
    });
  await store.dispatch(reloadInventory());
  expect(store.getState().visit.operation.uncertain).toBe(true);
  await store.dispatch(reloadInventory());
  expect(store.getState().visit.saved?.inventory).toHaveLength(2);
  expect(store.getState().visit.operation.uncertain).toBe(false);
  add.mockRestore();
  read.mockRestore();
});
it('retains confirmed inventory and dialog on known rejected add and edit', async () => {
  const store = createAppStore(),
    baseline = enter(store, 'a', 'inventory');
  store.dispatch(openAdd());
  const add = vi
    .spyOn(charactersService, 'addInventoryItem')
    .mockRejectedValueOnce(
      new ApiError(400, { rejected: [{ index: 0, errors: ['invalid weight'] }] }),
    );
  await store.dispatch(addItem({ name: '', description: '', price: 0, weight: 0, type: 'other' }));
  expect(store.getState().visit.operation.error).toContain('invalid weight');
  expect(store.getState().visit.operation.dialog).toBe(true);
  expect(store.getState().visit.saved).toEqual(baseline);
  enter(store, 'a', 'inventory');
  store.dispatch(openEdit('item'));
  const update = vi
    .spyOn(charactersService, 'updateInventoryItem')
    .mockRejectedValueOnce(new ApiError(404, {}));
  await store.dispatch(editItem('item', { name: 'new', description: '', price: 0, weight: 0 }));
  expect(store.getState().visit.operation.error).toContain('failed');
  expect(store.getState().visit.operation.dialog).toBe(true);
  expect(store.getState().visit.saved).toEqual(baseline);
  add.mockRestore();
  update.mockRestore();
});
it('ignores obsolete edit, delete and reconciliation results and gates duplicates', async () => {
  const store = createAppStore();
  enter(store, 'a', 'inventory');
  store.dispatch(openEdit('item'));
  let complete!: () => void;
  const update = vi.spyOn(charactersService, 'updateInventoryItem').mockImplementationOnce(
    () =>
      new Promise((r) => {
        complete = r;
      }),
  );
  const fields = { name: 'new', description: '', price: 0, weight: 0 };
  const pending = store.dispatch(editItem('item', fields));
  await store.dispatch(editItem('item', fields));
  expect(update).toHaveBeenCalledTimes(1);
  enter(store, 'b', 'inventory');
  const baseline = enter(store, 'a', 'inventory');
  complete();
  await pending;
  expect(store.getState().visit.saved).toEqual(baseline);
  const remove = vi
    .spyOn(charactersService, 'deleteInventoryItem')
    .mockImplementationOnce(
      () =>
        new Promise((r) => {
          complete = r;
        }),
    )
    .mockRejectedValueOnce(new Error('uncertain'));
  const deleting = store.dispatch(deleteItem('item'));
  await store.dispatch(deleteItem('item'));
  expect(remove).toHaveBeenCalledTimes(1);
  enter(store, 'b', 'inventory');
  enter(store, 'a', 'inventory');
  complete();
  await deleting;
  expect(store.getState().visit.saved).toEqual(baseline);
  await store.dispatch(deleteItem('item'));
  expect(store.getState().visit.operation.uncertain).toBe(true);
  let confirm!: (value: ReturnType<typeof sheetFixture>) => void;
  const read = vi.spyOn(charactersService, 'get').mockImplementationOnce(
    () =>
      new Promise((r) => {
        confirm = r;
      }),
  );
  const reloading = store.dispatch(reloadInventory());
  enter(store, 'b', 'inventory');
  enter(store, 'a', 'inventory');
  confirm({ ...baseline, inventory: [] });
  await reloading;
  expect(store.getState().visit.saved).toEqual(baseline);
  expect(store.getState().visit.operation.uncertain).toBe(false);
  update.mockRestore();
  remove.mockRestore();
  read.mockRestore();
});
it('reverts all staged values, retains failed draft, gates duplicate saves and ignores old sheet refresh', async () => {
  const store = createAppStore(),
    baseline = enter(store, 'a', 'sheet');
  store.dispatch(editSheet({ kind: 'beats', index: 4 }));
  store.dispatch(editSheet({ kind: 'convert' }));
  store.dispatch(revertSheet());
  expect(store.getState().visit.draft).toEqual(baseline);
  store.dispatch(editSheet({ kind: 'armor', field: 'melee', delta: 1 }));
  const patch = vi.spyOn(charactersService, 'patch').mockRejectedValueOnce(new Error('failed'));
  await store.dispatch(saveSheet());
  expect(store.getState().visit.status).toBe('write-failed');
  expect(store.getState().visit.draft?.armor.melee).toBe(1);
  let resolvePatch!: () => void;
  patch.mockImplementationOnce(
    () =>
      new Promise((r) => {
        resolvePatch = r;
      }),
  );
  const pending = store.dispatch(saveSheet());
  await store.dispatch(saveSheet());
  expect(patch).toHaveBeenCalledTimes(2);
  let resolveRead!: (value: ReturnType<typeof sheetFixture>) => void;
  const get = vi.spyOn(charactersService, 'get').mockImplementationOnce(
    () =>
      new Promise((r) => {
        resolveRead = r;
      }),
  );
  resolvePatch();
  await Promise.resolve();
  enter(store, 'a', 'inventory');
  enter(store, 'a', 'sheet');
  resolveRead({ ...baseline, armor: { melee: 1, ranged: 0 } });
  await pending;
  expect(store.getState().visit.draft).toEqual(baseline);
  expect(store.getState().visit.status).toBe('ready');
  patch.mockRestore();
  get.mockRestore();
});

const submitted = { name: 'new', description: '', price: 0, weight: 0, type: 'weapon' as const };
const returnedItem = { ...submitted, id: 'server' };
it.each([
  { added: { 0: returnedItem, length: 1 }, rejected: [] },
  { added: [returnedItem], rejected: {} },
  { added: [{ ...returnedItem, damage: -1 }], rejected: [] },
  { added: [{ ...returnedItem, armor: 1 }], rejected: [] },
  { added: [{ ...returnedItem, price: 1.5 }], rejected: [] },
  { added: [], rejected: [{ index: 1, errors: ['invalid'] }] },
  { added: [], rejected: [{ index: 0, errors: ['invalid'] }, { index: 0, errors: ['duplicate'] }] },
  { added: [returnedItem], rejected: [{ index: 0, errors: ['invalid'] }] },
])('requires reconciliation for malformed addition result %j', async (result) => {
  const store = createAppStore();
  const baseline = enter(store, 'a', 'inventory');
  store.dispatch(openAdd());
  const add = vi.spyOn(charactersService, 'addInventoryItem').mockResolvedValueOnce(result as unknown as InventoryAdditionResult);
  try {
    await store.dispatch(addItem(submitted));
    expect(store.getState().visit.operation.uncertain).toBe(true);
    expect(store.getState().visit.saved).toEqual(baseline);
    expect(store.getState().visit.operation.error).toContain('Reload inventory');
  } finally { add.mockRestore(); }
});
it('retains rows after an unavailable reconciliation and normalizes a sparse retry', async () => {
  const store = createAppStore();
  const baseline = enter(store, 'a', 'inventory');
  const remove = vi.spyOn(charactersService, 'deleteInventoryItem').mockRejectedValueOnce(new Error('uncertain'));
  const sparse = sparseFixture('a');
  const legacy = { ...sparse, armor: { melee: 2 }, inventory: undefined } as unknown as typeof sparse;
  const read = vi.spyOn(charactersService, 'get')
    .mockResolvedValueOnce(undefined as unknown as typeof sparse)
    .mockResolvedValueOnce(sheetFixture('wrong'))
    .mockResolvedValueOnce(legacy);
  try {
    await store.dispatch(deleteItem('item'));
    for (let attempt = 0; attempt < 2; attempt++) {
      await store.dispatch(reloadInventory());
      expect(store.getState().visit.saved).toEqual(baseline);
      expect(store.getState().visit.operation.uncertain).toBe(true);
      expect(store.getState().visit.operation.pending).toBe(false);
    }
    await store.dispatch(reloadInventory());
    expect(store.getState().visit.saved?.armor).toEqual({ melee: 2, ranged: 0 });
    expect(store.getState().visit.saved?.inventory).toEqual([]);
    expect(store.getState().visit.draft).toEqual(store.getState().visit.saved);
    expect(store.getState().visit.operation.uncertain).toBe(false);
  } finally { remove.mockRestore(); read.mockRestore(); }
});

it('accepts a valid combat item and a single explicit rejection for the submitted index', async () => {
  const store = createAppStore();
  const baseline = enter(store, 'a', 'inventory');
  store.dispatch(openAdd());
  const add = vi.spyOn(charactersService, 'addInventoryItem')
    .mockResolvedValueOnce({ added: [], rejected: [{ index: 0, errors: ['invalid'] }] })
    .mockResolvedValueOnce({ added: [{ ...returnedItem, damage: 0 }], rejected: [] });
  try {
    await store.dispatch(addItem(submitted));
    expect(store.getState().visit.operation.uncertain).toBe(false);
    expect(store.getState().visit.operation.error).toBe('invalid');
    expect(store.getState().visit.saved).toEqual(baseline);
    await store.dispatch(addItem(submitted));
    expect(store.getState().visit.saved?.inventory).toEqual([...baseline.inventory, { ...returnedItem, damage: 0 }]);
    expect(store.getState().visit.operation.dialog).toBe(false);
  } finally { add.mockRestore(); }
});
