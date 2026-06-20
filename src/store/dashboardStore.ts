import { create } from 'zustand';
import { axiosRequest } from '../services/axiosRequest';
import type { PaymentLog } from './debtStore';

export interface DashboardData {
  totals: {
    they_owe_me: number;
    i_owe_them: number;
  };
  outstanding: {
    they_owe_me: number;
    i_owe_them: number;
    net_balance: number;
  };
  counts: {
    pending: number;
    partial: number;
    paid: number;
    total: number;
  };
  contacts_count: number;
  upcoming_due: Array<{
    id: string;
    amount: number;
    currency: string;
    direction: 'they_owe_me' | 'i_owe_them';
    due_date: string | null;
    status: 'pending' | 'partial' | 'paid';
    contact_name: string;
  }>;
}

interface DashboardState {
  summary: DashboardData | null;
  recentPayments: PaymentLog[];
  isLoading: boolean;
  error: string | null;
  fetchSummary: () => Promise<void>;
  fetchRecentPayments: (allDebts: any[], allContacts: any[]) => Promise<void>;
  loadAllDashboardData: (allDebts: any[], allContacts: any[]) => Promise<void>;
}

export const useDashboardStore = create<DashboardState>((set, get) => ({
  summary: null,
  recentPayments: [],
  isLoading: false,
  error: null,

  fetchSummary: async () => {
    try {
      const summaryData: any = await axiosRequest.get('/api/dashboard/summary');
      set({ summary: summaryData });
    } catch (err: any) {
      set({ error: err.message || 'Failed to fetch summary' });
      throw err;
    }
  },

  fetchRecentPayments: async (allDebts, allContacts) => {
    try {
      const contactMap = new Map(allContacts.map((c: any) => [c.id, c.name]));
      const sortedDebts = [...allDebts].sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
      const recentDebts = sortedDebts.slice(0, 5);

      const paymentsPromises = recentDebts.map(async (d: any) => {
        try {
          const list: any = await axiosRequest.get(`/api/debts/${d.id}/payments`);
          return list.map((p: any) => ({
            id: p.id,
            amount: p.amount,
            note: p.note,
            paid_at: p.paid_at || p.created_at,
            debt_description: d.description || 'Reference debt',
            contact_name: contactMap.get(d.contact_id) || 'Contact',
            currency: d.currency,
          }));
        } catch {
          return [];
        }
      });

      const allPaymentsLists = await Promise.all(paymentsPromises);
      const flattenedPayments = allPaymentsLists
        .flat()
        .sort((a, b) => new Date(b.paid_at).getTime() - new Date(a.paid_at).getTime());

      set({ recentPayments: flattenedPayments.slice(0, 5) });
    } catch (err: any) {
      console.error('Failed to load recent payments:', err);
    }
  },

  loadAllDashboardData: async (allDebts, allContacts) => {
    set({ isLoading: true, error: null });
    try {
      await Promise.all([get().fetchSummary(), get().fetchRecentPayments(allDebts, allContacts)]);
    } catch (err: any) {
      set({ error: err.message || 'Failed to load dashboard data' });
    } finally {
      set({ isLoading: false });
    }
  },
}));
