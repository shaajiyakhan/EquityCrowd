import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import axiosInstance from '../../utils/axiosInstance';
import axios from 'axios';

export interface AdminCampaign {
  campaignId: string;
  title: string;
  description: string;
  sector: string;
  goalAmount: number;
  minSuccessAmount: number;
  sharePrice: number;
  totalSharesOffered: number;
  minInvestment: number;
  maxInvestment: number | null;
  startAt: string;
  endAt: string;
  status: string;
  thumbnailUrl: string | null;
  createdAt: string;
  updatedAt: string;
  issuerUserId: string;
  issuerEmail: string;
}

export interface AdminIssuer {
  userId: string;
  email: string;
  status: string;
  createdAt: string;
  companyName: string | null;
  contactPhone: string | null;
  country: string | null;
  kycStatus: string | null;
  campaignCount: number;
}

export interface AdminInvestorAllocation {
  allocationId: string;
  campaignId: string;
  campaignTitle: string;
  sharesAllocated: number;
  amountEffective: number;
  sharePrice: number;
  allocatedAt: string;
}

export interface AdminInvestor {
  userId: string;
  email: string;
  status: string;
  createdAt: string;
  allocations: AdminInvestorAllocation[];
}

interface AdminState {
  campaigns: AdminCampaign[];
  issuers: AdminIssuer[];
  investors: AdminInvestor[];
  loading: boolean;
  error: string | null;
}

const initialState: AdminState = {
  campaigns: [],
  issuers: [],
  investors: [],
  loading: false,
  error: null,
};

// Same extractError pattern as campaignSlice
const extractError = (error: unknown, fallback: string): string => {
  if (axios.isAxiosError(error))
    return (
      error.response?.data?.Error ||
      error.response?.data?.error ||
      fallback
    );
  return fallback;
};

export const fetchAdminCampaigns = createAsyncThunk(
  'admin/fetchCampaigns',
  async (status: string | null = null, thunkAPI) => {
    try {
      const url = status ? `/admin/campaigns?status=${status}` : '/admin/campaigns';
      const res = await axiosInstance.get(url);
      return res.data as AdminCampaign[];
    } catch (e) {
      return thunkAPI.rejectWithValue(extractError(e, 'Failed to fetch campaigns'));
    }
  }
);

export const fetchAdminIssuers = createAsyncThunk(
  'admin/fetchIssuers',
  async (_, thunkAPI) => {
    try {
      const res = await axiosInstance.get('/admin/issuers');
      return res.data as AdminIssuer[];
    } catch (e) {
      return thunkAPI.rejectWithValue(extractError(e, 'Failed to fetch issuers'));
    }
  }
);

export const fetchAdminInvestors = createAsyncThunk(
  'admin/fetchInvestors',
  async (_, thunkAPI) => {
    try {
      const res = await axiosInstance.get('/admin/investors');
      return res.data as AdminInvestor[];
    } catch (e) {
      return thunkAPI.rejectWithValue(extractError(e, 'Failed to fetch investors'));
    }
  }
);

export const approveCampaign = createAsyncThunk(
  'admin/approveCampaign',
  async ({ id, status }: { id: string; status: string }, thunkAPI) => {
    try {
      const res = await axiosInstance.patch(`/Campaign/${id}/status`, { status });
      return res.data as AdminCampaign;
    } catch (e) {
      return thunkAPI.rejectWithValue(extractError(e, 'Failed to update campaign status'));
    }
  }
);

const setPending = (state: AdminState) => {
  state.loading = true;
  state.error = null;
};

const adminSlice = createSlice({
  name: 'admin',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Campaigns
      .addCase(fetchAdminCampaigns.pending, setPending)
      .addCase(fetchAdminCampaigns.fulfilled, (state, action) => {
        state.loading = false;
        state.campaigns = action.payload;
      })
      .addCase(fetchAdminCampaigns.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Issuers
      .addCase(fetchAdminIssuers.pending, setPending)
      .addCase(fetchAdminIssuers.fulfilled, (state, action) => {
        state.loading = false;
        state.issuers = action.payload;
      })
      .addCase(fetchAdminIssuers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Investors
      .addCase(fetchAdminInvestors.pending, setPending)
      .addCase(fetchAdminInvestors.fulfilled, (state, action) => {
        state.loading = false;
        state.investors = action.payload;
      })
      .addCase(fetchAdminInvestors.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Approve / status update
      .addCase(approveCampaign.fulfilled, (state, action) => {
        const updated = action.payload;
        const idx = state.campaigns.findIndex(
          (c) => c.campaignId === updated.campaignId
        );
        if (idx !== -1) state.campaigns[idx] = updated;
      });
  },
});

export default adminSlice.reducer;