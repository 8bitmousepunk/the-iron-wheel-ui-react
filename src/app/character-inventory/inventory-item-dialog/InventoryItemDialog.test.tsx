import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { afterEach, it, expect, vi } from 'vitest';
import { InventoryItemDialog } from './InventoryItemDialog';
afterEach(cleanup);
it('validates raw numeric precision and accepts zero and empty text fields', () => {
  const submit = vi.fn();
  render(
    <InventoryItemDialog
      pending={false}
      uncertain={false}
      error=""
      onSubmit={submit}
      onDismiss={() => {}}
      onReload={() => {}}
    />,
  );
  expect((screen.getByLabelText('Type') as HTMLSelectElement).value).toBe('weapon');
  expect(screen.getAllByRole('option')).toHaveLength(4);
  fireEvent.change(screen.getByLabelText('Price'), { target: { value: '9007199254740990.1' } });
  fireEvent.change(screen.getByLabelText('Weight'), { target: { value: '0' } });
  fireEvent.click(screen.getByRole('button', { name: 'Add' }));
  expect(submit).not.toHaveBeenCalled();
  fireEvent.change(screen.getByLabelText('Price'), { target: { value: '0' } });
  fireEvent.click(screen.getByRole('button', { name: 'Add' }));
  expect(submit).toHaveBeenCalledWith({
    name: '',
    description: '',
    price: 0,
    weight: 0,
    type: 'weapon',
  });
});
it('rejects missing, malformed, negative, rounded and unsafe numeric values', async () => {
  const { validInteger } = await import('./InventoryItemDialog');
  for (const value of [
    '',
    'invalid',
    '-1',
    '1.5',
    '1e-8',
    '9007199254740992',
    '9007199254740990.1',
    '1.00000000000000001',
  ])
    expect(validInteger(value), value).toBe(false);
  for (const value of ['0', '9007199254740991', '1e2', '1.00', '100e-2'])
    expect(validInteger(value), value).toBe(true);
});
it('prefills edit, omits type and prevents submission and dismissal while pending', () => {
  const submit = vi.fn(),
    dismiss = vi.fn();
  render(
    <InventoryItemDialog
      item={{
        id: 'a',
        name: 'Knife',
        description: 'Blade',
        price: 0,
        weight: 1,
        type: 'weapon',
        damage: 2,
      }}
      pending
      uncertain={false}
      error=""
      onSubmit={submit}
      onDismiss={dismiss}
      onReload={() => {}}
    />,
  );
  expect((screen.getByLabelText('Name') as HTMLInputElement).value).toBe('Knife');
  expect(screen.queryByLabelText('Type')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Saving…' }));
  fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
  expect(submit).not.toHaveBeenCalled();
  expect(dismiss).not.toHaveBeenCalled();
});
