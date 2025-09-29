import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { RootState } from '../store';
import { UserType } from '../../types';

interface UserState {
  id: string;
  profile: UserType;
  isAuthenticated: boolean;
}

const initialState: UserState = {
  // Using a mock user with a random ID for demonstration. In a real app,
  // this would be null initially and populated after a login flow.
  id: `user_${Math.random().toString(36).substr(2, 9)}`,
  profile: UserType.Tourist,
  isAuthenticated: true,
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setUserProfile: (state, action: PayloadAction<UserType>) => {
      state.profile = action.payload;
    },
    // In a real app, you'd have actions for login/logout that set the whole user object
  },
});

export const { setUserProfile } = userSlice.actions;
export const selectUser = (state: RootState) => state.user;
export default userSlice.reducer;
