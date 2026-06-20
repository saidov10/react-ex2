import { create } from 'zustand';
import { axiosRequest } from '../services/axiosRequest';
import type { Debt } from './debtStore';

export interface Contact {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  note: string | null;
  folder_id: string | null;
  created_at: string;
}

interface ContactState {
  contacts: Contact[];
  contactDebts: Record<string, Debt[]>;
  isLoading: boolean;
  isLoadingDebts: boolean;
  error: string | null;
  fetchContacts: (folderId?: string) => Promise<void>;
  createContact: (payload: any) => Promise<Contact>;
  updateContact: (id: string, payload: any) => Promise<Contact>;
  deleteContact: (id: string) => Promise<void>;
  fetchContactDebts: (contactId: string) => Promise<Debt[]>;
}

export const useContactStore = create<ContactState>((set, get) => ({
  contacts: [],
  contactDebts: {},
  isLoading: false,
  isLoadingDebts: false,
  error: null,

  fetchContacts: async (folderId) => {
    set({ isLoading: true, error: null });
    try {
      let endpoint = '/api/contacts';
      if (folderId && folderId !== 'all' && folderId !== 'none') {
        endpoint += `?folder_id=${folderId}`;
      }
      const list: any = await axiosRequest.get(endpoint);
      if (folderId === 'none') {
        set({ contacts: list.filter((c: Contact) => !c.folder_id), isLoading: false });
      } else {
        set({ contacts: list, isLoading: false });
      }
    } catch (err: any) {
      set({ error: err.message || 'Failed to fetch contacts', isLoading: false });
      throw err;
    }
  },

  createContact: async (payload) => {
    set({ error: null });
    try {
      const newContact: any = await axiosRequest.post('/api/contacts', payload);
      set((state) => ({ contacts: [...state.contacts, newContact] }));
      return newContact;
    } catch (err: any) {
      set({ error: err.message || 'Failed to create contact' });
      throw err;
    }
  },

  updateContact: async (id, payload) => {
    set({ error: null });
    try {
      const updatedContact: any = await axiosRequest.patch(`/api/contacts/${id}`, payload);
      set((state) => ({
        contacts: state.contacts.map((c) => (c.id === id ? updatedContact : c)),
      }));
      return updatedContact;
    } catch (err: any) {
      set({ error: err.message || 'Failed to update contact' });
      throw err;
    }
  },

  deleteContact: async (id) => {
    set({ error: null });
    try {
      await axiosRequest.delete(`/api/contacts/${id}`);
      set((state) => ({
        contacts: state.contacts.filter((c) => c.id !== id),
      }));
      if (get().contactDebts[id]) {
        const updatedDebts = { ...get().contactDebts };
        delete updatedDebts[id];
        set({ contactDebts: updatedDebts });
      }
    } catch (err: any) {
      set({ error: err.message || 'Failed to delete contact' });
      throw err;
    }
  },

  fetchContactDebts: async (contactId) => {
    set({ isLoadingDebts: true, error: null });
    try {
      const list: any = await axiosRequest.get(`/api/debts?contact_id=${contactId}`);
      set((state) => ({
        contactDebts: { ...state.contactDebts, [contactId]: list },
        isLoadingDebts: false,
      }));
      return list;
    } catch (err: any) {
      set({ error: err.message || 'Failed to fetch contact debts', isLoadingDebts: false });
      throw err;
    }
  },
}));
