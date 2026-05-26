import Image from 'next/image';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import ProductCard from '@/components/products/ProductCard';
import api from '@/lib/api';
import { setRequestLocale } from 'next-intl/server';
import { ShoppingBag, Zap, ShieldCheck, Truck, ArrowRight, Star } from 'lucide-react';

async function getFeaturedProducts() {
  try {
    const res = await api.get('/products?featured=true');
    return res.data.products || (Array.isArray(res.data) ? res.data : []);
  } catch (error) {
    console.error('Error fetching featured products:', error);
    return [];
  }
}

async function getCategories() {
  try {
    const res = await api.get('/categories');
    return res.data || [];
  } catch (error) {
    console.error('Error fetching categories:', error);
    return [];
  }
}

async function getBestSellers() {
  try {
    const res = await api.get('/products?limit=8');
    return res.data.products || (Array.isArray(res.data) ? res.data : []);
  } catch (error) {
    console.error('Error fetching best sellers:', error);
    return [];
  }
}

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const featuredProducts = await getFeaturedProducts();
  const categories = await getCategories();
  const bestSellers = await getBestSellers();

  return (
    <div className="pb-16 overflow-x-hidden bg-white">
      {/* Hero Section - Redesigned for Conversion */}
      <section className="relative min-h-[600px] lg:h-[85vh] flex items-center overflow-hidden bg-black">
        <Image
          src="https://images.unsplash.com/photo-1517836357463-d25dfeac3438"
          alt="Hero"
          fill
          className="object-cover opacity-60 scale-105 animate-slow-zoom"
          priority
          sizes="100vw"
        />
        {/* Animated Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/40 to-transparent z-10" />
        
        <div className="container mx-auto px-4 relative z-20">
          <div className="max-w-3xl space-y-8">
            <div className="inline-flex items-center gap-2 bg-red-600/20 border border-red-600/30 px-4 py-2 rounded-full backdrop-blur-md">
              <Zap size={16} className="text-red-600 fill-red-600" />
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-red-500">Нова Колекција 2026</span>
            </div>
            
            <h1 className="text-6xl lg:text-9xl font-black uppercase italic tracking-tighter leading-[0.85] text-white">
              БЕЗ <span className="text-red-600">ЛИМИТИ.</span> <br /> 
              САМО <span className="outline-text">РЕЗУЛТАТИ.</span>
            </h1>
            
            <p className="text-lg lg:text-2xl text-gray-300 font-medium max-w-xl leading-relaxed italic">
              Професионална спортска опрема дизајнирана за оние кои не прифаќаат просечност.
            </p>
            
            <div className="flex flex-wrap gap-6 pt-4">
              <Link 
                href={`/${locale}/products`} 
                className="group bg-red-600 hover:bg-white text-white hover:text-black px-12 py-5 rounded-2xl font-black uppercase italic transition-all duration-500 shadow-2xl shadow-red-600/20 flex items-center gap-3 text-lg"
              >
                Купувај сега
                <ArrowRight size={20} className="group-hover:translate-x-2 transition-transform" />
              </Link>
              <Link 
                href={`/${locale}/categories`} 
                className="bg-transparent border-2 border-white/20 hover:border-white text-white px-12 py-5 rounded-2xl font-black uppercase italic transition-all duration-300 backdrop-blur-sm"
              >
                Категории
              </Link>
            </div>
          </div>
        </div>

        {/* Floating Badges */}
        <div className="absolute bottom-12 right-12 z-20 hidden xl:flex flex-col gap-4">
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-[2.5rem] flex items-center gap-4">
            <div className="w-12 h-12 bg-red-600 rounded-2xl flex items-center justify-center text-white shadow-lg">
              <Truck size={24} />
            </div>
            <div>
              <p className="text-white font-black uppercase text-xs tracking-widest">Брза Достава</p>
              <p className="text-gray-400 text-[10px] font-bold">Низ цела Македонија</p>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Bar */}
      <section className="py-12 border-b bg-gray-50/50">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="flex items-center gap-4 justify-center md:justify-start">
              <ShieldCheck className="text-red-600" size={32} />
              <div>
                <p className="font-black uppercase italic text-sm tracking-tighter">100% Оригинал</p>
                <p className="text-[10px] font-bold text-gray-500 uppercase">Гарантиран квалитет</p>
              </div>
            </div>
            <div className="flex items-center gap-4 justify-center md:justify-start">
              <Truck className="text-red-600" size={32} />
              <div>
                <p className="font-black uppercase italic text-sm tracking-tighter">Брза Испорака</p>
                <p className="text-[10px] font-bold text-gray-500 uppercase">24-48 часа</p>
              </div>
            </div>
            <div className="flex items-center gap-4 justify-center md:justify-start">
              <Star className="text-red-600" size={32} />
              <div>
                <p className="font-black uppercase italic text-sm tracking-tighter">Loyalty Поени</p>
                <p className="text-[10px] font-bold text-gray-500 uppercase">Со секоја нарачка</p>
              </div>
            </div>
            <div className="flex items-center gap-4 justify-center md:justify-start">
              <ShoppingBag className="text-red-600" size={32} />
              <div>
                <p className="font-black uppercase italic text-sm tracking-tighter">Лесна Замена</p>
                <p className="text-[10px] font-bold text-gray-500 uppercase">Во рок од 14 дена</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Grid - Visual Appeal */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-4 text-center mb-16">
          <h2 className="text-5xl lg:text-7xl font-black uppercase italic tracking-tighter leading-none mb-4">
            ИСТРАЖИ ГИ <span className="text-red-600">КАТЕГОРИИТЕ</span>
          </h2>
          <div className="h-2 w-32 bg-red-600 mx-auto rounded-full" />
        </div>
        
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {categories.slice(0, 6).map((cat: any) => (
              <Link 
                key={cat.id} 
                href={`/${locale}/categories/${cat.id}`}
                className="group relative h-[400px] overflow-hidden rounded-[3rem] bg-gray-100 shadow-xl hover:shadow-2xl transition-all duration-700"
              >
                <Image
                  src={cat.image || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff'}
                  alt={cat.nameMk}
                  fill
                  className="object-cover group-hover:scale-110 transition-transform duration-1000"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-80 group-hover:opacity-60 transition-opacity duration-500" />
                <div className="absolute bottom-10 left-10 z-20">
                  <h3 className="text-4xl font-black uppercase italic text-white tracking-tighter mb-4 group-hover:-translate-y-2 transition-transform duration-500">
                    {locale === 'mk' ? cat.nameMk : cat.nameSq}
                  </h3>
                  <span className="bg-red-600 text-white px-8 py-3 rounded-2xl font-black uppercase italic text-xs tracking-widest opacity-0 group-hover:opacity-100 transition-all duration-500 inline-block translate-y-4 group-hover:translate-y-0">
                    Види повеќе
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products - High Contrast */}
      <section className="bg-black py-24 rounded-[4rem] mx-4 lg:mx-8">
        <div className="container mx-auto px-4 mb-16 flex items-end justify-between">
          <div>
            <h2 className="text-5xl lg:text-7xl font-black uppercase italic text-white tracking-tighter leading-none">
              АКТУЕЛНИ <span className="text-red-600">ПАРЧИЊА</span>
            </h2>
          </div>
          <Link href={`/${locale}/products`} className="hidden md:flex items-center gap-2 text-white font-black uppercase italic tracking-widest hover:text-red-600 transition">
            Види ја цела колекција <ArrowRight size={18} />
          </Link>
        </div>
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 lg:gap-10">
            {featuredProducts.map((product: any) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter / CTA Section */}
      <section className="py-24 bg-white overflow-hidden relative">
        <div className="container mx-auto px-4 text-center relative z-10">
          <div className="max-w-4xl mx-auto bg-gray-50 p-12 lg:p-24 rounded-[4rem] border border-gray-100 shadow-2xl">
            <h2 className="text-4xl lg:text-6xl font-black uppercase italic tracking-tighter mb-8 leading-tight">
              БИДИ ДЕЛ ОД <span className="text-red-600">SPORTAKTIV</span> ЕКИПАТА
            </h2>
            <p className="text-gray-600 font-bold mb-10 max-w-xl mx-auto">
              Добивај ексклузивни понуди, вести за нови колекции и попусти директно во твоето сандаче.
            </p>
            <form className="flex flex-col md:flex-row gap-4 max-w-2xl mx-auto">
              <input 
                type="email" 
                placeholder="Твојата е-пошта" 
                className="flex-grow px-8 py-5 rounded-2xl bg-white border border-gray-200 outline-none focus:ring-2 focus:ring-red-600 transition font-bold"
              />
              <button className="bg-black text-white px-12 py-5 rounded-2xl font-black uppercase italic hover:bg-red-600 transition-all duration-500 shadow-xl">
                Пријави се
              </button>
            </form>
          </div>
        </div>
        {/* Decorative elements */}
        <div className="absolute top-0 left-0 text-[20vw] font-black text-gray-50/50 -translate-x-1/4 select-none pointer-events-none uppercase italic leading-none">
          SPORTAKTIV
        </div>
      </section>
    </div>
  );
}

