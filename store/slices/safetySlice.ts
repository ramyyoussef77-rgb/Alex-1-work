
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { RootState } from '../store';
import { SafetyNetResponse } from '../../types';
import { MyAlexBackendService } from '../../services/myAlexService';

interface SafetyState {
  data: SafetyNetResponse | null;
  loading: boolean;
  error: string | null;
}

const initialState: SafetyState = {
  data: null,
  loading: false,
  error: null,
};

// Async Thunk
export const fetchSafetyData = createAsyncThunk<
  SafetyNetResponse,
  void,
  { extra: { service: MyAlexBackendService } }
>('safety/fetchData', async (_, { extra: { service } }) => {
  return service.getSafetyNetData();
});

const safetySlice = createSlice({
  name: 'safety',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchSafetyData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSafetyData.fulfilled, (state, action: PayloadAction<SafetyNetResponse>) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(fetchSafetyData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch safety data.';
      });
  },
});

export const selectSafety = (state: RootState) => state.safety;
export default safetySlice.reducer;
