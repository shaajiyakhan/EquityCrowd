import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import axiosInstance from '../../utils/axiosInstance';
import axios from 'axios';

export interface PublicCampaign {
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

export interface CheckoutResponse {
  paymentId: string;
  razorpayOrderId: string;
  amount: number;
  currency: string;
  keyId: string;
}

export interface PaymentHistory {
  paymentId: string;
  campaignId: string;
  amount: number;
  currency: string;
  status: string;
  gatewayOrderId: string;
  gatewayTxnId: string | null;
  createdAt: string;
  confirmedAt: string | null;
}

export interface ShareAllocation {
  allocationId: string;
  campaignId: string;
  paymentId: string;
  sharesAllocated: number;
  amountEffective: number;
  sharePrice: number;
  allocatedAt: string;
}

interface InvestorState {
  campaigns: PublicCampaign[];
  payments: PaymentHistory[];
  allocations: ShareAllocation[];
  checkoutData: CheckoutResponse | null;
  loading: boolean;
  paymentLoading: boolean;
  error: string | null;
}

const initialState: InvestorState = {
  campaigns: [],
  payments: [],
  allocations: [],
  checkoutData: null,
  loading: false,
  paymentLoading: false,
  error: null,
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

export const fetchPublicCampaigns = createAsyncThunk(
  'investor/fetchCampaigns',
  async (_, thunkAPI) => {
    try {
      const res = await axiosInstance.get('/Campaign');
      return res.data as PublicCampaign[];
    } catch (e) {
      return thunkAPI.rejectWithValue(extractError(e, 'Failed to fetch campaigns'));
    }
  }
);

export const createCheckout = createAsyncThunk(
  'investor/createCheckout',
  async (
    { campaignId, amount }: { campaignId: string; amount: number },
    thunkAPI
  ) => {
    try {
      const res = await axiosInstance.post('/payment/checkout', {
        campaignId,
        amount,
      });
      return res.data as CheckoutResponse;
    } catch (e) {
      return thunkAPI.rejectWithValue(extractError(e, 'Failed to initiate payment'));
    }
  }
);

export const verifyPayment = createAsyncThunk(
  'investor/verifyPayment',
  async (
    payload: {
      razorpayOrderId: string;
      razorpayPaymentId: string;
      razorpaySignature: string;
    },
    thunkAPI
  ) => {
    try {
      const res = await axiosInstance.post('/payment/webhook', payload);
      return res.data;
    } catch (e) {
      return thunkAPI.rejectWithValue(extractError(e, 'Payment verification failed'));
    }
  }
);

export const fetchMyPayments = createAsyncThunk(
  'investor/fetchMyPayments',
  async (_, thunkAPI) => {
    try {
      const res = await axiosInstance.get('/payment/my-payments');
      return res.data as PaymentHistory[];
    } catch (e) {
      return thunkAPI.rejectWithValue(extractError(e, 'Failed to fetch payments'));
    }
  }
);

export const fetchMyAllocations = createAsyncThunk(
  'investor/fetchMyAllocations',
  async (_, thunkAPI) => {
    try {
      const res = await axiosInstance.get('/payment/my-allocations');
      return res.data as ShareAllocation[];
    } catch (e) {
      return thunkAPI.rejectWithValue(extractError(e, 'Failed to fetch allocations'));
    }
  }
);

const investorSlice = createSlice({
  name: 'investor',
  initialState,
  reducers: {
    clearCheckout(state) {
      state.checkoutData = null;
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    const setPending = (state: InvestorState) => {
      state.loading = true;
      state.error = null;
    };

    builder
      // Campaigns
      .addCase(fetchPublicCampaigns.pending, setPending)
      .addCase(fetchPublicCampaigns.fulfilled, (state, action) => {
        state.loading = false;
        state.campaigns = action.payload;
      })
      .addCase(fetchPublicCampaigns.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Checkout
      .addCase(createCheckout.pending, (state) => {
        state.paymentLoading = true;
        state.error = null;
      })
      .addCase(createCheckout.fulfilled, (state, action) => {
        state.paymentLoading = false;
        state.checkoutData = action.payload;
      })
      .addCase(createCheckout.rejected, (state, action) => {
        state.paymentLoading = false;
        state.error = action.payload as string;
      })

      // Verify
      .addCase(verifyPayment.pending, (state) => {
        state.paymentLoading = true;
      })
      .addCase(verifyPayment.fulfilled, (state) => {
        state.paymentLoading = false;
        state.checkoutData = null;
      })
      .addCase(verifyPayment.rejected, (state, action) => {
        state.paymentLoading = false;
        state.error = action.payload as string;
      })

      // Payments
      .addCase(fetchMyPayments.pending, setPending)
      .addCase(fetchMyPayments.fulfilled, (state, action) => {
        state.loading = false;
        state.payments = action.payload;
      })
      .addCase(fetchMyPayments.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Allocations
      .addCase(fetchMyAllocations.pending, setPending)
      .addCase(fetchMyAllocations.fulfilled, (state, action) => {
        state.loading = false;
        state.allocations = action.payload;
      })
      .addCase(fetchMyAllocations.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearCheckout, clearError } = investorSlice.actions;
export default investorSlice.reducer;