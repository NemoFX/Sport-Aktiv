'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLocale } from 'next-intl';
import api from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';
import { toast } from 'react-hot-toast';
import Link from 'next/link';

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  
  const router = useRouter();
  const locale = useLocale();
  const setAuth = useAuthStore((state) => state.setAuth);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      return toast.error('Лозинките не се совпаѓаат');
    }

    setLoading(true);
    try {
      const res = await api.post('/auth/register', { 
        email: formData.email, 
        password: formData.password,
        name: formData.name 
      });
      setAuth(res.data.user, res.data.token);
      toast.success('Успешна регистрација!');
      router.push(`/${locale}/profile`);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Грешка при регистрација');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 bg-gray-50 py-12">
      <div className="bg-white p-10 rounded-[2.5rem] shadow-2xl border border-gray-100 max-w-md w-full relative overflow-hidden">
        {/* Background Accent */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-red-50 rounded-bl-full -mr-16 -mt-16 z-0"></div>
        
        <div className="text-center mb-10 relative z-10">
          <Link href={`/${locale}`} className="inline-block mb-6 group">
            <span className="text-4xl font-black italic text-gray-900 tracking-tighter group-hover:text-red-600 transition duration-300">
              Sport<span className="text-red-600 group-hover:text-gray-900">Aktiv</span>
            </span>
          </Link>
          <h1 className="text-2xl font-black uppercase italic tracking-tighter text-black">Регистрација</h1>
          <div className="w-12 h-1.5 bg-red-600 mx-auto mt-4 rounded-full"></div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
          <div>
            <label className="block text-[10px] font-black uppercase text-gray-600 mb-2 tracking-widest">Целосно име</label>
            <input 
              type="text" 
              required 
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              className="w-full px-5 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-red-600 focus:border-transparent outline-none transition text-black font-bold"
              placeholder="Јован Јовановски"
            />
          </div>
          <div>
            <label className="block text-[10px] font-black uppercase text-gray-600 mb-2 tracking-widest">Е-пошта</label>
            <input 
              type="email" 
              required 
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              className="w-full px-5 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-red-600 focus:border-transparent outline-none transition text-black font-bold"
              placeholder="email@example.com"
            />
          </div>
          <div>
            <label className="block text-[10px] font-black uppercase text-gray-600 mb-2 tracking-widest">Лозинка</label>
            <input 
              type="password" 
              required 
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
              className="w-full px-5 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-red-600 focus:border-transparent outline-none transition text-black font-bold"
              placeholder="••••••••"
            />
          </div>
          <div>
            <label className="block text-[10px] font-black uppercase text-gray-600 mb-2 tracking-widest">Потврди лозинка</label>
            <input 
              type="password" 
              required 
              value={formData.confirmPassword}
              onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
              className="w-full px-5 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-red-600 focus:border-transparent outline-none transition text-black font-bold"
              placeholder="••••••••"
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-red-600 text-white py-5 rounded-2xl font-black uppercase italic tracking-widest hover:bg-black transition-all duration-300 shadow-xl shadow-red-100 disabled:opacity-50 transform hover:-translate-y-1"
          >
            {loading ? 'Се регистрира...' : 'Регистрирај се'}
          </button>
        </form>

        <p className="text-center mt-10 text-xs font-bold text-gray-600 uppercase tracking-tight">
          Веќе имате профил?{' '}
          <Link href={`/${locale}/login`} className="text-red-600 font-black hover:underline ml-1">
            Најавете се
          </Link>
        </p>
      </div>
    </div>
  );
}
