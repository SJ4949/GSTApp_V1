import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { RootState } from './store';

interface AuthState {
  user: any | null;
  token: string | null;
  refreshToken: string | null;
  userType: 'personal' | 'business' | null;
}

const initialState: AuthState = {
  user: null,
  token: null,
  refreshToken: null,
  userType: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<{
        user: any;
        token: string;
        refreshToken?: string | null;
        userType?: 'personal' | 'business';
      }>
    ) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
      // Keep the existing refresh token if the new payload doesn't supply one
      if (action.payload.refreshToken !== undefined) {
        state.refreshToken = action.payload.refreshToken;
      }
      state.userType = action.payload.userType ?? null;
    },
    logOut: (state) => {
      state.user = null;
      state.token = null;
      state.refreshToken = null;
      state.userType = null;
    },
  },
});

export const { setCredentials, logOut } = authSlice.actions;

export default authSlice.reducer;

export const selectCurrentUser = (state: RootState) => state.auth.user;
export const selectCurrentToken = (state: RootState) => state.auth.token;
export const selectUserType = (state: RootState) => state.auth.userType;
