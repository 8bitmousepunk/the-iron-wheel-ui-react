export enum Theme {
  Light = 'light',
  Dark = 'dark',
}
export const DARK_THEME_CLASS = 'dark-theme';
export const LIGHT_THEME_CLASS = 'light-theme';
export const LOCAL_STORAGE_THEME_KEY = 'theme';
export function readTheme(): Theme {
  return localStorage.getItem(LOCAL_STORAGE_THEME_KEY) === Theme.Dark ? Theme.Dark : Theme.Light;
}
export function applyTheme(theme: Theme) {
  document.body.classList.toggle(DARK_THEME_CLASS, theme === Theme.Dark);
  document.body.classList.toggle(LIGHT_THEME_CLASS, theme === Theme.Light);
  localStorage.setItem(LOCAL_STORAGE_THEME_KEY, theme);
}
