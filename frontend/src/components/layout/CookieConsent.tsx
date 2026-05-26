'use client';

import { useState, useEffect } from 'react';
import { useLocale } from 'next-intl';
import { Cookie, X } from 'lucide-react';
import Link from 'next/link';

export default function CookieConsent() {
  const [isVisible, setIsVisible] = useState(false);
  const locale = useLocale();

  useEffect(() => {
    const consent = localStorage.getItem('cookie-consent');
    if (!consent) {
      const timer = setTimeout(() => setIsVisible(true), 2000);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem('cookie-consent', 'accepted');
    setIsVisible(false);
  };

  const handleDecline = () => {
    localStorage.setItem('cookie-consent', 'declined');
    setIsVisible(false);
  };

  if (!isVisible) return null;

  const content = {
    mk: {
      title: 'Ние користиме колачиња',
      description: 'Оваа веб-страница користи колачиња за да ви обезбеди најдобро искуство на нашата страница.',
      accept: 'Прифати ги сите',
      decline: 'Одбиј',
      more: 'Дознај повеќе',
      policyLink: '/mk/terms'
    },
    sq: {
      title: 'Ne përdorim cookie',
      description: 'Kjo uebfaqe përdor cookie për t\'ju siguruar përvojën më të mirë në faqen tonë.',
      accept: 'Prano të gjitha',
      decline: 'Refuzo',
      more: 'Mëso më shumë',
      policyLink: '/sq/terms'
    }
  };

  const t = locale === 'sq' ? content.sq : content.mk;

  return (
    <div className="fixed bottom-6 left-6 right-6 md:left-auto md:right-8 md:max-w-md z-[9999] animate-in fade-in slide-in-from-bottom-10 duration-700">
      <div className="bg-gray-900 text-white p-6 rounded-[2.5rem] shadow-2xl border border-white/10 backdrop-blur-xl relative overflow-hidden">
        {/* Decorative background circle */}
        <div className="absolute -top-12 -right-12 w-32 h-32 bg-red-600/10 rounded-full blur-3xl" />
        
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-red-600 rounded-2xl flex items-center justify-center shadow-lg shadow-red-600/20">
              <Cookie size={20} className="text-white" />
            </div>
            <h3 className="font-black uppercase italic tracking-tighter text-lg">{t.title}</h3>
            <button 
              onClick={() => setIsVisible(false)}
              className="ml-auto text-gray-500 hover:text-white transition"
            >
              <X size={20} />
            </button>
          </div>
          
          <p className="text-gray-400 text-sm font-medium leading-relaxed mb-6">
            {t.description} <Link href={t.policyLink} className="text-red-500 hover:underline">{t.more}</Link>.
          </p>
          
          <div className="flex gap-3">
            <button 
              onClick={handleAccept}
              className="flex-grow bg-red-600 hover:bg-white text-white hover:text-black py-3.5 rounded-2xl font-black uppercase italic text-xs tracking-widest transition-all duration-300 shadow-xl shadow-red-600/10"
            >
              {t.accept}
            </button>
            <button 
              onClick={handleDecline}
              className="px-6 bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white py-3.5 rounded-2xl font-black uppercase italic text-xs tracking-widest transition-all border border-white/5"
            >
              {t.decline}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
