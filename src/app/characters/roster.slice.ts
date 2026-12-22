import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { CharacterCompact } from './characters.model';
import { charactersService } from './characters.service';
export const loadRoster = createAsyncThunk('roster/load', (_, { signal }) =>
  charactersService.getAll({ compact: true }, signal),
);
interface RosterState {
  records: CharacterCompact[];
  status: 'loading' | 'ready' | 'failed';
  requestId?: string;
}
const initialState: RosterState = { records: [], status: 'loading' };
const slice = createSlice({
  name: 'roster',
  initialState,
  reducers: {},
  extraReducers: (builder) =>
    builder
      .addCase(loadRoster.pending, (state, action) => {
        state.status = 'loading';
        state.requestId = action.meta.requestId;
      })
      .addCase(loadRoster.fulfilled, (state, action) => {
        if (state.requestId === action.meta.requestId) {
          state.status = 'ready';
          state.records = action.payload;
        }
      })
      .addCase(loadRoster.rejected, (state, action) => {
        if (state.requestId === action.meta.requestId) {
          state.status = 'failed';
          state.records = [];
        }
      }),
});
export default slice.reducer;
