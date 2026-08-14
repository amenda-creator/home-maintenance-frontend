import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import StorageService from '../../services/storage-service';

const STORAGE_KEY = 'homekeep.app.v1';

export interface AppState {
  selectedHouseholdId: number | null;
}

const stored = StorageService.get<AppState>(STORAGE_KEY);

const initialState: AppState = stored ?? {
  selectedHouseholdId: null,
};

const appSlice = createSlice({
  name: 'app',
  initialState,
  reducers: {
    setSelectedHouseholdId(state: AppState, action: PayloadAction<number | null>) {
      state.selectedHouseholdId = action.payload;
      StorageService.set(STORAGE_KEY, state);
    },
  },
});

export const { setSelectedHouseholdId } = appSlice.actions;
export default appSlice.reducer;
