'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useTranslations, useLocale } from 'next-intl';
import { ShoppingCart, User, Search, Menu, X, Globe, Coins, ChevronDown, Heart } from 'lucide-react';
import { useCartStore } from '@/store/useCartStore';
import { useWishlistStore } from '@/store/useWishlistStore';
import { useCurrencyStore } from '@/store/useCurrencyStore';
import { useAuthStore } from '@/store/useAuthStore';
import api from '@/lib/api';
import { toast } from 'react-hot-toast';

export default function Header() {
  const t = useTranslations('common');
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);
  const [mounted, setMounted] = useState(false);
  const [resending, setResending] = useState(false);
  const [headerSettings, setHeaderSettings] = useState<any>(null);
  
  const cartItems = useCartStore((state) => state.items);
  const wishlistItems = useWishlistStore((state) => state.items);
  const { currency, setCurrency } = useCurrencyStore();
  const user = useAuthStore((state) => state.user);

  const handleResendVerification = async () => {
    setResending(true);
    try {
      const res = await api.post('/auth/resend-verification');
      toast.success(res.data.message);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Грешка при испраќање.');
    } finally {
      setResending(false);
    }
  };

  useEffect(() => {
    setMounted(true);
    const fetchData = async () => {
      try {
        const [catRes, setRes] = await Promise.all([
          api.get('/categories'),
          api.get('/settings')
        ]);
        setCategories(Array.isArray(catRes.data) ? catRes.data : []);
        setHeaderSettings(setRes.data);
      } catch (error) {
        console.error('Error fetching header data:', error);
      }
    };
    fetchData();
  }, []);

  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  const toggleLanguage = () => {
    const newLocale = locale === 'mk' ? 'sq' : 'mk';
    const newPath = pathname.replace(`/${locale}`, `/${newLocale}`);
    router.push(newPath || `/${newLocale}`);
  };

  return (
    <header className="bg-white border-b sticky top-0 z-50 w-full">
      {/* Top Bar - Dynamic from Settings */}
      {mounted && headerSettings?.notification_bar_enabled === 'true' && (
        <div 
          className="text-[10px] py-1 font-bold uppercase tracking-widest text-center transition-colors duration-500"
          style={{ 
            backgroundColor: headerSettings.notification_bar_bg || '#111827', 
            color: headerSettings.notification_bar_text_color || '#ffffff' 
          }}
        >
          {locale === 'mk' ? headerSettings.notification_bar_text_mk : headerSettings.notification_bar_text_sq}
        </div>
      )}

      {/* Verification Banner */}
      {mounted && user && !user.isVerified && (
        <div className="bg-red-600 text-white py-2 text-center text-xs font-bold uppercase tracking-tight">
          Вашата е-пошта не е верификувана.{' '}
          <button 
            onClick={handleResendVerification}
            disabled={resending}
            className="underline hover:text-black transition disabled:opacity-50 ml-1"
          >
            {resending ? 'Се испраќа...' : 'Испрати повторно линк за верификација'}
          </button>
        </div>
      )}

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
            {categories.filter((c: any) => !c.parentId).map((cat: any) => (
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
            {/* Search - Desktop */}
            <div className="hidden xl:flex items-center bg-gray-50 rounded-full px-4 py-2 border border-gray-200 focus-within:border-red-600 focus-within:bg-white transition flex-grow max-w-xs">
              <Search size={18} className="text-gray-600 shrink-0" />
              <input 
                type="text" 
                placeholder={t('search')} 
                className="bg-transparent border-none outline-none text-xs font-black px-2 w-full text-black placeholder:text-gray-400"
              />
            </div>

            <div className="flex items-center space-x-2">
              {/* Mobile Search Toggle */}
              <button className="xl:hidden p-2 text-gray-900 hover:text-red-600 transition">
                <Search size={22} strokeWidth={2.5} />
              </button>

              <div className="hidden sm:flex items-center border-l pl-4 space-x-2">
              {/* Currency Switcher */}
              <button 
                onClick={() => setCurrency(currency === 'MKD' ? 'EUR' : 'MKD')}
                className="hidden sm:flex items-center space-x-1 text-[11px] font-black uppercase text-black hover:text-red-600 transition"
              >
                <Coins size={16} className="text-red-600" />
                <span>{mounted ? currency : 'MKD'}</span>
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
              <Link href={mounted && user ? (user.role === 'admin' ? `/${locale}/admin` : `/${locale}/profile`) : `/${locale}/login`} className="p-2 text-gray-900 hover:text-red-600 transition">
                <User size={22} strokeWidth={2.5} />
              </Link>

              {/* Wishlist */}
              <Link href={`/${locale}/wishlist`} className="p-2 text-gray-900 hover:text-red-600 transition relative">
                <Heart size={22} strokeWidth={2.5} />
                {mounted && wishlistItems.length > 0 && (
                  <span className="absolute top-0 right-0 bg-red-600 text-white text-[9px] font-black rounded-full h-4 w-4 flex items-center justify-center ring-2 ring-white">
                    {wishlistItems.length}
                  </span>
                )}
              </Link>

              {/* Cart */}
              <Link href={`/${locale}/cart`} className="p-2 text-gray-900 hover:text-red-600 transition relative">
                <ShoppingCart size={22} strokeWidth={2.5} />
                {mounted && cartCount > 0 && (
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
      <div className={`
        fixed inset-0 bg-white z-[100] transition-transform duration-300 lg:hidden overflow-y-auto
        ${isMenuOpen ? 'translate-x-0' : 'translate-x-full'}
      `}>
        <div className="flex items-center justify-between h-16 px-4 border-b">
          <span className="text-2xl font-black italic">MENU</span>
          <button onClick={() => setIsMenuOpen(false)} className="p-2 text-gray-900">
            <X size={26} />
          </button>
        </div>

        <div className="p-4 space-y-6">
          {/* Quick Stats/Links for Mobile */}
          <div className="grid grid-cols-2 gap-3">
            <button 
              onClick={() => { toggleLanguage(); setIsMenuOpen(false); }}
              className="flex items-center justify-center gap-2 p-3 bg-gray-50 rounded-xl font-black text-[10px] uppercase border"
            >
              <Globe size={16} className="text-red-600" />
              {locale === 'mk' ? 'Shqip' : 'Македонски'}
            </button>
            <button 
              onClick={() => { setCurrency(currency === 'MKD' ? 'EUR' : 'MKD'); setIsMenuOpen(false); }}
              className="flex items-center justify-center gap-2 p-3 bg-gray-50 rounded-xl font-black text-[10px] uppercase border"
            >
              <Coins size={16} className="text-red-600" />
              {currency}
            </button>
          </div>

          <nav className="space-y-1">
            <Link 
              href={`/${locale}`} 
              onClick={() => setIsMenuOpen(false)}
              className="block py-4 border-b font-black uppercase italic text-lg"
            >
              {t('home')}
            </Link>
            
            {categories.filter((c: any) => !c.parentId).map((cat: any) => (
              <div key={cat.id} className="border-b">
                <div className="flex items-center justify-between py-4">
                  <Link 
                    href={`/${locale}/categories/${cat.id}`}
                    onClick={() => setIsMenuOpen(false)}
                    className="font-black uppercase italic text-lg"
                  >
                    {locale === 'mk' ? cat.nameMk : cat.nameSq}
                  </Link>
                </div>
                {cat.children?.length > 0 && (
                  <div className="pl-4 pb-4 space-y-3">
                    {cat.children.map((sub: any) => (
                      <Link 
                        key={sub.id} 
                        href={`/${locale}/categories/${sub.id}`}
                        onClick={() => setIsMenuOpen(false)}
                        className="block text-xs font-bold uppercase text-gray-600"
                      >
                        {locale === 'mk' ? sub.nameMk : sub.nameSq}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            
            <Link 
              href={`/${locale}/products`} 
              onClick={() => setIsMenuOpen(false)}
              className="block py-4 border-b font-black uppercase italic text-lg text-red-600"
            >
              Сите производи
            </Link>
          </nav>

          {/* User Account Mobile */}
          <div className="pt-6">
            <Link 
              href={user ? (user.role === 'admin' ? `/${locale}/admin` : `/${locale}/profile`) : `/${locale}/login`}
              onClick={() => setIsMenuOpen(false)}
              className="flex items-center justify-center gap-3 p-4 bg-black text-white rounded-2xl font-black uppercase text-xs tracking-widest"
            >
              <User size={18} />
              {user ? (locale === 'mk' ? 'Мој профил' : 'Profili im') : (locale === 'mk' ? 'Најави се' : 'Kyçu')}
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
