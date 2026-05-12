'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';
import { RotateCcw } from 'lucide-react';

export default function ReturnPolicyPage() {
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await api.get('/settings');
        setContent(res.data.return_policy_mk || 'Доколку не сте задоволни со производот, можете да го вратите во рок од 15 дена од денот на купувањето.');
      } catch (error) {
        console.error('Error fetching policy:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  return (
    <div className="bg-gray-50 min-h-screen py-20">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="bg-white rounded-[2.5rem] shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gray-900 p-12 text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-red-600 rounded-bl-full -mr-16 -mt-16 opacity-50"></div>
            <div className="relative z-10">
              <div className="w-20 h-20 bg-white/10 rounded-3xl mx-auto mb-6 flex items-center justify-center text-white backdrop-blur-md">
                <RotateCcw size={40} strokeWidth={2.5} />
              </div>
              <h1 className="text-4xl font-black uppercase italic text-white tracking-tighter">Политика за враќање</h1>
              <div className="w-12 h-1.5 bg-red-600 mx-auto mt-6 rounded-full"></div>
            </div>
          </div>
          
          <div className="p-12 md:p-20">
            {loading ? (
              <div className="animate-pulse space-y-4">
                <div className="h-4 bg-gray-100 rounded w-3/4"></div>
                <div className="h-4 bg-gray-100 rounded"></div>
                <div className="h-4 bg-gray-100 rounded w-5/6"></div>
              </div>
            ) : (
              <div className="prose prose-lg max-w-none text-gray-600 font-medium whitespace-pre-wrap leading-relaxed">
                {content}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
