import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import StorageService from '../../services/storage-service';

const STORAGE_KEY = 'homekeep.session.v1';

export interface SessionState {
  accessToken: string | null;
  refreshToken: string | null;
  userId: number | null;
  email: string | null;
}

export interface AuthState {
  session: SessionState;
}

const stored = StorageService.get<SessionState>(STORAGE_KEY);

const initialState: AuthState = {
  session: stored ?? {
    accessToken: null,
    refreshToken: null,
    userId: null,
    email: null,
  },
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setSession(state: AuthState, action: PayloadAction<SessionState>) {
      state.session = action.payload;
      StorageService.set(STORAGE_KEY, state.session);
    },
    clearSession(state: AuthState) {
      state.session = { accessToken: null, refreshToken: null, userId: null, email: null };
      StorageService.remove(STORAGE_KEY);
    },
  },
});

export const { setSession, clearSession } = authSlice.actions;
export default authSlice.reducer;
