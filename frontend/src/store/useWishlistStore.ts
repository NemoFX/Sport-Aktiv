import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '@/lib/api';

interface WishlistState {
  items: any[];
  isLoading: boolean;
  fetchWishlist: () => Promise<void>;
  addToWishlist: (product: any) => Promise<void>;
  removeFromWishlist: (productId: string) => Promise<void>;
  isInWishlist: (productId: string) => boolean;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],
      isLoading: false,
      fetchWishlist: async () => {
        set({ isLoading: true });
        try {
          const res = await api.get('/wishlist');
          set({ items: res.data });
        } catch (error) {
          console.error('Error fetching wishlist:', error);
        } finally {
          set({ isLoading: false });
        }
      },
      addToWishlist: async (product: any) => {
        try {
          await api.post('/wishlist', { productId: product.id });
          set((state) => ({ items: [...state.items, product] }));
        } catch (error) {
          console.error('Error adding to wishlist:', error);
          throw error;
        }
      },
      removeFromWishlist: async (productId: string) => {
        try {
          await api.delete(`/wishlist/${productId}`);
          set((state) => ({
            items: state.items.filter((item) => item.id !== productId),
          }));
        } catch (error) {
          console.error('Error removing from wishlist:', error);
        }
      },
      isInWishlist: (productId: string) => {
        return get().items.some((item) => item.id === productId);
      },
    }),
    {
      name: 'wishlist-storage',
    }
  )
);
