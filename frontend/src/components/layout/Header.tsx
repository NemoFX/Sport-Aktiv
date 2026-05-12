'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useTranslations, useLocale } from 'next-intl';
import { ShoppingCart, User, Search, Menu, X, Globe, Coins, ChevronDown } from 'lucide-react';
import { useCartStore } from '@/store/useCartStore';
import { useCurrencyStore } from '@/store/useCurrencyStore';
import { useAuthStore } from '@/store/useAuthStore';
import api from '@/lib/api';

export default function Header() {
  const t = useTranslations('common');
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  
  const cartItems = useCartStore((state) => state.items);
  const { currency, setCurrency } = useCurrencyStore();
  const user = useAuthStore((state) => state.user);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await api.get('/categories');
        setCategories(res.data);
      } catch (error) {
        console.error('Error fetching categories:', error);
      }
    };
    fetchCategories();
  }, []);

  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  const toggleLanguage = () => {
    const newLocale = locale === 'mk' ? 'sq' : 'mk';
    const newPath = pathname.replace(`/${locale}`, `/${newLocale}`);
    router.push(newPath || `/${newLocale}`);
  };

  return (
    <header className="bg-white border-b sticky top-0 z-50 w-full">
      {/* Top Bar - Branding similar to dsport */}
      <div className="bg-gray-900 text-white text-[10px] py-1 font-bold uppercase tracking-widest text-center">
        Бесплатна достава за сите нарачки над 3000 МКД
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-20 gap-4">
          {/* Logo */}
          <Link href={`/${locale}`} className="flex items-center space-x-2 group">
            <span className="text-3xl font-black italic text-gray-900 tracking-tighter group-hover:text-red-600 transition duration-300">
              Sport<span className="text-red-600 group-hover:text-gray-900">Aktiv</span>
            </span>
          </Link>

          {/* Desktop Nav - Mega Menu Style */}
          <nav className="hidden lg:flex items-center space-x-1 h-full">
            <Link href={`/${locale}`} className="px-3 py-2 text-[13px] font-black uppercase italic tracking-tight text-black hover:text-red-600 transition">
              {t('home')}
            </Link>
            
            {/* Mega Menu Categories */}
            {categories.map((cat: any) => (
              <div key={cat.id} className="relative group h-full flex items-center">
                <Link 
                  href={`/${locale}/categories/${cat.id}`} 
                  className="px-3 py-2 text-[13px] font-black uppercase italic tracking-tight text-black hover:text-red-600 transition flex items-center gap-1"
                >
                  {locale === 'mk' ? cat.nameMk : cat.nameSq}
                  {cat.children?.length > 0 && <ChevronDown size={12} />}
                </Link>

                {cat.children?.length > 0 && (
                  <div className="absolute top-full left-0 bg-white border-t-2 border-red-600 shadow-2xl min-w-[200px] py-4 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 translate-y-2 group-hover:translate-y-0 z-[60]">
                    {cat.children.map((sub: any) => (
                      <Link 
                        key={sub.id} 
                        href={`/${locale}/categories/${sub.id}`}
                        className="block px-6 py-2 text-xs font-bold uppercase text-black hover:text-red-600 hover:bg-gray-50 transition"
                      >
                        {locale === 'mk' ? sub.nameMk : sub.nameSq}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center space-x-1 sm:space-x-4">
            {/* Search */}
            <div className="hidden xl:flex items-center bg-gray-50 rounded-full px-4 py-2 border border-gray-200 focus-within:border-red-600 focus-within:bg-white transition flex-grow max-w-xs">
              <Search size={18} className="text-gray-600 shrink-0" />
              <input 
                type="text" 
                placeholder={t('search')} 
                className="bg-transparent border-none outline-none text-xs font-black px-2 w-full text-black placeholder:text-gray-400"
              />
            </div>

            <div className="flex items-center border-l pl-4 space-x-2">
              {/* Currency Switcher */}
              <button 
                onClick={() => setCurrency(currency === 'MKD' ? 'EUR' : 'MKD')}
                className="hidden sm:flex items-center space-x-1 text-[11px] font-black uppercase text-black hover:text-red-600 transition"
              >
                <Coins size={16} className="text-red-600" />
                <span>{currency}</span>
              </button>

              {/* Language Switcher */}
              <button 
                onClick={toggleLanguage}
                className="hidden sm:flex items-center space-x-1 text-[11px] font-black uppercase text-black hover:text-red-600 transition"
              >
                <Globe size={16} className="text-red-600" />
                <span>{locale}</span>
              </button>
            </div>

            <div className="flex items-center space-x-1">
              {/* User */}
              <Link href={user ? (user.role === 'admin' ? `/${locale}/admin` : `/${locale}/profile`) : `/${locale}/login`} className="p-2 text-gray-900 hover:text-red-600 transition">
                <User size={22} strokeWidth={2.5} />
              </Link>

              {/* Cart */}
              <Link href={`/${locale}/cart`} className="p-2 text-gray-900 hover:text-red-600 transition relative">
                <ShoppingCart size={22} strokeWidth={2.5} />
                {cartCount > 0 && (
                  <span className="absolute top-0 right-0 bg-red-600 text-white text-[9px] font-black rounded-full h-4 w-4 flex items-center justify-center ring-2 ring-white">
                    {cartCount}
                  </span>
                )}
              </Link>

              {/* Mobile Menu Toggle */}
              <button 
                className="lg:hidden p-2 text-gray-900"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
              >
                {isMenuOpen ? <X size={26} /> : <Menu size={26} />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="lg:hidden bg-white border-t p-4 space-y-4 shadow-lg">
          <Link href={`/${locale}`} className="block text-lg font-medium py-2">{t('home')}</Link>
          <Link href={`/${locale}/categories`} className="block text-lg font-medium py-2">{t('categories')}</Link>
          <div className="flex items-center justify-between py-2 border-t">
             <button onClick={toggleLanguage} className="flex items-center space-x-2 text-gray-700 uppercase">
               <Globe size={20} />
               <span>{locale === 'mk' ? 'Shqip' : 'Македонски'}</span>
             </button>
             <button onClick={() => setCurrency(currency === 'MKD' ? 'EUR' : 'MKD')} className="flex items-center space-x-2 text-gray-700">
               <Coins size={20} />
               <span>{currency}</span>
             </button>
          </div>
        </div>
      )}
    </header>
  );
}
