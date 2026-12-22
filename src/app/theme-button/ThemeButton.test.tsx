import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { afterEach, it, expect } from 'vitest';
import { Provider } from 'react-redux';
import { createAppStore } from '../store';
import { ThemeButton } from './ThemeButton';
afterEach(cleanup);
it('toggles both ways using the shared Redux theme', () => {
  const store = createAppStore();
  const initial = store.getState().theme.value;
  render(
    <Provider store={store}>
      <ThemeButton />
    </Provider>,
  );
  const toggle = screen.getByRole('button', { name: 'Switch theme' });
  fireEvent.click(toggle);
  expect(store.getState().theme.value).not.toBe(initial);
  fireEvent.click(toggle);
  expect(store.getState().theme.value).toBe(initial);
});

it('renders the theme-specific SVG and fresh stores read persisted theme', () => {
  localStorage.setItem('theme', 'light');
  const store = createAppStore();
  render(
    <Provider store={store}>
      <ThemeButton />
    </Provider>,
  );
  const button = screen.getByRole('button', { name: 'Switch theme' });
  const light = button.querySelector('svg')?.outerHTML;
  expect(light).toBeTruthy();
  fireEvent.click(button);
  expect(button.querySelector('svg')?.outerHTML).not.toBe(light);
  localStorage.setItem('theme', 'dark');
  expect(createAppStore().getState().theme.value).toBe('dark');
  localStorage.clear();
});
