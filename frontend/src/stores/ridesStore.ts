import { create } from 'zustand';
import { supabase } from '../api/client';
import { MOCK_BOOKING_REQUESTS, MOCK_MANIFEST, MOCK_RIDES } from '../mocks/data';

interface RideRequest {
  id: string;
  ride_id: string;
  type: 'passenger' | 'package';
  passenger?: any;
  sender?: any;
  seats?: number;
  seatId?: string;
  packageSize?: string;
  receiverName?: string;
  receiverCity?: string;
  pickupNote?: string | null;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: string;
}

interface ManifestData {
  passengers: any[];
  packages: any[];
}

interface RidesState {
  rides: any[];
  pendingRequests: RideRequest[];
  manifest: ManifestData;
  isLoading: boolean;
  useMockData: boolean;

  fetchDriverRides: (driverId: string) => Promise<void>;
  fetchPendingRequests: (rideId: string) => Promise<void>;
  acceptRequest: (requestId: string) => void;
  rejectRequest: (requestId: string) => void;
  fetchManifest: (rideId: string) => Promise<void>;
  publishRide: (rideData: any) => Promise<void>;
}

export const useRidesStore = create<RidesState>((set, get) => ({
  rides: [],
  pendingRequests: [],
  manifest: { passengers: [], packages: [] },
  isLoading: false,
  useMockData: true,

  fetchDriverRides: async (driverId: string) => {
    set({ isLoading: true });
    try {
      if (get().useMockData) {
        set({ rides: MOCK_RIDES, isLoading: false });
        return;
      }

      const { data, error } = await supabase
        .from('rides')
        .select('*')
        .eq('driver_id', driverId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      set({ rides: data || [], isLoading: false });
    } catch (e) {
      console.error('Error fetching rides:', e);
      set({ isLoading: false });
    }
  },

  fetchPendingRequests: async (rideId: string) => {
    if (get().useMockData) {
      set({ pendingRequests: MOCK_BOOKING_REQUESTS.filter((r) => r.ride_id === rideId) });
      return;
    }

    try {
      const { data, error } = await supabase
        .from('bookings')
        .select('*, profiles(*)')
        .eq('ride_id', rideId)
        .eq('status', 'pending');

      if (error) throw error;
      set({ pendingRequests: data || [] });
    } catch (e) {
      console.error('Error fetching requests:', e);
    }
  },

  acceptRequest: (requestId: string) => {
    set((state) => ({
      pendingRequests: state.pendingRequests.filter((r) => r.id !== requestId),
      manifest: {
        ...state.manifest,
        passengers: [
          ...state.manifest.passengers,
          ...state.pendingRequests
            .filter((r) => r.id === requestId && r.type === 'passenger')
            .map((r) => ({ ...r.passenger, seatId: r.seatId })),
        ],
        packages: [
          ...state.manifest.packages,
          ...state.pendingRequests
            .filter((r) => r.id === requestId && r.type === 'package')
            .map((r) => ({
              id: r.id,
              size: r.packageSize,
              senderName: r.sender?.name,
              receiverName: r.receiverName,
              receiverCity: r.receiverCity,
            })),
        ],
      },
    }));
  },

  rejectRequest: (requestId: string) => {
    set((state) => ({
      pendingRequests: state.pendingRequests.filter((r) => r.id !== requestId),
    }));
  },

  fetchManifest: async (rideId: string) => {
    if (get().useMockData) {
      set({ manifest: MOCK_MANIFEST });
      return;
    }

    try {
      const { data: passengers } = await supabase
        .from('bookings')
        .select('*, profiles(*)')
        .eq('ride_id', rideId)
        .eq('status', 'accepted');

      const { data: packages } = await supabase
        .from('packages')
        .select('*')
        .eq('ride_id', rideId)
        .in('status', ['accepted', 'in_transit']);

      set({
        manifest: {
          passengers: passengers || [],
          packages: packages || [],
        },
      });
    } catch (e) {
      console.error('Error fetching manifest:', e);
    }
  },

  publishRide: async (rideData: any) => {
    set({ isLoading: true });
    try {
      const { error } = await supabase.from('rides').insert(rideData);
      if (error) throw error;
    } finally {
      set({ isLoading: false });
    }
  },
}));
