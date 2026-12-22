import { createSlice, nanoid, PayloadAction, current } from '@reduxjs/toolkit';
import {
  Character,
  CreateInventoryItem,
  InventoryItem,
  InventoryItemFields,
} from '../characters/characters.model';
import { charactersService } from '../characters/characters.service';
import type { AppDispatch, RootState } from '../store';
import { applyEdit, derivePatch, Edit } from '../character-sheet/character-sheet.service';
import { ApiError } from '../api/api.service';

export type View = 'sheet' | 'inventory';
interface InventoryOperation {
  dialog: boolean;
  itemId: string | null;
  pending: boolean;
  uncertain: boolean;
  error: string;
  requestId: string | null;
}
const visitSignals = new Map<string, AbortSignal>();
const initialOperation: InventoryOperation = {
  dialog: false,
  itemId: null,
  pending: false,
  uncertain: false,
  error: '',
  requestId: null,
};
interface VisitIdentity {
  visitId: string;
  requestId: string;
  id: string;
  view: View;
}
export interface VisitState {
  visit: VisitIdentity | null;
  status:
    | 'loading'
    | 'unavailable'
    | 'ready'
    | 'saving'
    | 'refreshing'
    | 'write-failed'
    | 'refresh-failed';
  saved: Character | null;
  draft: Character | null;
  operation: InventoryOperation;
  sheetRequestId: string | null;
}
const initialState: VisitState = {
  visit: null,
  status: 'loading',
  saved: null,
  draft: null,
  operation: initialOperation,
  sheetRequestId: null,
};
function matches(state: VisitState, identity: VisitIdentity) {
  return state.visit?.visitId === identity.visitId && state.visit.requestId === identity.requestId;
}
function normalizeCharacter(character: Character): Character {
  return {
    ...character,
    armor: {
      melee: character.armor?.melee ?? 0,
      ranged: character.armor?.ranged ?? 0,
    },
    inventory: character.inventory ?? [],
  };
}
const slice = createSlice({
  name: 'visit',
  initialState,
  reducers: {
    beginVisit: {
      prepare: (id: string, view: View) => ({
        payload: { id, view, visitId: nanoid(), requestId: nanoid() },
      }),
      reducer: (_state, action: PayloadAction<VisitIdentity>) => ({
        ...initialState,
        visit: action.payload,
      }),
    },
    leaveVisit: (state, action: PayloadAction<string>) => {
      if (state.visit?.visitId === action.payload) return initialState;
    },
    loaded: (state, action: PayloadAction<VisitIdentity & { character: Character }>) => {
      if (!matches(state, action.payload) || state.status !== 'loading') return;
      const character = normalizeCharacter(action.payload.character);
      state.saved = character;
      state.draft = structuredClone(character);
      state.status = 'ready';
    },
    editSheet(state, action: PayloadAction<Edit>) {
      if (
        state.visit?.view === 'sheet' &&
        (state.status === 'ready' || state.status === 'write-failed') &&
        state.draft &&
        state.saved
      )
        state.draft = applyEdit(state.draft, state.saved, action.payload);
    },
    revertSheet(state) {
      if (
        state.visit?.view === 'sheet' &&
        (state.status === 'ready' || state.status === 'write-failed') &&
        state.saved
      ) {
        state.draft = structuredClone(current(state.saved));
        state.status = 'ready';
      }
    },
    sheetPending(
      state,
      action: PayloadAction<{
        visitId: string;
        requestId: string;
        status: 'saving' | 'refreshing';
      }>,
    ) {
      if (state.visit?.visitId !== action.payload.visitId) return;
      state.sheetRequestId = action.payload.requestId;
      state.status = action.payload.status;
    },
    sheetFailed(
      state,
      action: PayloadAction<{
        visitId: string;
        requestId: string;
        status: 'write-failed' | 'refresh-failed';
      }>,
    ) {
      if (
        state.visit?.visitId === action.payload.visitId &&
        state.sheetRequestId === action.payload.requestId
      )
        state.status = action.payload.status;
    },
    sheetRefreshed(
      state,
      action: PayloadAction<{ visitId: string; requestId: string; character: Character }>,
    ) {
      if (
        state.visit?.visitId !== action.payload.visitId ||
        state.sheetRequestId !== action.payload.requestId
      )
        return;
      const character = normalizeCharacter(action.payload.character);
      state.saved = character;
      state.draft = structuredClone(character);
      state.status = 'ready';
    },
    openAdd(state) {
      if (
        state.visit?.view === 'inventory' &&
        state.status === 'ready' &&
        !state.operation.pending &&
        !state.operation.uncertain &&
        !state.operation.dialog
      )
        state.operation = { ...initialOperation, dialog: true };
    },
    openEdit(state, action: PayloadAction<string>) {
      if (
        state.visit?.view === 'inventory' &&
        state.status === 'ready' &&
        !state.operation.pending &&
        !state.operation.uncertain &&
        !state.operation.dialog &&
        state.saved?.inventory.some((item) => item.id === action.payload)
      )
        state.operation = { ...initialOperation, dialog: true, itemId: action.payload };
    },
    edited(
      state,
      action: PayloadAction<{
        visitId: string;
        requestId: string;
        itemId: string;
        changes: InventoryItemFields;
      }>,
    ) {
      if (
        state.visit?.visitId !== action.payload.visitId ||
        state.operation.requestId !== action.payload.requestId ||
        !state.saved ||
        !state.draft
      )
        return;
      const { itemId, changes } = action.payload;
      state.saved.inventory = state.saved.inventory.map((item) =>
        item.id === itemId ? { ...item, ...changes } : item,
      );
      state.draft.inventory = state.draft.inventory.map((item) =>
        item.id === itemId ? { ...item, ...changes } : item,
      );
      state.operation = initialOperation;
    },
    deleted(state, action: PayloadAction<{ visitId: string; requestId: string; itemId: string }>) {
      if (
        state.visit?.visitId !== action.payload.visitId ||
        state.operation.requestId !== action.payload.requestId ||
        !state.saved ||
        !state.draft
      )
        return;
      state.saved.inventory = state.saved.inventory.filter(
        (item) => item.id !== action.payload.itemId,
      );
      state.draft.inventory = state.draft.inventory.filter(
        (item) => item.id !== action.payload.itemId,
      );
      state.operation = initialOperation;
    },
    dismissDialog(state) {
      if (!state.operation.pending) {
        state.operation.dialog = false;
        if (!state.operation.uncertain) state.operation.error = '';
      }
    },
    beginOperation(state, action: PayloadAction<{ visitId: string; requestId: string }>) {
      if (state.visit?.visitId !== action.payload.visitId || state.operation.pending) return;
      state.operation.pending = true;
      state.operation.requestId = action.payload.requestId;
      state.operation.error = '';
    },
    added(
      state,
      action: PayloadAction<{ visitId: string; requestId: string; item: InventoryItem }>,
    ) {
      if (
        state.visit?.visitId !== action.payload.visitId ||
        state.operation.requestId !== action.payload.requestId ||
        !state.saved ||
        !state.draft
      )
        return;
      state.saved.inventory.push(action.payload.item);
      state.draft.inventory.push(action.payload.item);
      state.operation = initialOperation;
    },
    operationFailed(
      state,
      action: PayloadAction<{
        visitId: string;
        requestId: string;
        error: string;
        uncertain: boolean;
      }>,
    ) {
      if (
        state.visit?.visitId !== action.payload.visitId ||
        state.operation.requestId !== action.payload.requestId
      )
        return;
      state.operation.pending = false;
      state.operation.error = action.payload.error;
      state.operation.uncertain = action.payload.uncertain;
    },
    reconciled(
      state,
      action: PayloadAction<{ visitId: string; requestId: string; character: Character }>,
    ) {
      if (
        state.visit?.visitId !== action.payload.visitId ||
        state.operation.requestId !== action.payload.requestId
      )
        return;
      const character = normalizeCharacter(action.payload.character);
      state.saved = character;
      state.draft = structuredClone(character);
      state.operation = initialOperation;
    },
    unavailable: (state, action: PayloadAction<VisitIdentity>) => {
      if (matches(state, action.payload) && state.status === 'loading')
        state.status = 'unavailable';
    },
  },
});
export const {
  beginVisit,
  leaveVisit,
  loaded,
  unavailable,
  editSheet,
  revertSheet,
  sheetPending,
  sheetFailed,
  sheetRefreshed,
  openAdd,
  openEdit,
  edited,
  deleted,
  dismissDialog,
  beginOperation,
  added,
  operationFailed,
  reconciled,
} = slice.actions;
export const loadVisit =
  (identity: VisitIdentity, signal: AbortSignal) => async (dispatch: AppDispatch) => {
    visitSignals.set(identity.visitId, signal);
    signal.addEventListener('abort', () => visitSignals.delete(identity.visitId), { once: true });
    try {
      dispatch(
        loaded({ ...identity, character: await charactersService.get(identity.id, signal) }),
      );
    } catch {
      if (!signal.aborted) dispatch(unavailable(identity));
    }
  };
