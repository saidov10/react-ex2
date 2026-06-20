import { create } from 'zustand';
import { axiosRequest } from '../services/axiosRequest';

export interface Folder {
  id: string;
  name: string;
  color: string | null;
  created_at: string;
}

interface FolderState {
  folders: Folder[];
  isLoading: boolean;
  error: string | null;
  fetchFolders: () => Promise<void>;
  createFolder: (payload: any) => Promise<Folder>;
  updateFolder: (id: string, payload: any) => Promise<Folder>;
  deleteFolder: (id: string) => Promise<void>;
}

export const useFolderStore = create<FolderState>((set) => ({
  folders: [],
  isLoading: false,
  error: null,

  fetchFolders: async () => {
    set({ isLoading: true, error: null });
    try {
      const data: any = await axiosRequest.get('/api/folders');
      set({ folders: data, isLoading: false });
    } catch (err: any) {
      set({ error: err.message || 'Failed to fetch folders', isLoading: false });
      throw err;
    }
  },

  createFolder: async (payload) => {
    set({ error: null });
    try {
      const newFolder: any = await axiosRequest.post('/api/folders', payload);
      set((state) => ({ folders: [...state.folders, newFolder] }));
      return newFolder;
    } catch (err: any) {
      set({ error: err.message || 'Failed to create folder' });
      throw err;
    }
  },

  updateFolder: async (id, payload) => {
    set({ error: null });
    try {
      const updatedFolder: any = await axiosRequest.patch(`/api/folders/${id}`, payload);
      set((state) => ({
        folders: state.folders.map((f) => (f.id === id ? updatedFolder : f)),
      }));
      return updatedFolder;
    } catch (err: any) {
      set({ error: err.message || 'Failed to update folder' });
      throw err;
    }
  },

  deleteFolder: async (id) => {
    set({ error: null });
    try {
      await axiosRequest.delete(`/api/folders/${id}`);
      set((state) => ({
        folders: state.folders.filter((f) => f.id !== id),
      }));
    } catch (err: any) {
      set({ error: err.message || 'Failed to delete folder' });
      throw err;
    }
  },
}));
