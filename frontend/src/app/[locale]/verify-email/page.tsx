'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useLocale } from 'next-intl';
import api from '@/lib/api';
import { toast } from 'react-hot-toast';
import Link from 'next/link';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const locale = useLocale();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const verifyToken = async () => {
      const token = searchParams.get('token');
      if (!token) {
        setStatus('error');
        setMessage('Невалиден линк за верификација.');
        return;
      }

      try {
        const res = await api.post('/auth/verify-email', { token });
        setStatus('success');
        setMessage(res.data.message);
        toast.success(res.data.message);
        
        // Redirect to login or profile after 3 seconds
        setTimeout(() => {
          router.push(`/${locale}/login`);
        }, 3000);
      } catch (error: any) {
        setStatus('error');
        setMessage(error.response?.data?.message || 'Грешка при верификација.');
      }
    };

    verifyToken();
  }, [searchParams, router, locale]);

  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="bg-white p-12 rounded-[3rem] shadow-2xl border border-gray-100 max-w-md w-full text-center">
        {status === 'loading' && (
          <div className="flex flex-col items-center">
            <Loader2 size={64} className="text-red-600 animate-spin mb-6" />
            <h1 className="text-2xl font-black uppercase italic text-black">Верификација...</h1>
            <p className="mt-4 text-gray-500 font-bold">Ве молиме почекајте додека ја проверуваме вашата е-пошта.</p>
          </div>
        )}

        {status === 'success' && (
          <div className="flex flex-col items-center">
            <CheckCircle size={64} className="text-green-500 mb-6" />
            <h1 className="text-2xl font-black uppercase italic text-black">Успешна верификација!</h1>
            <p className="mt-4 text-gray-500 font-bold">{message}</p>
            <p className="mt-2 text-xs text-gray-400 font-bold uppercase tracking-widest">Ќе бидете пренасочени за неколку секунди...</p>
            <Link 
              href={`/${locale}/login`}
              className="mt-8 bg-black text-white px-8 py-3 rounded-xl font-bold hover:bg-red-600 transition uppercase"
            >
              Најави се
            </Link>
          </div>
        )}

        {status === 'error' && (
          <div className="flex flex-col items-center">
            <XCircle size={64} className="text-red-600 mb-6" />
            <h1 className="text-2xl font-black uppercase italic text-black">Грешка</h1>
            <p className="mt-4 text-gray-500 font-bold">{message}</p>
            <Link 
              href={`/${locale}`}
              className="mt-8 bg-black text-white px-8 py-3 rounded-xl font-bold hover:bg-red-600 transition uppercase"
            >
              Назад кон почетна
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 size={64} className="text-red-600 animate-spin" />
      </div>
    }>
      <VerifyEmailContent />
    </Suspense>
  );
}