function operationIdentity(state: RootState, reconcile = false) {
  const { visit, operation, status } = state.visit;
  if (
    !visit ||
    visit.view !== 'inventory' ||
    status !== 'ready' ||
    operation.pending ||
    operation.uncertain !== reconcile
  )
    return null;
  return { id: visit.id, visitId: visit.visitId, requestId: nanoid() };
}
function failure(error: unknown) {
  if (error instanceof ApiError && error.status >= 400 && error.status < 500)
    return {
      error: `Inventory operation failed: ${JSON.stringify(error.body) || error.message}`,
      uncertain: false,
    };
  return {
    error: 'Could not confirm inventory operation. Reload inventory to reconcile.',
    uncertain: true,
  };
}
function nonnegativeInteger(value: number) {
  return Number.isSafeInteger(value) && value >= 0;
}
function validAddedItem(item: InventoryItem, submitted: CreateInventoryItem) {
  return (
    !!item &&
    typeof item.id === 'string' &&
    item.id.length > 0 &&
    item.type === submitted.type &&
    typeof item.name === 'string' &&
    typeof item.description === 'string' &&
    nonnegativeInteger(item.price) &&
    nonnegativeInteger(item.weight) &&
    (item.damage === undefined || (item.type === 'weapon' && nonnegativeInteger(item.damage))) &&
    (item.armor === undefined || (item.type === 'armor' && nonnegativeInteger(item.armor)))
  );
}
export const addItem =
  (item: CreateInventoryItem) => async (dispatch: AppDispatch, getState: () => RootState) => {
    const identity = operationIdentity(getState());
    if (
      !identity ||
      !getState().visit.operation.dialog ||
      getState().visit.operation.itemId !== null
    )
      return;
    dispatch(beginOperation(identity));
    try {
      const result = await charactersService.addInventoryItem(identity.id, item);
      if (!result || !Array.isArray(result.added) || !Array.isArray(result.rejected))
        throw new Error('Unexpected addition result');
      if (
        result.added.length === 1 &&
        !result.rejected.length &&
        validAddedItem(result.added[0], item) &&
        !getState().visit.saved?.inventory.some((existing) => existing.id === result.added[0].id)
      )
        dispatch(added({ ...identity, item: result.added[0] }));
      else if (
        !result.added.length &&
        result.rejected.length === 1 &&
        result.rejected.every(
          (rejection) =>
            rejection?.index === 0 &&
            Array.isArray(rejection.errors) &&
            rejection.errors.length > 0 &&
            rejection.errors.every((error) => typeof error === 'string'),
        )
      )
        dispatch(
          operationFailed({
            ...identity,
            error: result.rejected.flatMap((rejection) => rejection.errors).join(', '),
            uncertain: false,
          }),
        );
      else throw new Error('Unexpected addition result');
    } catch (error) {
      dispatch(operationFailed({ ...identity, ...failure(error) }));
    }
  };
