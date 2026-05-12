'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLocale } from 'next-intl';
import api from '@/lib/api';
import { toast } from 'react-hot-toast';
import Link from 'next/link';
import { ChevronLeft, Mail, CheckCircle2 } from 'lucide-react';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  
  const locale = useLocale();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setSent(true);
      toast.success('Испратено!');
    } catch (error: any) {
      toast.error('Грешка при испраќање');
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4 bg-gray-50">
        <div className="bg-white p-10 rounded-[2.5rem] shadow-2xl border border-gray-100 max-w-md w-full text-center">
          <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 size={40} />
          </div>
          <h1 className="text-2xl font-black uppercase italic text-gray-900 mb-4 tracking-tighter">Испратено е!</h1>
          <p className="text-gray-500 font-medium mb-10">
            Доколку постои профил со е-поштата <span className="text-black font-bold">{email}</span>, ќе добиете линк за ресетирање на лозинката.
          </p>
          <Link
            href={`/${locale}/login`}
            className="inline-block bg-black text-white px-10 py-4 rounded-2xl font-black uppercase italic tracking-widest hover:bg-red-600 transition-all duration-300 shadow-xl"
          >
            Назад кон најава
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 bg-gray-50">
      <div className="bg-white p-10 rounded-[2.5rem] shadow-2xl border border-gray-100 max-w-md w-full relative overflow-hidden">
        {/* Background Accent */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-red-50 rounded-bl-full -mr-16 -mt-16 z-0"></div>
        
        <div className="mb-10 relative z-10">
          <Link href={`/${locale}/login`} className="inline-flex items-center text-[10px] font-black uppercase text-gray-400 hover:text-red-600 transition mb-6">
            <ChevronLeft size={14} className="mr-1" />
            Назад кон најава
          </Link>
          <h1 className="text-2xl font-black uppercase italic tracking-tighter text-black">Заборавена лозинка</h1>
          <p className="text-gray-500 font-medium mt-2 text-sm">Внесете ја вашата е-пошта за да добиете линк за ресетирање.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
          <div>
            <label className="block text-[10px] font-black uppercase text-gray-400 mb-2 tracking-widest">Е-пошта</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input 
                type="email" 
                required 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-12 pr-5 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-red-600 focus:border-transparent outline-none transition text-black font-bold"
                placeholder="vasha@email.com"
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-red-600 text-white py-5 rounded-2xl font-black uppercase italic tracking-widest hover:bg-black transition-all duration-300 shadow-xl shadow-red-100 disabled:opacity-50 transform hover:-translate-y-1"
          >
            {loading ? 'Се испраќа...' : 'Испрати линк'}
          </button>
        </form>
      </div>
    </div>
  );
}
