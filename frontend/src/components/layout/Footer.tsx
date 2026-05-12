'use client';

import Link from 'next/link';
import { useTranslations, useLocale } from 'next-intl';
import { Facebook, Instagram, Twitter } from 'lucide-react';
import api from '@/lib/api';
import { useState, useEffect } from 'react';

export default function Footer() {
  const t = useTranslations('common');
  const locale = useLocale();
  const [settings, setSettings] = useState<any>({});

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await api.get('/settings');
        setSettings(res.data);
      } catch (error) {}
    };
    fetchSettings();
  }, []);

  return (
    <footer className="bg-gray-900 text-gray-300 pt-16 pb-10 mt-auto relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-red-600/5 rounded-bl-full -mr-32 -mt-32"></div>
      
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          {/* Brand */}
          <div className="space-y-6">
            <Link href={`/${locale}`} className="inline-block">
              <span className="text-3xl font-black italic text-white tracking-tighter">
                Sport<span className="text-red-600">Aktiv</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-gray-400 font-medium">
              {settings.store_address || 'Вашата дестинација за најдобрата спортска опрема во Македонија. Квалитет и перформанси за секој спортист.'}
            </p>
            <div className="flex space-x-4">
              {settings.facebook_url && <a href={settings.facebook_url} target="_blank" className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center hover:bg-red-600 hover:text-white transition-all duration-300"><Facebook size={18} /></a>}
              {settings.instagram_url && <a href={settings.instagram_url} target="_blank" className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center hover:bg-red-600 hover:text-white transition-all duration-300"><Instagram size={18} /></a>}
              {settings.tiktok_url && <a href={settings.tiktok_url} target="_blank" className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center hover:bg-red-600 hover:text-white transition-all duration-300 font-black text-xs">TT</a>}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-black mb-6 uppercase text-xs tracking-[0.2em]">{t('categories')}</h3>
            <ul className="space-y-3 text-sm font-bold">
              <li><Link href={`/${locale}`} className="hover:text-red-600 transition">Почетна</Link></li>
              <li><Link href={`/${locale}/categories`} className="hover:text-red-600 transition">Сите категории</Link></li>
              <li><Link href={`/${locale}/products`} className="hover:text-red-600 transition">Сите производи</Link></li>
            </ul>
          </div>

          {/* Policies */}
          <div>
            <h3 className="text-white font-black mb-6 uppercase text-xs tracking-[0.2em]">Политики</h3>
            <ul className="space-y-3 text-sm font-bold">
              <li><Link href={`/${locale}/shipping-policy`} className="hover:text-red-600 transition">Достава</Link></li>
              <li><Link href={`/${locale}/return-policy`} className="hover:text-red-600 transition">Враќање и замена</Link></li>
              <li><Link href={`/${locale}/terms`} className="hover:text-red-600 transition">Услови за користење</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-black mb-6 uppercase text-xs tracking-[0.2em]">Контакт</h3>
            <ul className="space-y-3 text-sm font-bold text-gray-400">
              <li className="flex items-center gap-3">
                <span className="text-red-600">E:</span> {settings.store_email || 'contact@sportaktiv.mk'}
              </li>
              <li className="flex items-center gap-3">
                <span className="text-red-600">T:</span> {settings.store_phone || '+389 70 000 000'}
              </li>
              {settings.whatsapp_number && (
                <li className="flex items-center gap-3">
                  <span className="text-red-600">WA:</span> {settings.whatsapp_number}
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="border-t border-white/5 pt-10 flex flex-col md:flex-row justify-between items-center text-[10px] font-black uppercase tracking-widest text-gray-500">
          <p>© {new Date().getFullYear()} SportAktiv. Дизајнирано со страст.</p>
          <div className="flex gap-8 mt-6 md:mt-0">
            <span className="flex items-center gap-2"><span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span> Online Store</span>
            <span className="flex items-center gap-2"><span className="w-1.5 h-1.5 bg-blue-500 rounded-full"></span> Secure Payments</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