export const editItem =
  (itemId: string, changes: InventoryItemFields) =>
  async (dispatch: AppDispatch, getState: () => RootState) => {
    const identity = operationIdentity(getState());
    if (
      !identity ||
      !getState().visit.operation.dialog ||
      getState().visit.operation.itemId !== itemId
    )
      return;
    dispatch(beginOperation(identity));
    try {
      await charactersService.updateInventoryItem(identity.id, itemId, changes);
      dispatch(edited({ ...identity, itemId, changes }));
    } catch (error) {
      dispatch(operationFailed({ ...identity, ...failure(error) }));
    }
  };
export const deleteItem =
  (itemId: string) => async (dispatch: AppDispatch, getState: () => RootState) => {
    const identity = operationIdentity(getState());
    if (
      !identity ||
      getState().visit.operation.dialog ||
      !getState().visit.saved?.inventory.some((item) => item.id === itemId)
    )
      return;
    dispatch(beginOperation(identity));
    try {
      await charactersService.deleteInventoryItem(identity.id, itemId);
      dispatch(deleted({ ...identity, itemId }));
    } catch (error) {
      dispatch(operationFailed({ ...identity, ...failure(error) }));
    }
  };
export const reloadInventory = () => async (dispatch: AppDispatch, getState: () => RootState) => {
  const identity = operationIdentity(getState(), true);
  if (!identity) return;
  dispatch(beginOperation(identity));
  try {
    const character = await charactersService.get(identity.id, visitSignals.get(identity.visitId));
    if (character?.id !== identity.id || (character.inventory != null && !Array.isArray(character.inventory)))
      throw new Error('Invalid character reconciliation');
    dispatch(reconciled({ ...identity, character }));
  } catch {
    dispatch(
      operationFailed({
        ...identity,
        error: 'Could not reload inventory. Retry the reload.',
        uncertain: true,
      }),
    );
  }
};
export const saveSheet =
  (refreshOnly = false) =>
  async (dispatch: AppDispatch, getState: () => RootState) => {
    const { visit, status, saved, draft } = getState().visit;
    if (!visit || visit.view !== 'sheet') return;
    const identity = { visitId: visit.visitId, requestId: nanoid() };
    if (refreshOnly) {
      if (status !== 'refresh-failed') return;
    } else {
      if (status !== 'ready' && status !== 'write-failed') return;
      const changes = derivePatch(saved, draft);
      if (!Object.keys(changes).length) return;
      dispatch(sheetPending({ ...identity, status: 'saving' }));
      try {
        await charactersService.patch(visit.id, changes);
      } catch {
        dispatch(sheetFailed({ ...identity, status: 'write-failed' }));
        return;
      }
      if (getState().visit.visit?.visitId !== identity.visitId) return;
    }
    dispatch(sheetPending({ ...identity, status: 'refreshing' }));
    try {
      dispatch(
        sheetRefreshed({
          ...identity,
          character: await charactersService.get(visit.id, visitSignals.get(identity.visitId)),
        }),
      );
    } catch {
      dispatch(sheetFailed({ ...identity, status: 'refresh-failed' }));
    }
  };
export default slice.reducer;
