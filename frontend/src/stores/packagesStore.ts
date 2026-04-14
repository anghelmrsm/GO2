import { create } from 'zustand';
import { supabase } from '../api/client';
import { MOCK_PACKAGES, MOCK_CONTACTS } from '../mocks/data';
import { Contact } from '../components/ContactCard';

interface PackagesState {
  packages: any[];
  contacts: Contact[];
  isLoading: boolean;
  useMockData: boolean;

  fetchPackages: (senderId: string) => Promise<void>;
  fetchContacts: (senderId: string) => Promise<void>;
  addContact: (contact: Omit<Contact, 'id'>) => void;
  removeContact: (contactId: string) => void;
  sendPackageRequest: (packageData: any) => Promise<void>;
}

export const usePackagesStore = create<PackagesState>((set, get) => ({
  packages: [],
  contacts: [],
  isLoading: false,
  useMockData: true,

  fetchPackages: async (senderId: string) => {
    set({ isLoading: true });
    try {
      if (get().useMockData) {
        set({ packages: MOCK_PACKAGES, isLoading: false });
        return;
      }

      const { data, error } = await supabase
        .from('packages')
        .select('*')
        .eq('sender_id', senderId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      set({ packages: data || [], isLoading: false });
    } catch (e) {
      console.error('Error fetching packages:', e);
      set({ isLoading: false });
    }
  },

  fetchContacts: async (senderId: string) => {
    if (get().useMockData) {
      set({ contacts: MOCK_CONTACTS });
      return;
    }
    // TODO: fetch from supabase
  },

  addContact: (contact: Omit<Contact, 'id'>) => {
    const newContact: Contact = { ...contact, id: `c-${Date.now()}` };
    set((state) => ({ contacts: [...state.contacts, newContact] }));
  },

  removeContact: (contactId: string) => {
    set((state) => ({
      contacts: state.contacts.filter((c) => c.id !== contactId),
    }));
  },

  sendPackageRequest: async (packageData: any) => {
    set({ isLoading: true });
    try {
      if (get().useMockData) {
        const newPkg = {
          id: `pkg-${Date.now()}`,
          ...packageData,
          status: 'pending',
        };
        set((state) => ({
          packages: [newPkg, ...state.packages],
          isLoading: false,
        }));
        return;
      }

      const { error } = await supabase.from('packages').insert(packageData);
      if (error) throw error;
    } finally {
      set({ isLoading: false });
    }
  },
}));
