'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { useLocale } from 'next-intl';
import Image from 'next/image';
import api from '@/lib/api';
import { ShoppingCart, Heart, ChevronLeft, ChevronRight, Star, ShieldCheck, Truck, RotateCcw } from 'lucide-react';
import { useCurrencyStore } from '@/store/useCurrencyStore';
import { useCartStore } from '@/store/useCartStore';
import { toast } from 'react-hot-toast';
import Link from 'next/link';

export default function ProductDetailPage() {
  const { id } = useParams();
  const locale = useLocale();
  const { convert } = useCurrencyStore();
  const addItem = useCartStore((state) => state.addItem);
  
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [variants, setVariants] = useState<any>({});

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/products/${id}`);
        setProduct(res.data);
        if (res.data.variants) {
          const v = JSON.parse(res.data.variants);
          setVariants(v);
          if (v.sizes && v.sizes.length > 0) setSelectedSize(v.sizes[0]);
          if (v.colors && v.colors.length > 0) setSelectedColor(v.colors[0]);
        }
      } catch (error) {
        console.error('Error fetching product:', error);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchProduct();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 text-center">
        <h1 className="text-2xl font-bold mb-4">Производот не е пронајден</h1>
        <Link href={`/${locale}`} className="text-red-600 hover:underline">Врати се на почетна</Link>
      </div>
    );
  }

  const name = locale === 'mk' ? product.nameMk : product.nameSq;
  const description = locale === 'mk' ? product.descriptionMk : product.descriptionSq;
  const images = product.images.split(',');

  const handleAddToCart = () => {
    addItem({
      id: product.id,
      nameMk: product.nameMk,
      nameSq: product.nameSq,
      priceMk: product.priceMk,
      image: images[0],
      quantity: quantity,
      variant: `${selectedSize}${selectedColor ? ` / ${selectedColor}` : ''}`
    });
    toast.success('Додадено во кошничка!');
  };

  return (
    <div className="bg-white text-black min-h-screen">
      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {/* Breadcrumbs */}
        <nav className="flex mb-8 text-[10px] font-black uppercase tracking-widest text-gray-400 overflow-x-auto whitespace-nowrap pb-2">
          <Link href={`/${locale}`} className="hover:text-red-600">Почетна</Link>
          <ChevronRight size={12} className="mx-2 flex-shrink-0" />
          <Link href={`/${locale}/categories/${product.categoryId}`} className="hover:text-red-600">
            {product.category?.nameMk}
          </Link>
          <ChevronRight size={12} className="mx-2 flex-shrink-0" />
          <span className="text-red-600 italic underline underline-offset-4">{name}</span>
        </nav>

        <div className="lg:grid lg:grid-cols-2 lg:gap-x-12 lg:items-start">
          {/* Image Gallery */}
          <div className="flex flex-col">
            <div className="relative aspect-square rounded-2xl overflow-hidden bg-gray-50 border border-gray-100">
              <Image
                src={images[selectedImage]}
                alt={name}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
                priority
              />
              {product.discountPrice && (
                <span className="absolute top-4 left-4 bg-red-600 text-white text-xs font-black px-3 py-1.5 rounded-full uppercase shadow-lg z-10">
                  Акција
                </span>
              )}
            </div>
            
            {images.length > 1 && (
              <div className="mt-4 grid grid-cols-4 gap-4">
                {images.map((img: string, idx: number) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(idx)}
                    className={`relative aspect-square rounded-xl overflow-hidden border-2 transition ${
                      selectedImage === idx ? 'border-red-600 shadow-md' : 'border-gray-100 hover:border-gray-300'
                    }`}
                  >
                    <Image src={img} alt={`${name} ${idx}`} fill sizes="10vw" className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="mt-10 px-4 sm:px-0 sm:mt-16 lg:mt-0">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-[10px] font-black text-red-600 uppercase tracking-[0.2em] mb-2">
                  {product.category?.nameMk}
                </p>
                <h1 className="text-4xl font-black text-black tracking-tighter mb-4 uppercase italic">
                  {name}
                </h1>
              </div>
              <button className="p-3 rounded-full bg-gray-50 text-gray-400 hover:text-red-600 transition border border-gray-100">
                <Heart size={24} />
              </button>
            </div>

            <div className="flex items-center mb-6">
              <div className="flex items-center">
                {[...Array(5)].map((_, i: number) => (
                  <Star key={i} size={16} className="text-yellow-400 fill-current" />
                ))}
              </div>
              <span className="ml-3 text-[10px] font-black uppercase text-gray-400">(24 прегледи)</span>
            </div>

            <div className="mb-8 bg-gray-50 p-6 rounded-2xl border border-gray-100 inline-block">
              <div className="flex items-baseline gap-4">
                <span className="text-5xl font-black text-black italic">
                  {convert(product.priceMk)}
                </span>
                {product.discountPrice && (
                  <span className="text-2xl text-gray-400 line-through">
                    {convert(product.discountPrice)}
                  </span>
                )}
              </div>
              <p className="text-[10px] text-green-600 font-black uppercase tracking-widest mt-2 flex items-center gap-2">
                <span className="w-2 h-2 bg-green-600 rounded-full animate-pulse"></span>
                На залиха ({product.stock} парчиња)
              </p>
            </div>

            <div className="space-y-8 border-t border-gray-100 pt-8">
              {/* Size Selection */}
              {variants.sizes && (
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xs font-black text-black uppercase tracking-widest">Избери големина</h3>
                    <button className="text-[10px] font-black text-red-600 hover:underline uppercase">Табела со големини</button>
                  </div>
                  <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
                    {variants.sizes.map((size: string) => (
                      <button
                        key={size}
                        onClick={() => setSelectedSize(size)}
                        className={`py-3 text-xs font-black rounded-xl border-2 transition ${
                          selectedSize === size
                            ? 'border-red-600 bg-red-50 text-red-600 shadow-sm'
                            : 'border-gray-100 bg-white text-black hover:border-black'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Color Selection */}
              {variants.colors && (
                <div>
                  <h3 className="text-xs font-black text-black uppercase tracking-widest mb-4">Избери боја</h3>
                  <div className="flex gap-4">
                    {variants.colors.map((color: string) => (
                      <button
                        key={color}
                        onClick={() => setSelectedColor(color)}
                        className={`px-6 py-3 text-xs font-black rounded-xl border-2 transition ${
                          selectedColor === color
                            ? 'border-red-600 bg-red-50 text-red-600 shadow-sm'
                            : 'border-gray-100 bg-white text-black hover:border-black'
                        }`}
                      >
                        {color}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quantity and Add to Cart */}
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex items-center bg-gray-50 rounded-xl p-1 border border-gray-100">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="p-3 hover:text-red-600 transition text-black font-black"
                  >
                    -
                  </button>
                  <span className="w-12 text-center font-black text-black">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="p-3 hover:text-red-600 transition text-black font-black"
                  >
                    +
                  </button>
                </div>
                <button
                  onClick={handleAddToCart}
                  className="flex-1 bg-black text-white px-8 py-5 rounded-xl font-black uppercase italic tracking-widest hover:bg-red-600 transition flex items-center justify-center gap-3 shadow-xl"
                >
                  <ShoppingCart size={20} />
                  Додај во кошничка
                </button>
              </div>
            </div>

            {/* Features */}
            <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-6 border-t border-gray-100 pt-10">
              <div className="flex flex-col items-center text-center">
                <div className="p-4 bg-gray-50 text-black rounded-2xl mb-3 border border-gray-100">
                  <Truck size={24} />
                </div>
                <h4 className="text-[10px] font-black uppercase mb-1 text-black">Брза достава</h4>
                <p className="text-[9px] text-gray-400 uppercase font-bold tracking-tighter">24-48 часа до врата</p>
              </div>
              <div className="flex flex-col items-center text-center">
                <div className="p-4 bg-gray-50 text-black rounded-2xl mb-3 border border-gray-100">
                  <ShieldCheck size={24} />
                </div>
                <h4 className="text-[10px] font-black uppercase mb-1 text-black">100% Оригинал</h4>
                <p className="text-[9px] text-gray-400 uppercase font-bold tracking-tighter">Гарантиран квалитет</p>
              </div>
              <div className="flex flex-col items-center text-center">
                <div className="p-4 bg-gray-50 text-black rounded-2xl mb-3 border border-gray-100">
                  <RotateCcw size={24} />
                </div>
                <h4 className="text-[10px] font-black uppercase mb-1 text-black">Замена</h4>
                <p className="text-[9px] text-gray-400 uppercase font-bold tracking-tighter">Во рок од 15 дена</p>
              </div>
            </div>

            <div className="mt-10 border-t border-gray-100 pt-10">
              <h3 className="text-black font-black uppercase tracking-widest text-xs mb-6 border-b border-black pb-2 inline-block">Опис на производот</h3>
              <p className="text-sm font-bold text-gray-600 leading-relaxed">{description}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
