import { createSlice } from '@reduxjs/toolkit';
import { readTheme, Theme } from './theme.service';
const slice = createSlice({
  name: 'theme',
  initialState: () => ({ value: readTheme() }),
  reducers: {
    toggleTheme(state) {
      state.value = state.value === Theme.Light ? Theme.Dark : Theme.Light;
    },
  },
});
export const { toggleTheme } = slice.actions;
export default slice.reducer;
