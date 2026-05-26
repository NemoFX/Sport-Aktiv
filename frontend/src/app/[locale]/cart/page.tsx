'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useTranslations, useLocale } from 'next-intl';
import { Trash2, Plus, Minus, ArrowRight } from 'lucide-react';
import { useCartStore } from '@/store/useCartStore';
import { useCurrencyStore } from '@/store/useCurrencyStore';
import { useState, useEffect } from 'react';
import api from '@/lib/api';

export default function CartPage() {
  const t = useTranslations('cart');
  const common = useTranslations('common');
  const locale = useLocale();
  const { items, removeItem, updateQuantity, clearCart } = useCartStore();
  const { convert } = useCurrencyStore();
  const [mounted, setMounted] = useState(false);
  const [shopSettings, setShopSettings] = useState({
    free_delivery_threshold: 3000,
    paid_delivery_price: 150
  });

  useEffect(() => {
    setMounted(true);
    const fetchSettings = async () => {
      try {
        const res = await api.get('/settings');
        setShopSettings({
          free_delivery_threshold: parseInt(res.data.free_delivery_threshold || '3000'),
          paid_delivery_price: parseInt(res.data.paid_delivery_price || '150')
        });
      } catch (error) {
        console.error('Error fetching shop settings:', error);
      }
    };
    fetchSettings();
  }, []);

  const total = items.reduce((acc, item) => acc + item.priceMk * item.quantity, 0);
  const isFreeDelivery = total >= shopSettings.free_delivery_threshold;
  const finalTotal = isFreeDelivery ? total : total + shopSettings.paid_delivery_price;

  if (!mounted) return null;

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <div className="max-w-md mx-auto space-y-6">
          <div className="bg-gray-100 w-24 h-24 rounded-full flex items-center justify-center mx-auto text-gray-400">
            <Trash2 size={40} />
          </div>
          <h1 className="text-3xl font-black uppercase italic">{t('empty')}</h1>
          <Link 
            href={`/${locale}`}
            className="inline-block bg-red-600 text-white px-8 py-3 rounded-full font-bold uppercase transition hover:bg-red-700"
          >
            {common('home')}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 text-black">
      <h1 className="text-4xl font-black uppercase italic mb-10 text-black">{t('title')}</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Items List */}
        <div className="lg:col-span-2 space-y-6">
          {items.map((item) => (
            <div key={`${item.id}-${item.variant}`} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex gap-4 text-black">
              <div className="relative w-24 h-24 rounded-lg overflow-hidden shrink-0">
                <Image src={item.image} alt={item.nameMk} fill className="object-cover" />
              </div>
              <div className="flex-grow flex flex-col justify-between">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-lg text-black">{locale === 'mk' ? item.nameMk : item.nameSq}</h3>
                    {item.variant && <p className="text-sm text-gray-500 uppercase font-bold">{item.variant}</p>}
                  </div>
                  <button 
                    onClick={() => removeItem(item.id, item.variant)}
                    className="text-gray-400 hover:text-red-600 transition"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
                <div className="flex justify-between items-end">
                  <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                    <button 
                      onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1), item.variant)}
                      className="p-2 hover:bg-gray-100 transition text-black"
                    >
                      <Minus size={16} />
                    </button>
                    <span className="w-10 text-center font-bold text-black">{item.quantity}</span>
                    <button 
                      onClick={() => updateQuantity(item.id, item.quantity + 1, item.variant)}
                      className="p-2 hover:bg-gray-100 transition text-black"
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                  <span className="font-black text-xl text-black">{convert(item.priceMk * item.quantity)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 sticky top-24 text-black">
            <h2 className="text-2xl font-black uppercase italic mb-6 text-black">Преглед</h2>
            <div className="space-y-4 mb-8">
              <div className="flex justify-between text-gray-900 font-bold">
                <span>Вкупно производи</span>
                <span className="font-black">{items.length}</span>
              </div>
              <div className="flex justify-between text-gray-900 font-bold">
                <span>Достава</span>
                {isFreeDelivery ? (
                  <span className="text-green-600 font-black uppercase text-xs">Бесплатна</span>
                ) : (
                  <span className="text-gray-900 font-black italic">{convert(shopSettings.paid_delivery_price)}</span>
                )}
              </div>
              <div className="border-t border-gray-100 pt-4 flex justify-between items-end">
                <span className="text-lg font-black uppercase italic text-black">{t('total')}</span>
                <span className="text-3xl font-black text-red-600 italic">{convert(finalTotal)}</span>
              </div>
            </div>
            <Link 
              href={`/${locale}/checkout`}
              className="w-full bg-red-600 text-white py-4 rounded-xl font-bold uppercase flex items-center justify-center gap-2 hover:bg-red-700 transition shadow-lg shadow-red-100"
            >
              {t('checkout')}
              <ArrowRight size={20} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
