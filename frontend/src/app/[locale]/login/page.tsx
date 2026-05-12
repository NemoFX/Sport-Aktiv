'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import api from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';
import { toast } from 'react-hot-toast';
import Link from 'next/link';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations('common');
  const setAuth = useAuthStore((state) => state.setAuth);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/auth/login', { email, password });
      setAuth(res.data.user, res.data.token);
      toast.success('Најавата е успешна!');
      
      if (res.data.user.role === 'admin') {
        router.push(`/${locale}/admin`);
      } else {
        router.push(`/${locale}/profile`);
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Грешка при најава');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 bg-gray-50">
      <div className="bg-white p-10 rounded-[2.5rem] shadow-2xl border border-gray-100 max-w-md w-full relative overflow-hidden">
        {/* Background Accent */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-red-50 rounded-bl-full -mr-16 -mt-16 z-0"></div>
        
        <div className="text-center mb-10 relative z-10">
          <Link href={`/${locale}`} className="inline-block mb-6 group">
            <span className="text-4xl font-black italic text-gray-900 tracking-tighter group-hover:text-red-600 transition duration-300">
              Sport<span className="text-red-600 group-hover:text-gray-900">Aktiv</span>
            </span>
          </Link>
          <h1 className="text-2xl font-black uppercase italic tracking-tighter text-black">Најава</h1>
          <div className="w-12 h-1.5 bg-red-600 mx-auto mt-4 rounded-full"></div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
          <div>
            <label className="block text-[10px] font-black uppercase text-gray-600 mb-2 tracking-widest">Е-пошта</label>
            <input 
              type="email" 
              required 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-5 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-red-600 focus:border-transparent outline-none transition text-black font-bold"
              placeholder="email@example.com"
            />
          </div>
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-[10px] font-black uppercase text-gray-600 tracking-widest">Лозинка</label>
              <Link href={`/${locale}/forgot-password`} className="text-[10px] font-black text-red-600 uppercase hover:underline">Заборавена лозинка?</Link>
            </div>
            <input 
              type="password" 
              required 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-5 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-red-600 focus:border-transparent outline-none transition text-black font-bold"
              placeholder="••••••••"
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-red-600 text-white py-5 rounded-2xl font-black uppercase italic tracking-widest hover:bg-black transition-all duration-300 shadow-xl shadow-red-100 disabled:opacity-50 transform hover:-translate-y-1"
          >
            {loading ? 'Се најавува...' : 'Најави се'}
          </button>
        </form>

        <p className="text-center mt-10 text-xs font-bold text-gray-600 uppercase tracking-tight">
          Немате профил?{' '}
          <Link href={`/${locale}/register`} className="text-red-600 font-black hover:underline ml-1">
            Регистрирајте се
          </Link>
        </p>
      </div>
    </div>
  );
}
