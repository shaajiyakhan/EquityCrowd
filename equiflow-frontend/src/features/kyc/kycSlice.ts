import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axiosInstance from '../../utils/axiosInstance';
import axios from 'axios';

export interface KycProfile {
  userId: string;
  fullName: string;
  email: string;
  companyName: string;
  contactPhone: string;
  country: string;
  kycStatus: 'PENDING' | 'APPROVED' | 'REJECTED' | 'NOT_APPLIED';
}

export interface KycApplyPayload {
  companyName: string;
  contactPhone: string;
  country: string;
  panNumber: string;
  aadhaarNumber: string;
}

interface KycState {
  profile: KycProfile | null;
  loading: boolean;
  error: string | null;
  applySuccess: boolean;
}

const initialState: KycState = {
  profile: null,
  loading: false,
  error: null,
  applySuccess: false,
};

// ← now hits /Kyc/profile to get full profile data
export const fetchKycProfile = createAsyncThunk(
  'kyc/fetchProfile',
  async (_, thunkAPI) => {
    try {
      const res = await axiosInstance.get('/Kyc/profile');
      return res.data as KycProfile;
    } catch (e) {
      if (axios.isAxiosError(e))
        return thunkAPI.rejectWithValue(
          e.response?.data?.error ||
          e.response?.data?.Error ||
          'Failed to fetch profile'
        );
      return thunkAPI.rejectWithValue('Failed to fetch profile');
    }
  }
);

// ← now accepts form data as argument
export const applyKyc = createAsyncThunk(
  'kyc/apply',
  async (payload: KycApplyPayload, thunkAPI) => {
    try {
      await axiosInstance.post('/Kyc/apply', payload);
      return true;
    } catch (e) {
      if (axios.isAxiosError(e))
        return thunkAPI.rejectWithValue(
          e.response?.data?.error ||
          e.response?.data?.Error ||
          'KYC application failed'
        );
      return thunkAPI.rejectWithValue('KYC application failed');
    }
  }
);

// ← polls only status, lightweight
export const pollKycStatus = createAsyncThunk(
  'kyc/pollStatus',
  async (_, thunkAPI) => {
    try {
      const res = await axiosInstance.get('/Kyc/status');
      return res.data.kycStatus as string;
    } catch (e) {
      if (axios.isAxiosError(e))
        return thunkAPI.rejectWithValue(
          e.response?.data?.error || 'Failed to poll status'
        );
      return thunkAPI.rejectWithValue('Failed to poll status');
    }
  }
);

const kycSlice = createSlice({
  name: 'kyc',
  initialState,
  reducers: {
    clearKycError(state) { state.error = null; },
    resetApplySuccess(state) { state.applySuccess = false; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchKycProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchKycProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.profile = action.payload;
      })
      .addCase(fetchKycProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(applyKyc.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(applyKyc.fulfilled, (state) => {
        state.loading = false;
        state.applySuccess = true;
        if (state.profile) state.profile.kycStatus = 'PENDING';
      })
      .addCase(applyKyc.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Only update the kycStatus field, leave rest of profile intact
      .addCase(pollKycStatus.fulfilled, (state, action) => {
        if (state.profile) {
          state.profile.kycStatus = action.payload as KycProfile['kycStatus'];
        }
      });
  },
});

export const { clearKycError, resetApplySuccess } = kycSlice.actions;
export default kycSlice.reducer;