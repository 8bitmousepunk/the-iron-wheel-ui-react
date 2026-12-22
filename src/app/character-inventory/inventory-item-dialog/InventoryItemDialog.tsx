import { FormEvent, useEffect, useRef, useState } from 'react';
import {
  CreateInventoryItem,
  InventoryItem,
  InventoryItemFields,
  InventoryItemType,
} from '../../characters/characters.model';
import './inventory-item-dialog.css';
const types: { value: InventoryItemType; label: string }[] = [
  { value: 'weapon', label: 'Weapon' },
  { value: 'armor', label: 'Armor' },
  { value: 'consumable', label: 'Consumable' },
  { value: 'other', label: 'Other' },
];
export function validInteger(value: string) {
  const match = /^(-?)(\d*)(?:\.(\d+))?(?:[eE]([+-]?\d+))?$/.exec(value);
  if (!match) return false;
  const [, sign, whole, fraction = '', exponent = '0'] = match;
  const digits = whole + fraction;
  if (!digits.length) return false;
  const significant = digits.replace(/0+$/, '');
  if (!significant.length) return true;
  if (sign === '-' || Number(exponent) < fraction.length - (digits.length - significant.length))
    return false;
  return Number.isSafeInteger(Number(value));
}
interface Props {
  returnFocusTo?: HTMLElement | null;
  item?: InventoryItem;
  pending: boolean;
  uncertain: boolean;
  error: string;
  onSubmit: (item: CreateInventoryItem | InventoryItemFields) => void;
  onDismiss: () => void;
  onReload: () => void;
}
export function InventoryItemDialog({
  returnFocusTo,
  item,
  pending,
  uncertain,
  error,
  onSubmit,
  onDismiss,
  onReload,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [name, setName] = useState(item?.name ?? ''),
    [description, setDescription] = useState(item?.description ?? ''),
    [price, setPrice] = useState(item ? String(item.price) : ''),
    [weight, setWeight] = useState(item ? String(item.weight) : '');
  const [type, setType] = useState<InventoryItemType>('weapon');
  const [touched, setTouched] = useState(false);
  useEffect(() => {
    const dialog = dialogRef.current!;
    const previous = returnFocusTo ?? (document.activeElement as HTMLElement | null);
    dialog.showModal();
    return () => {
      dialog.close();
      queueMicrotask(() => {
        if (previous?.isConnected) previous.focus();
      });
    };
  }, [returnFocusTo]);
  function submit(event: FormEvent) {
    event.preventDefault();
    if (pending || uncertain) return;
    setTouched(true);
    if (!validInteger(price) || !validInteger(weight) || !types.some((item) => item.value === type))
      return;
    const fields = { name, description, price: Number(price), weight: Number(weight) };
    onSubmit(item ? fields : { ...fields, type });
  }
  return (
    <dialog
      ref={dialogRef}
      className="inventory-dialog"
      aria-labelledby="item-dialog-heading"
      onCancel={(event) => {
        event.preventDefault();
        if (!pending) onDismiss();
      }}
    >
      <h2 id="item-dialog-heading">{item ? 'Edit item' : 'Add item'}</h2>
      <form onSubmit={submit}>
        <fieldset disabled={pending}>
          <label htmlFor="item-name">Name</label>
          <input id="item-name" autoFocus value={name} onChange={(e) => setName(e.target.value)} />
          <label htmlFor="item-description">Description</label>
          <textarea
            id="item-description"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <label htmlFor="item-price">Price</label>
          <input
            id="item-price"
            inputMode="numeric"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
          {touched && !validInteger(price) && (
            <p className="field-error" role="alert">
              Price must be a whole number from 0 to 9,007,199,254,740,991.
            </p>
          )}
          <label htmlFor="item-weight">Weight</label>
          <input
            id="item-weight"
            inputMode="numeric"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
          />
          {touched && !validInteger(weight) && (
            <p className="field-error" role="alert">
              Weight must be a whole number from 0 to 9,007,199,254,740,991.
            </p>
          )}
          {!item && (
            <>
              <label htmlFor="item-type">Type</label>
              <select
                id="item-type"
                value={type}
                onChange={(e) => setType(e.target.value as InventoryItemType)}
              >
                {types.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </>
          )}
        </fieldset>
        {error && (
          <p className="operation-error" role="alert">
            {error}
          </p>
        )}
        <div className="dialog-actions">
          <button type="button" className="control" disabled={pending} onClick={onDismiss}>
            Cancel
          </button>
          {uncertain && (
            <button type="button" className="control" disabled={pending} onClick={onReload}>
              Reload inventory
            </button>
          )}
          <button type="submit" className="control primary" disabled={pending || uncertain}>
            {pending ? 'Saving…' : item ? 'Save' : 'Add'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
