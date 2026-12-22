import { useRef } from 'react';
import { useAppDispatch, useAppSelector } from '../store';
import type { InventoryItemType } from '../characters/characters.model';
import './character-inventory.css';
import { InventoryItemDialog } from './inventory-item-dialog/InventoryItemDialog';
import {
  openAdd,
  openEdit,
  dismissDialog,
  addItem,
  editItem,
  deleteItem,
  reloadInventory,
} from '../character-layout/character-visit.slice';
const groups: { type: InventoryItemType; label: string }[] = [
  { type: 'weapon', label: 'Weapon' },
  { type: 'armor', label: 'Armor' },
  { type: 'consumable', label: 'Consumables' },
  { type: 'other', label: 'Other' },
];
export function CharacterInventory() {
  const dispatch = useAppDispatch();
  const opener = useRef<HTMLButtonElement | null>(null);
  const operation = useAppSelector((state) => state.visit.operation);
  const blocked = operation.pending || operation.uncertain || operation.dialog;
  const inventory = useAppSelector((state) => state.visit.saved?.inventory);
  if (!inventory) return null;
  return (
    <div className="inventory-wrapper">
      <table className="inventory-table" aria-label="Inventory">
        <thead>
          <tr>
            <th scope="col">Name</th>
            <th scope="col">Description</th>
            <th scope="col" className="number">
              Weight
            </th>
            <th scope="col" className="number">
              Price
            </th>
            <th scope="col">Actions</th>
          </tr>
        </thead>
        {groups.map((group) => (
          <tbody key={group.type}>
            <tr className="group-heading">
              <th scope="rowgroup" colSpan={5}>
                {group.label}
              </th>
            </tr>
            {inventory
              .filter((item) => item.type === group.type)
              .map((item) => (
                <tr className="inventory-item" key={item.id}>
                  <td>{item.name}</td>
                  <td>{item.description}</td>
                  <td className="number">{item.weight}</td>
                  <td className="number">{item.price}</td>
                  <td>
                    <div className="item-actions">
                      <button
                        type="button"
                        className="control"
                        disabled={blocked}
                        onClick={(event) => {
                          opener.current = event.currentTarget;
                          dispatch(openEdit(item.id));
                        }}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="control"
                        disabled={blocked}
                        onClick={() => dispatch(deleteItem(item.id))}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        ))}
      </table>
      <button
        type="button"
        className="control add-control"
        disabled={blocked}
        onClick={(event) => {
          opener.current = event.currentTarget;
          dispatch(openAdd());
        }}
      >
        Add
      </button>
      {operation.dialog ? (
        <InventoryItemDialog
          returnFocusTo={opener.current}
          item={inventory.find((item) => item.id === operation.itemId)}
          pending={operation.pending}
          uncertain={operation.uncertain}
          error={operation.error}
          onSubmit={(item) => {
            if (operation.itemId) dispatch(editItem(operation.itemId, item));
            else if ('type' in item) dispatch(addItem(item));
          }}
          onDismiss={() => dispatch(dismissDialog())}
          onReload={() => dispatch(reloadInventory())}
        />
      ) : (
        <>
          {operation.pending && (
            <p role="status">{operation.uncertain ? 'Reloading inventory…' : 'Deleting item…'}</p>
          )}
          {operation.error && <p role="alert">{operation.error}</p>}
          {operation.uncertain && (
            <button
              type="button"
              className="control"
              disabled={operation.pending}
              onClick={() => dispatch(reloadInventory())}
            >
              Reload inventory
            </button>
          )}
        </>
      )}
    </div>
  );
}
