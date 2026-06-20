import { create } from 'zustand';
import { axiosRequest, getAccessToken, clearTokens, setTokens } from '../services/axiosRequest';

export interface User {
  id: string;
  name: string;
  email: string;
  created_at: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (name: string) => Promise<void>;
  clearError: () => void;
  checkAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,

  login: async (email, password) => {
    set({ error: null });
    try {
      const response: any = await axiosRequest.post('/api/auth/login', { email, password });
      setTokens(response.accessToken, response.refreshToken);
      set({ user: response.user, isAuthenticated: true });
    } catch (err: any) {
      set({ error: err.message || 'Login failed' });
      throw err;
    }
  },

  register: async (name, email, password) => {
    set({ error: null });
    try {
      const response: any = await axiosRequest.post('/api/auth/register', { name, email, password });
      setTokens(response.accessToken, response.refreshToken);
      set({ user: response.user, isAuthenticated: true });
    } catch (err: any) {
      set({ error: err.message || 'Registration failed' });
      throw err;
    }
  },

  logout: async () => {
    const refreshToken = localStorage.getItem('refreshToken');
    if (refreshToken) {
      try {
        await axiosRequest.post('/api/auth/logout', { refreshToken });
      } catch (err) {
        console.error('Failed to notify logout endpoint:', err);
      }
    }
    clearTokens();
    set({ user: null, isAuthenticated: false });
  },

  updateUser: async (name) => {
    set({ error: null });
    try {
      const updatedUser: any = await axiosRequest.patch('/api/users/me', { name });
      set({ user: updatedUser });
    } catch (err: any) {
      set({ error: err.message || 'Failed to update user' });
      throw err;
    }
  },

  clearError: () => set({ error: null }),

  checkAuth: async () => {
    const token = getAccessToken();
    if (!token) {
      set({ isLoading: false, isAuthenticated: false });
      return;
    }
    try {
      const userData: any = await axiosRequest.get('/api/users/me');
      set({ user: userData, isAuthenticated: true });
    } catch (err) {
      console.error('Failed to fetch user profile:', err);
      clearTokens();
      set({ user: null, isAuthenticated: false });
    } finally {
      set({ isLoading: false });
    }
  },
}));
