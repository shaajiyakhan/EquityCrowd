import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import campaignReducer from '../features/campaign/campaignSlice';
import kycReducer from '../features/kyc/kycSlice';
import adminReducer from '../features/admin/adminSlice';
import investorReducer from '../features/investor/investorSlice';

const STORAGE_KEY = 'ecf_auth';

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { auth: JSON.parse(raw) } : undefined;
  } catch (e) {
    console.warn('Could not load auth state:', e);
    return undefined;
  }
}

function saveState(state: ReturnType<typeof store.getState>) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.auth));
  } catch (e) {
    console.warn('Could not save auth state:', e);
  }
}

export const store = configureStore({
  reducer: {
    auth: authReducer,
    campaign: campaignReducer,
    kyc: kycReducer,
    admin: adminReducer,
    investor: investorReducer,
  },
  preloadedState: loadState(),
});

store.subscribe(() => saveState(store.getState()));

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;