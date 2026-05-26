'use client';

import { useEffect, useState } from 'react';
import { useWishlistStore } from '@/store/useWishlistStore';
import { useAuthStore } from '@/store/useAuthStore';
import { useLocale } from 'next-intl';
import ProductCard from '@/components/products/ProductCard';
import Link from 'next/link';
import { Heart } from 'lucide-react';

export default function WishlistPage() {
  const locale = useLocale();
  const { user } = useAuthStore();
  const { items, fetchWishlist, isLoading } = useWishlistStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && user) {
      fetchWishlist();
    }
  }, [user, fetchWishlist, mounted]);

  if (!mounted) return null;

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h1 className="text-3xl font-black uppercase italic mb-6">Листа на желби</h1>
        <p className="text-gray-600 mb-8">Мора да сте најавени за да ја видите вашата листа на желби.</p>
        <Link 
          href={`/${locale}/login`}
          className="bg-black text-white px-8 py-3 rounded-xl font-bold hover:bg-red-600 transition"
        >
          Најави се
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen pb-20">
      <div className="bg-gray-50 border-b">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center space-x-3">
            <Heart size={32} className="text-red-600" fill="currentColor" />
            <h1 className="text-4xl font-black uppercase italic tracking-tighter text-black">
              Листа на желби
            </h1>
          </div>
          <p className="mt-2 text-gray-500 font-bold uppercase text-[10px] tracking-widest">
            {items.length} производи зачувани
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        {isLoading ? (
          <div className="text-center py-20 font-bold">Начитување...</div>
        ) : items.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-500 font-bold uppercase mb-8 tracking-widest">Вашата листа на желби е празна.</p>
            <Link 
              href={`/${locale}/categories`}
              className="bg-black text-white px-8 py-3 rounded-xl font-bold hover:bg-red-600 transition uppercase"
            >
              Разгледај производи
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {items.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
