'use client';

import { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import api from '@/lib/api';
import { toast } from 'react-hot-toast';
import { Plus, Edit, Trash2, ListTree, ChevronRight, Image as ImageIcon, Upload, X } from 'lucide-react';
import { useLocale } from 'next-intl';

export default function AdminCategories() {
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const locale = useLocale();
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<any>(null);
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    nameMk: '',
    nameSq: '',
    parentId: '',
    image: ''
  });

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await api.get('/categories');
      setCategories(res.data);
    } catch (error) {
      toast.error('Грешка при преземање на категориите');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingCategory) {
        await api.put(`/categories/${editingCategory.id}`, formData);
        toast.success('Категоријата е ажурирана');
      } else {
        await api.post('/categories', formData);
        toast.success('Категоријата е креирана');
      }
      setShowModal(false);
      setEditingCategory(null);
      setFormData({ nameMk: '', nameSq: '', parentId: '', image: '' });
      fetchCategories();
    } catch (error) {
      toast.error('Грешка при зачувување');
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const uploadData = new FormData();
    uploadData.append('image', file);

    try {
      setUploading(true);
      const res = await api.post('/upload', uploadData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setFormData({ ...formData, image: res.data.url });
      toast.success('Сликата е прикачена');
    } catch (error) {
      toast.error('Грешка при прикачување');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Дали сте сигурни дека сакате да ја избришете оваа категорија?')) return;
    try {
      await api.delete(`/categories/${id}`);
      toast.success('Категоријата е избришана');
      fetchCategories();
    } catch (error) {
      toast.error('Грешка при бришење');
    }
  };

  const handleEdit = (category: any) => {
    setEditingCategory(category);
    setFormData({
      nameMk: category.nameMk,
      nameSq: category.nameSq,
      parentId: category.parentId || '',
      image: category.image || ''
    });
    setShowModal(true);
  };

  if (loading) return <AdminLayout><div>Начитување...</div></AdminLayout>;

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-black uppercase italic tracking-tighter text-gray-900">Менаџирање на категории</h1>
            <p className="text-gray-700 font-medium">Управувајте со структурата и сликите на вашите категории.</p>
          </div>
          <button 
            onClick={() => { setEditingCategory(null); setFormData({ nameMk: '', nameSq: '', parentId: '', image: '' }); setShowModal(true); }}
            className="bg-red-600 text-white px-6 py-3 rounded-2xl font-black uppercase italic tracking-widest hover:bg-black transition-all duration-300 shadow-xl shadow-red-100 flex items-center gap-2"
          >
            <Plus size={20} />
            Додај нова категорија
          </button>
        </div>

        <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden admin-content-area">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-900 text-white">
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em]">Слика</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em]">Име (MK)</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em]">Име (SQ)</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em]">Акции</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white">
              {categories.map((category: any) => (
                <tr key={category.id} className="hover:bg-gray-50 transition-colors group">
                  <td className="px-8 py-6">
                    <div className="w-16 h-16 rounded-2xl overflow-hidden border border-gray-100 bg-gray-50 flex items-center justify-center">
                      {category.image ? (
                        <img src={category.image} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <ImageIcon size={24} className="text-gray-300" />
                      )}
                    </div>
                  </td>
                  <td className="px-8 py-6 font-black text-gray-900 uppercase italic text-sm">{category.nameMk}</td>
                  <td className="px-8 py-6 font-black text-gray-900 uppercase italic text-sm">{category.nameSq}</td>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-2">
                      <button onClick={() => handleEdit(category)} className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all">
                        <Edit size={18} />
                      </button>
                      <button onClick={() => handleDelete(category.id)} className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all">
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {showModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
            <div className="bg-white rounded-[3rem] w-full max-w-2xl overflow-hidden shadow-2xl admin-content-area">
              <div className="bg-gray-900 p-8 text-white flex justify-between items-center">
                <h2 className="text-2xl font-black uppercase italic tracking-tighter">
                  {editingCategory ? 'Измени категорија' : 'Нова категорија'}
                </h2>
                <button onClick={() => setShowModal(false)} className="p-2 hover:bg-white/10 rounded-full transition">
                  <X size={24} />
                </button>
              </div>
              
              <form onSubmit={handleSubmit} className="p-8 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-[10px] font-black uppercase text-gray-700 mb-2 tracking-widest">Име (Македонски)</label>
                    <input 
                      type="text" 
                      required
                      value={formData.nameMk}
                      onChange={(e) => setFormData({ ...formData, nameMk: e.target.value })}
                      className="w-full px-5 py-4 rounded-2xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-red-600 outline-none transition font-bold text-gray-900"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black uppercase text-gray-700 mb-2 tracking-widest">Име (Албански)</label>
                    <input 
                      type="text" 
                      required
                      value={formData.nameSq}
                      onChange={(e) => setFormData({ ...formData, nameSq: e.target.value })}
                      className="w-full px-5 py-4 rounded-2xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-red-600 outline-none transition font-bold text-gray-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase text-gray-700 mb-2 tracking-widest">Слика на категорија</label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="relative group aspect-video rounded-3xl overflow-hidden border-2 border-dashed border-gray-200 bg-gray-50 flex items-center justify-center">
                      {formData.image ? (
                        <>
                          <img src={formData.image} alt="Preview" className="w-full h-full object-cover" />
                          <button 
                            type="button"
                            onClick={() => setFormData({ ...formData, image: '' })}
                            className="absolute top-2 right-2 p-2 bg-red-600 text-white rounded-full opacity-0 group-hover:opacity-100 transition shadow-lg"
                          >
                            <X size={16} />
                          </button>
                        </>
                      ) : (
                        <div className="text-center">
                          <ImageIcon size={40} className="text-gray-300 mx-auto mb-2" />
                          <p className="text-[10px] font-black uppercase text-gray-400">Нема слика</p>
                        </div>
                      )}
                    </div>
                    
                    <div className="space-y-4">
                      <div className="relative">
                        <input 
                          type="file" 
                          accept="image/*"
                          onChange={handleFileUpload}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                          disabled={uploading}
                        />
                        <div className={`w-full py-8 border-2 border-dashed rounded-3xl flex flex-col items-center justify-center transition-all ${
                          uploading ? 'bg-gray-50 border-gray-200' : 'bg-red-50/50 border-red-200 hover:border-red-600 hover:bg-red-50'
                        }`}>
                          {uploading ? (
                            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-red-600"></div>
                          ) : (
                            <>
                              <Upload size={24} className="text-red-600 mb-2" />
                              <span className="text-[10px] font-black uppercase text-red-600">Прикачи од компјутер</span>
                            </>
                          )}
                        </div>
                      </div>
                      
                      <div className="space-y-1">
                        <label className="block text-[9px] font-black uppercase text-gray-400 tracking-widest">Или внеси URL линк</label>
                        <input 
                          type="text" 
                          value={formData.image}
                          onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                          placeholder="https://..."
                          className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white text-xs font-bold text-gray-900"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex gap-4 pt-4">
                  <button 
                    type="submit" 
                    disabled={uploading}
                    className="flex-grow bg-red-600 text-white py-5 rounded-2xl font-black uppercase italic tracking-widest hover:bg-black transition-all duration-300 shadow-xl shadow-red-100 disabled:opacity-50"
                  >
                    {editingCategory ? 'Зачувај промени' : 'Креирај категорија'}
                  </button>
                  <button 
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-10 bg-gray-100 text-gray-900 py-5 rounded-2xl font-black uppercase italic tracking-widest hover:bg-gray-200 transition-all"
                  >
                    Откажи
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
