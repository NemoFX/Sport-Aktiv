import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface CartItem {
  id: string;
  nameMk: string;
  nameSq: string;
  priceMk: number;
  image: string;
  quantity: number;
  variant?: string;
}

interface CartState {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (id: string, variant?: string) => void;
  updateQuantity: (id: string, quantity: number, variant?: string) => void;
  clearCart: () => void;
  total: number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (item) => {
        const items = get().items;
        const existing = items.find((i) => i.id === item.id && i.variant === item.variant);
        if (existing) {
          set({
            items: items.map((i) =>
              i.id === item.id && i.variant === item.variant
                ? { ...i, quantity: i.quantity + item.quantity }
                : i
            ),
          });
        } else {
          set({ items: [...items, item] });
        }
      },
      removeItem: (id, variant) => {
        set({
          items: get().items.filter((i) => !(i.id === id && i.variant === variant)),
        });
      },
      updateQuantity: (id, quantity, variant) => {
        set({
          items: get().items.map((i) =>
            i.id === id && i.variant === variant ? { ...i, quantity } : i
          ),
        });
      },
      clearCart: () => set({ items: [] }),
      get total() {
        return get().items.reduce((acc, item) => acc + item.priceMk * item.quantity, 0);
      },
    }),
    { name: 'cart-storage' }
  )
);
