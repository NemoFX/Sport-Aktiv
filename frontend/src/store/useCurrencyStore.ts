import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface CurrencyState {
  currency: 'MKD' | 'EUR';
  rate: number;
  setCurrency: (currency: 'MKD' | 'EUR') => void;
  setRate: (rate: number) => void;
  convert: (amount: number) => string;
}

export const useCurrencyStore = create<CurrencyState>()(
  persist(
    (set, get) => ({
      currency: 'MKD',
      rate: 61.5,
      setCurrency: (currency) => set({ currency }),
      setRate: (rate) => set({ rate }),
      convert: (amount) => {
        const { currency, rate } = get();
        if (currency === 'MKD') return `${amount.toLocaleString()} ДЕН`;
        return `€${(amount / rate).toFixed(2)}`;
      },
    }),
    { name: 'currency-storage' }
  )
);
