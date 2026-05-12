'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useLocale } from 'next-intl';
import api from '@/lib/api';
import { toast } from 'react-hot-toast';
import Link from 'next/link';
import { Lock, CheckCircle2, AlertCircle } from 'lucide-react';

function ResetPasswordContent() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  
  const router = useRouter();
  const searchParams = useSearchParams();
  const locale = useLocale();
  const token = searchParams.get('token');

  useEffect(() => {
    if (!token) {
      toast.error('Невалиден линк за ресетирање');
      router.push(`/${locale}/login`);
    }
  }, [token, locale, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      return toast.error('Лозинките не се совпаѓаат');
    }

    setLoading(true);
    try {
      await api.post('/auth/reset-password', { token, password });
      setSuccess(true);
      toast.success('Лозинката е успешно променета!');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Грешка при ресетирање');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4 bg-gray-50">
        <div className="bg-white p-10 rounded-[2.5rem] shadow-2xl border border-gray-100 max-w-md w-full text-center">
          <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 size={40} />
          </div>
          <h1 className="text-2xl font-black uppercase italic text-gray-900 mb-4 tracking-tighter">Успешно!</h1>
          <p className="text-gray-500 font-medium mb-10">Вашата лозинка е успешно променета. Сега можете да се најавите со новата лозинка.</p>
          <Link
            href={`/${locale}/login`}
            className="inline-block bg-red-600 text-white px-10 py-4 rounded-2xl font-black uppercase italic tracking-widest hover:bg-black transition-all duration-300 shadow-xl"
          >
            Најави се
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 bg-gray-50">
      <div className="bg-white p-10 rounded-[2.5rem] shadow-2xl border border-gray-100 max-w-md w-full relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-red-50 rounded-bl-full -mr-16 -mt-16 z-0"></div>
        
        <div className="mb-10 relative z-10">
          <h1 className="text-2xl font-black uppercase italic tracking-tighter text-black">Нова лозинка</h1>
          <p className="text-gray-500 font-medium mt-2 text-sm">Внесете ја вашата нова лозинка подолу.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
          <div>
            <label className="block text-[10px] font-black uppercase text-gray-600 mb-2 tracking-widest">Нова Лозинка</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input 
                type="password" 
                required 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-12 pr-5 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-red-600 focus:border-transparent outline-none transition text-black font-bold"
                placeholder="••••••••"
              />
            </div>
          </div>
          <div>
            <label className="block text-[10px] font-black uppercase text-gray-600 mb-2 tracking-widest">Потврди Лозинка</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input 
                type="password" 
                required 
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full pl-12 pr-5 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-red-600 focus:border-transparent outline-none transition text-black font-bold"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-red-600 text-white py-5 rounded-2xl font-black uppercase italic tracking-widest hover:bg-black transition-all duration-300 shadow-xl shadow-red-100 disabled:opacity-50 transform hover:-translate-y-1"
          >
            {loading ? 'Се зачувува...' : 'Промени лозинка'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center font-black uppercase italic text-gray-400">Начитување...</div>}>
      <ResetPasswordContent />
    </Suspense>
  );
}
