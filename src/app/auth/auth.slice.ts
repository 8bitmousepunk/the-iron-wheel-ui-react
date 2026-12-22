import { createSlice, PayloadAction } from '@reduxjs/toolkit';
export interface AuthState {
  status: 'checking' | 'signed-in' | 'signed-out';
  uid: string | null;
}
const initialState: AuthState = { status: 'checking', uid: null };
const slice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    resolved(state, action: PayloadAction<string | null>) {
      state.uid = action.payload;
      state.status = action.payload ? 'signed-in' : 'signed-out';
    },
  },
});
export const { resolved } = slice.actions;
export default slice.reducer;
