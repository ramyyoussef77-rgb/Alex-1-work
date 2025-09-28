
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { RootState } from '../store';
import { RoomSuggestion, DiscussionStarter } from '../../types';
import { MyAlexBackendService } from '../../services/myAlexService';

interface CommunityData {
    suggestions: RoomSuggestion[];
    topics: DiscussionStarter[];
}

interface CommunityState extends CommunityData {
  loading: boolean;
  error: string | null;
}

const initialState: CommunityState = {
  suggestions: [],
  topics: [],
  loading: false,
  error: null,
};

// Async Thunk
export const fetchCommunityData = createAsyncThunk<
  CommunityData,
  string, // userId
  { extra: { service: MyAlexBackendService } }
>('community/fetchData', async (userId, { extra: { service } }) => {
    // Fetch in parallel for better performance
    const [suggestionsResponse, topicsResponse] = await Promise.all([
        service.getRoomSuggestions(userId),
        service.getTrendingTopics()
    ]);
    return {
        suggestions: suggestionsResponse.room_suggestions || [],
        topics: topicsResponse.discussion_starters || []
    };
});

const communitySlice = createSlice({
  name: 'community',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCommunityData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCommunityData.fulfilled, (state, action: PayloadAction<CommunityData>) => {
        state.loading = false;
        state.suggestions = action.payload.suggestions;
        state.topics = action.payload.topics;
      })
      .addCase(fetchCommunityData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch community data.';
      });
  },
});

export const selectCommunity = (state: RootState) => state.community;
export default communitySlice.reducer;
