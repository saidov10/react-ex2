import { create } from 'zustand';
import { axiosRequest } from '../services/axiosRequest';

export interface Debt {
  id: string;
  contact_id: string;
  direction: 'they_owe_me' | 'i_owe_them';
  amount: number;
  currency: string;
  description: string | null;
  due_date: string | null;
  status: 'pending' | 'partial' | 'paid';
  created_at: string;
}

export interface PaymentLog {
  id: string;
  amount: number;
  note: string | null;
  paid_at: string;
  debt_description?: string;
  contact_name?: string;
  currency?: string;
}

interface DebtState {
  debts: Debt[];
  payments: Record<string, PaymentLog[]>;
  isLoading: boolean;
  error: string | null;
  fetchDebts: (queryStr?: string) => Promise<void>;
  createDebt: (payload: any) => Promise<Debt>;
  updateDebt: (id: string, payload: any) => Promise<Debt>;
  deleteDebt: (id: string) => Promise<void>;
  fetchPayments: (debtId: string) => Promise<PaymentLog[]>;
  addPayment: (debtId: string, payload: any) => Promise<PaymentLog>;
}

export const useDebtStore = create<DebtState>((set, get) => ({
  debts: [],
  payments: {},
  isLoading: false,
  error: null,

  fetchDebts: async (queryStr = '') => {
    set({ isLoading: true, error: null });
    try {
      const data: any = await axiosRequest.get(`/api/debts${queryStr}`);
      set({ debts: data, isLoading: false });
    } catch (err: any) {
      set({ error: err.message || 'Failed to fetch debts', isLoading: false });
      throw err;
    }
  },

  createDebt: async (payload) => {
    set({ error: null });
    try {
      const newDebt: any = await axiosRequest.post('/api/debts', payload);
      set((state) => ({ debts: [...state.debts, newDebt] }));
      return newDebt;
    } catch (err: any) {
      set({ error: err.message || 'Failed to create debt' });
      throw err;
    }
  },

  updateDebt: async (id, payload) => {
    set({ error: null });
    try {
      const updatedDebt: any = await axiosRequest.patch(`/api/debts/${id}`, payload);
      set((state) => ({
        debts: state.debts.map((d) => (d.id === id ? updatedDebt : d)),
      }));
      return updatedDebt;
    } catch (err: any) {
      set({ error: err.message || 'Failed to update debt' });
      throw err;
    }
  },

  deleteDebt: async (id) => {
    set({ error: null });
    try {
      await axiosRequest.delete(`/api/debts/${id}`);
      set((state) => ({
        debts: state.debts.filter((d) => d.id !== id),
      }));
    } catch (err: any) {
      set({ error: err.message || 'Failed to delete debt' });
      throw err;
    }
  },

  fetchPayments: async (debtId) => {
    set({ error: null });
    try {
      const list: any = await axiosRequest.get(`/api/debts/${debtId}/payments`);
      set((state) => ({
        payments: { ...state.payments, [debtId]: list },
      }));
      return list;
    } catch (err: any) {
      set({ error: err.message || 'Failed to fetch payments' });
      throw err;
    }
  },

  addPayment: async (debtId, payload) => {
    set({ error: null });
    try {
      const response: any = await axiosRequest.post(`/api/debts/${debtId}/payments`, payload);
      const newPayment = response.payment;
      const updatedDebt = response.debt;
      const list = get().payments[debtId] || [];
      set((state) => ({
        payments: { ...state.payments, [debtId]: [...list, newPayment] },
        debts: state.debts.map((d) => (d.id === debtId ? updatedDebt : d)),
      }));
      return newPayment;
    } catch (err: any) {
      set({ error: err.message || 'Failed to add payment' });
      throw err;
    }
  },
}));
