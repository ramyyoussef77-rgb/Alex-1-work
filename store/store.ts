
import { configureStore } from '@reduxjs/toolkit';
import compassReducer from './slices/compassSlice';
import pulseReducer from './slices/pulseSlice';
import communityReducer from './slices/communitySlice';
import safetyReducer from './slices/safetySlice';

export const store = configureStore({
  reducer: {
    compass: compassReducer,
    pulse: pulseReducer,
    community: communityReducer,
    safety: safetyReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
