import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axiosInstance from '../../utils/axiosInstance';
import axios from 'axios';

// Register
export const registerUser = createAsyncThunk(
  'auth/register',
  async (userData: { email: string; password: string; role: string }, thunkAPI) => {
    try {
      const response = await axiosInstance.post('/Auth/register', userData);
      return response.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        const message =
          error.response?.data?.error ||
          error.response?.data?.Error ||
          error.response?.data?.errors?.Password?.[0] ||
          error.response?.data?.errors?.Email?.[0] ||
          'Registration failed';
        return thunkAPI.rejectWithValue(message);
      }
      return thunkAPI.rejectWithValue('Registration failed');
    }
  }
);

// Login
export const loginUser = createAsyncThunk(
  'auth/login',
  async (userData: { email: string; password: string }, thunkAPI) => {
    try {
      const response = await axiosInstance.post('/Auth/login', userData);
      return response.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        const message =
          error.response?.data?.error ||
          error.response?.data?.Error ||
          'Login failed';
        return thunkAPI.rejectWithValue(message);
      }
      return thunkAPI.rejectWithValue('Login failed');
    }
  }
);

interface AuthState {
  token: string | null;
  userId: string | null;
  email: string | null;
  role: string | null;
  loading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  token: localStorage.getItem('token'),
  userId: localStorage.getItem('userId'),
  email: localStorage.getItem('email'),
  role: localStorage.getItem('role'),
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout(state) {
      state.token = null;
      state.userId = null;
      state.email = null;
      state.role = null;
      localStorage.removeItem('token');
      localStorage.removeItem('userId');
      localStorage.removeItem('email');
      localStorage.removeItem('role');
    },
    clearError(state) {
      state.error = null;
    },
    // ✅ NEW: Forces clean state on every page load (fixes "Signing in..." bug)
    reset(state) {
      state.loading = false;
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.token = action.payload.token;
        state.userId = action.payload.userId;
        state.email = action.payload.email;
        state.role = action.payload.role;
        localStorage.setItem('token', action.payload.token);
        localStorage.setItem('userId', action.payload.userId);
        localStorage.setItem('email', action.payload.email);
        localStorage.setItem('role', action.payload.role);
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { logout, clearError, reset } = authSlice.actions;
export default authSlice.reducer;