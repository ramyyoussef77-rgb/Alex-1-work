
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { RootState } from '../store';
import { CulturalResponse, Settings, UserType, HistoricalContextResponse } from '../../types';
import { MyAlexBackendService } from '../../services/myAlexService';

interface CompassState {
  response: CulturalResponse | null;
  loading: boolean;
  error: string | null;
  isFromCache: boolean;
}

const initialState: CompassState = {
  response: null,
  loading: false,
  error: null,
  isFromCache: false,
};

// Async Thunks
export const fetchGenerativeResponse = createAsyncThunk<
  CulturalResponse,
  { query: string; userType: UserType; settings: Settings },
  { extra: { service: MyAlexBackendService } }
>('compass/fetchGenerative', async (args, { extra: { service } }) => {
  return service.getGenerativeResponse(args.query, args.userType, args.settings);
});

export const fetchHistoricalContext = createAsyncThunk<
  CulturalResponse,
  { latitude: number; longitude: number; settings: Settings },
  { extra: { service: MyAlexBackendService } }
>('compass/fetchHistorical', async (args, { extra: { service } }) => {
    const response: HistoricalContextResponse = await service.getHistoricalContext(args.latitude, args.longitude, args.settings);
    // Transform the n8n response shape to the UI's expected shape
    return {
        answer: response.historical_context,
        followUpQuestions: [
            `Tell me more about the ${response.location_info.historical_period} era here.`,
            `What is the cultural significance of ${response.location_info.name} today?`
        ],
        eraDetails: response.era_details
    };
});


const compassSlice = createSlice({
  name: 'compass',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    const handlePending = (state: CompassState) => {
      state.loading = true;
      state.error = null;
      state.response = null;
      state.isFromCache = false;
    };
    const handleRejected = (state: CompassState, action: any) => {
      state.loading = false;
      state.error = action.error.message || 'An unknown error occurred.';
    };

    // fetchGenerativeResponse
    builder.addCase(fetchGenerativeResponse.pending, handlePending);
    builder.addCase(fetchGenerativeResponse.fulfilled, (state, action: PayloadAction<CulturalResponse>) => {
        state.loading = false;
        state.response = action.payload;
    });
    builder.addCase(fetchGenerativeResponse.rejected, handleRejected);

    // fetchHistoricalContext
    builder.addCase(fetchHistoricalContext.pending, handlePending);
    builder.addCase(fetchHistoricalContext.fulfilled, (state, action: PayloadAction<CulturalResponse>) => {
        state.loading = false;
        state.response = action.payload;
    });
    builder.addCase(fetchHistoricalContext.rejected, handleRejected);
  },
});

export const selectCompass = (state: RootState) => state.compass;
export default compassSlice.reducer;
