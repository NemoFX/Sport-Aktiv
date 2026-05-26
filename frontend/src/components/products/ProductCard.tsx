'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useLocale } from 'next-intl';
import { ShoppingCart, Heart } from 'lucide-react';
import { useCurrencyStore } from '@/store/useCurrencyStore';
import { useCartStore } from '@/store/useCartStore';
import { useWishlistStore } from '@/store/useWishlistStore';
import { useAuthStore } from '@/store/useAuthStore';
import { toast } from 'react-hot-toast';
import { useState, useEffect } from 'react';

interface ProductCardProps {
  product: any;
}

export default function ProductCard({ product }: ProductCardProps) {
  const locale = useLocale();
  const { convert } = useCurrencyStore();
  const addItem = useCartStore((state) => state.addItem);
  const { user } = useAuthStore();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlistStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const name = locale === 'mk' ? product.nameMk : product.nameSq;
  const isWishlisted = mounted ? isInWishlist(product.id) : false;
  
  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    addItem({
      id: product.id,
      nameMk: product.nameMk,
      nameSq: product.nameSq,
      priceMk: product.priceMk,
      image: product.images.split(',')[0],
      quantity: 1,
    });
    toast.success('Додадено во кошничка!');
  };

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error('Мора да сте најавени за да додадете во листа на желби.');
      return;
    }

    try {
      if (isWishlisted) {
        await removeFromWishlist(product.id);
        toast.success('Отстрането од листа на желби.');
      } else {
        await addToWishlist(product);
        toast.success('Додадено во листа на желби!');
      }
    } catch (error) {
      toast.error('Грешка при ажурирање на листа на желби.');
    }
  };

  return (
    <div className="group bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition border border-gray-100 relative text-black">
      <Link href={`/${locale}/products/${product.id}`}>
        <div className="relative aspect-square overflow-hidden bg-gray-100">
          <Image
            src={product.images.split(',')[0]}
            alt={name}
            fill
            sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
            className="object-cover group-hover:scale-105 transition duration-500"
          />
          {product.discountPrice && (
            <span className="absolute top-3 left-3 bg-red-600 text-white text-[10px] font-black px-2 py-1 rounded-lg uppercase shadow-lg z-10">
              Акција
            </span>
          )}
          {product.featured && (
            <span className="absolute top-3 right-3 bg-yellow-400 text-black text-[10px] font-black px-2 py-1 rounded-lg uppercase shadow-lg z-10 border border-yellow-500">
              Издвоено
            </span>
          )}
          <button 
            onClick={handleWishlist}
            className={`absolute ${product.featured ? 'top-12' : 'top-3'} right-3 p-2 rounded-full transition shadow-md opacity-0 group-hover:opacity-100 z-10 ${
              isWishlisted ? 'bg-red-600 text-white' : 'bg-white/90 hover:bg-white text-gray-900 hover:text-red-600'
            }`}
          >
            <Heart size={18} fill={isWishlisted ? "currentColor" : "none"} />
          </button>
        </div>

        <div className="p-4 bg-white">
          <p className="text-[10px] text-black uppercase font-black tracking-wider mb-1">
            {product.category?.nameMk}
          </p>
          <h3 className="font-bold text-black line-clamp-1 mb-2 group-hover:text-red-600 transition uppercase italic">
            {name}
          </h3>
          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-lg font-black text-black italic">
                {mounted ? convert(product.priceMk) : `${product.priceMk.toLocaleString()} ДЕН`}
              </span>
              {product.discountPrice && (
                <span className="text-xs text-gray-500 line-through">
                  {mounted ? convert(product.discountPrice) : `${product.discountPrice.toLocaleString()} ДЕН`}
                </span>
              )}
            </div>
            <button 
              onClick={handleAddToCart}
              className="bg-red-600 text-white p-2.5 rounded-xl hover:bg-black transition shadow-lg hover:shadow-red-500/20 active:scale-95"
            >
              <ShoppingCart size={20} strokeWidth={2.5} />
            </button>
          </div>
        </div>
      </Link>
    </div>
  );
}
