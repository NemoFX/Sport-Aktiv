'use client';

import { useState } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import api from '@/lib/api';
import { toast } from 'react-hot-toast';
import { Upload, FileText, CheckCircle2, AlertCircle, Download, Info } from 'lucide-react';

export default function BulkImport() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleImport = async () => {
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      setLoading(true);
      const res = await api.post('/products/bulk-import', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setResults(res.data);
      toast.success('Импортот е завршен!');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Грешка при импорт');
    } finally {
      setLoading(false);
    }
  };

  const downloadTemplate = () => {
    const headers = "nameMk,nameSq,descriptionMk,descriptionSq,priceMk,discountPrice,stock,categoryId,images,featured,variants\n";
    const example = "Nike Air Max,Nike Air Max,Опис на македонски,Përshkrimi në shqip,7500,6900,10,category-uuid,https://img1.jpg,true,\"{ \"\"sizes\"\": [\"\"42\"\",\"\"43\"\"] }\"\n";
    const blob = new Blob([headers + example], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'products_template.csv';
    a.click();
  };

  return (
    <AdminLayout>
      <div className="space-y-8 max-w-4xl">
        <div>
          <h1 className="text-3xl font-black uppercase italic">Advanced Bulk Import</h1>
          <p className="text-gray-500">Увезете стотици производи одеднаш преку CSV датотека.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Upload Section */}
          <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border space-y-6">
            <div className="flex items-center gap-3 text-red-600">
              <Upload size={24} />
              <h2 className="text-xl font-black uppercase italic tracking-tighter">Прикачи датотека</h2>
            </div>

            <label className="block border-2 border-dashed border-gray-200 rounded-[2rem] p-12 text-center hover:border-red-600 hover:bg-red-50 transition cursor-pointer group">
              <input type="file" accept=".csv" onChange={handleFileChange} className="hidden" />
              <FileText size={48} className="mx-auto text-gray-300 group-hover:text-red-600 mb-4 transition" />
              <p className="text-sm font-bold text-gray-600">
                {file ? file.name : 'Изберете CSV датотека'}
              </p>
              <p className="text-[10px] text-gray-400 uppercase mt-2">Максимална големина: 10MB</p>
            </label>

            <button 
              onClick={handleImport}
              disabled={!file || loading}
              className="w-full bg-red-600 text-white py-4 rounded-2xl font-black uppercase italic tracking-widest hover:bg-black transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-xl shadow-red-100"
            >
              {loading ? 'Се обработува...' : 'Започни со увоз'}
            </button>
          </div>

          {/* Instructions Section */}
          <div className="bg-gray-900 text-white p-8 rounded-[2.5rem] shadow-xl space-y-6">
            <div className="flex items-center gap-3 text-red-500">
              <Info size={24} />
              <h2 className="text-xl font-black uppercase italic tracking-tighter text-white">Упатство</h2>
            </div>

            <ul className="space-y-4">
              <li className="flex gap-3 text-xs">
                <div className="w-5 h-5 rounded-full bg-red-600 flex items-center justify-center shrink-0 font-black">1</div>
                <p className="text-gray-300">Преземете го CSV шаблонот за да го видите точниот формат.</p>
              </li>
              <li className="flex gap-3 text-xs">
                <div className="w-5 h-5 rounded-full bg-red-600 flex items-center justify-center shrink-0 font-black">2</div>
                <p className="text-gray-300">Пополнете ги сите задолжителни полиња (имиња, цени, категории).</p>
              </li>
              <li className="flex gap-3 text-xs">
                <div className="w-5 h-5 rounded-full bg-red-600 flex items-center justify-center shrink-0 font-black">3</div>
                <p className="text-gray-300">За слики, внесете ги целосните URL линкови одделени со запирка.</p>
              </li>
            </ul>

            <button 
              onClick={downloadTemplate}
              className="w-full bg-white/10 text-white border border-white/20 py-4 rounded-2xl font-black uppercase italic tracking-widest hover:bg-white hover:text-black transition-all"
            >
              <Download size={18} className="inline mr-2" />
              Преземи шаблон
            </button>
          </div>
        </div>

        {/* Results Section */}
        {results && (
          <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border animate-in fade-in slide-in-from-bottom-4">
            <h2 className="text-xl font-black uppercase italic tracking-tighter mb-6">Резултати од последен увоз</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 bg-green-50 rounded-2xl border border-green-100 flex items-center gap-4">
                <CheckCircle2 className="text-green-600" size={32} />
                <div>
                  <p className="text-2xl font-black text-green-900">{results.successCount}</p>
                  <p className="text-[10px] font-black uppercase text-green-600">Успешно внесени</p>
                </div>
              </div>
              {results.errors?.length > 0 && (
                <div className="md:col-span-2 p-6 bg-red-50 rounded-2xl border border-red-100 space-y-3">
                  <div className="flex items-center gap-4">
                    <AlertCircle className="text-red-600" size={32} />
                    <p className="text-[10px] font-black uppercase text-red-600">Пронајдени грешки ({results.errors.length})</p>
                  </div>
                  <div className="max-h-32 overflow-y-auto text-[10px] font-bold text-red-800 space-y-1">
                    {results.errors.map((err: any, i: number) => (
                      <p key={i}>Ред {err.row}: {err.message}</p>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
