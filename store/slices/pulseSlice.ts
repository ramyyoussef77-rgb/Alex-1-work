
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { RootState } from '../store';
import { PredictedEvent, PatternInsights, FeedbackType, PredictedEventsResponse } from '../../types';
import { MyAlexBackendService } from '../../services/myAlexService';

type ConfidenceFilter = 'all' | 'high' | 'medium';

interface PulseState {
  events: PredictedEvent[];
  insights: PatternInsights | null;
  loading: boolean;
  error: string | null;
  filter: ConfidenceFilter;
}

const initialState: PulseState = {
  events: [],
  insights: null,
  loading: false,
  error: null,
  filter: 'all',
};

// Async Thunks
export const fetchPulseData = createAsyncThunk<
  PredictedEventsResponse,
  void,
  { extra: { service: MyAlexBackendService } }
>('pulse/fetchData', async (_, { extra: { service } }) => {
  return service.getPredictedEvents();
});

export const sendEventFeedback = createAsyncThunk<
  { success: boolean },
  { eventId: string; userId: string; feedbackType: FeedbackType },
  { extra: { service: MyAlexBackendService } }
>('pulse/sendFeedback', async (args, { extra: { service } }) => {
  return service.sendEventFeedback(args.eventId, args.userId, args.feedbackType);
});


const pulseSlice = createSlice({
  name: 'pulse',
  initialState,
  reducers: {
    setFilter: (state, action: PayloadAction<ConfidenceFilter>) => {
      state.filter = action.payload;
    },
  },
  extraReducers: (builder) => {
    // fetchPulseData
    builder.addCase(fetchPulseData.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchPulseData.fulfilled, (state, action: PayloadAction<PredictedEventsResponse>) => {
      state.loading = false;
      state.events = action.payload.validated_events;
      state.insights = action.payload.pattern_insights;
    });
    builder.addCase(fetchPulseData.rejected, (state, action) => {
      state.loading = false;
      state.error = action.error.message || 'Failed to fetch local pulse data.';
    });

    // sendEventFeedback
    builder.addCase(sendEventFeedback.pending, (state) => {
        // Optionally handle feedback submission loading state
    });
    builder.addCase(sendEventFeedback.fulfilled, (state, action) => {
        console.log('Feedback sent successfully:', action.payload);
    });
    builder.addCase(sendEventFeedback.rejected, (state, action) => {
        console.error('Feedback submission failed:', action.error.message);
        // Optionally handle feedback submission error state
    });
  },
});

export const { setFilter } = pulseSlice.actions;
export const selectPulse = (state: RootState) => state.pulse;
export default pulseSlice.reducer;
