import { create } from 'zustand';

export const useAnnouncementStore = create((set) => ({
  title: '',
  message: '',
  error: '',
  setTitle: (title) => set({ title }),
  setMessage: (message) => set({ message }),
  setError: (error) => set({ error }),
  resetForm: () => set({ title: '', message: '', error: '' }),
}));
