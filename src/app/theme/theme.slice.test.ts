import { it, expect } from 'vitest';
import { Theme, readTheme, applyTheme } from './theme.service';
import reducer, { toggleTheme } from './theme.slice';
it('defaults to light and persists the selected theme and body classes', () => {
  localStorage.clear();
  expect(readTheme()).toBe(Theme.Light);
  const dark = reducer({ value: Theme.Light }, toggleTheme());
  applyTheme(dark.value);
  expect(readTheme()).toBe(Theme.Dark);
  expect(document.body.classList.contains('dark-theme')).toBe(true);
  applyTheme(reducer(dark, toggleTheme()).value);
  expect(readTheme()).toBe(Theme.Light);
  expect(document.body.classList.contains('light-theme')).toBe(true);
  expect(document.body.classList.contains('dark-theme')).toBe(false);
});
