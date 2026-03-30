import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axiosInstance from '../../utils/axiosInstance';
import axios from 'axios';

export interface Campaign {
  campaignId: string;
  ownerUserId: string;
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
}

export interface Investor {
  allocationId: string;
  userId: string;
  fullName: string;
  email: string;
  sharesAllocated: number;
  amountEffective: number;
  sharePrice: number;
  allocatedAt: string;
}

interface CampaignState {
  campaigns: Campaign[];
  selectedCampaign: Campaign | null;
  investors: Investor[];
  loading: boolean;
  error: string | null;
  investorsLoading: boolean;
  investorsError: string | null;
}

const initialState: CampaignState = {
  campaigns: [],
  selectedCampaign: null,
  investors: [],
  loading: false,
  error: null,
  investorsLoading: false,
  investorsError: null,
};

const extractError = (error: unknown, fallback: string): string => {
  if (axios.isAxiosError(error))
    return (
      error.response?.data?.Error ||
      error.response?.data?.error ||
      fallback
    );
  return fallback;
};

export const fetchMyCampaigns = createAsyncThunk(
  'campaign/fetchMine',
  async (_, thunkAPI) => {
    try {
      const res = await axiosInstance.get('/Campaign/mine');
      return res.data as Campaign[];
    } catch (e) {
      return thunkAPI.rejectWithValue(extractError(e, 'Failed to fetch campaigns'));
    }
  }
);

export const createCampaign = createAsyncThunk(
  'campaign/create',
  async (data: Partial<Campaign>, thunkAPI) => {
    try {
      const res = await axiosInstance.post('/Campaign', data);
      return res.data as Campaign;
    } catch (e) {
      return thunkAPI.rejectWithValue(extractError(e, 'Failed to create campaign'));
    }
  }
);

export const updateCampaign = createAsyncThunk(
  'campaign/update',
  async ({ id, data }: { id: string; data: Partial<Campaign> }, thunkAPI) => {
    try {
      const res = await axiosInstance.put(`/Campaign/${id}`, data);
      return res.data as Campaign;
    } catch (e) {
      return thunkAPI.rejectWithValue(extractError(e, 'Failed to update campaign'));
    }
  }
);

export const updateCampaignStatus = createAsyncThunk(
  'campaign/updateStatus',
  async ({ id, status }: { id: string; status: string }, thunkAPI) => {
    try {
      const res = await axiosInstance.patch(`/Campaign/${id}/status`, { status });
      return res.data as Campaign;
    } catch (e) {
      return thunkAPI.rejectWithValue(extractError(e, 'Failed to update status'));
    }
  }
);

export const fetchCampaignInvestors = createAsyncThunk(
  'campaign/fetchInvestors',
  async (campaignId: string, thunkAPI) => {
    try {
      const res = await axiosInstance.get(`/Campaign/${campaignId}/investors`);
      return res.data as Investor[];
    } catch (e) {
      return thunkAPI.rejectWithValue(extractError(e, 'Failed to fetch investors'));
    }
  }
);

const campaignSlice = createSlice({
  name: 'campaign',
  initialState,
  reducers: {
    setSelectedCampaign(state, action) {
      state.selectedCampaign = action.payload;
    },
    clearCampaignError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    const setPending = (state: CampaignState) => {
      state.loading = true;
      state.error = null;
    };

    builder
      .addCase(fetchMyCampaigns.pending, setPending)
      .addCase(fetchMyCampaigns.fulfilled, (state, action) => {
        state.loading = false;
        state.campaigns = action.payload;
      })
      .addCase(fetchMyCampaigns.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(createCampaign.pending, setPending)
      .addCase(createCampaign.fulfilled, (state, action) => {
        state.loading = false;
        state.campaigns.unshift(action.payload);
      })
      .addCase(createCampaign.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(updateCampaign.pending, setPending)
      .addCase(updateCampaign.fulfilled, (state, action) => {
        state.loading = false;
        const idx = state.campaigns.findIndex(
          (c) => c.campaignId === action.payload.campaignId
        );
        if (idx !== -1) state.campaigns[idx] = action.payload;
        if (state.selectedCampaign?.campaignId === action.payload.campaignId)
          state.selectedCampaign = action.payload;
      })
      .addCase(updateCampaign.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(updateCampaignStatus.pending, setPending)
      .addCase(updateCampaignStatus.fulfilled, (state, action) => {
        state.loading = false;
        const idx = state.campaigns.findIndex(
          (c) => c.campaignId === action.payload.campaignId
        );
        if (idx !== -1) state.campaigns[idx] = action.payload;
        if (state.selectedCampaign?.campaignId === action.payload.campaignId)
          state.selectedCampaign = action.payload;
      })
      .addCase(updateCampaignStatus.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // ── Investors — uses its own loading/error flags ──────────────────────
      .addCase(fetchCampaignInvestors.pending, (state) => {
        state.investorsLoading = true;
        state.investorsError = null;
      })
      .addCase(fetchCampaignInvestors.fulfilled, (state, action) => {
        state.investorsLoading = false;
        state.investors = action.payload;
      })
      .addCase(fetchCampaignInvestors.rejected, (state, action) => {
        state.investorsLoading = false;
        state.investorsError = action.payload as string;
      });
  },
});

export const { setSelectedCampaign, clearCampaignError } = campaignSlice.actions;
export default campaignSlice.reducer;