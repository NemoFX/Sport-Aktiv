'use client';

import { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import api from '@/lib/api';
import { toast } from 'react-hot-toast';
import { Plus, Edit, Trash2, ListTree, ChevronRight } from 'lucide-react';
import { useLocale } from 'next-intl';

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const locale = useLocale();
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<any>(null);
  const [formData, setFormData] = useState({
    nameMk: '',
    nameSq: '',
    parentId: ''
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
      setFormData({ nameMk: '', nameSq: '', parentId: '' });
      fetchCategories();
    } catch (error) {
      toast.error('Грешка при зачувување');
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
      parentId: category.parentId || ''
    });
    setShowModal(true);
  };

  if (loading) return <AdminLayout><div>Начитување...</div></AdminLayout>;

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-black uppercase italic">Менаџирање на категории</h1>
            <p className="text-gray-500">Управувајте со структурата на вашите производи.</p>
          </div>
          <button 
            onClick={() => { setEditingCategory(null); setFormData({ nameMk: '', nameSq: '', parentId: '' }); setShowModal(true); }}
            className="bg-red-600 text-white px-6 py-2.5 rounded-lg font-bold flex items-center gap-2 hover:bg-red-700 transition"
          >
            <Plus size={20} />
            Додај нова категорија
          </button>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-500 text-xs font-bold uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Име (MK)</th>
                <th className="px-6 py-4">Име (SQ)</th>
                <th className="px-6 py-4">Тип</th>
                <th className="px-6 py-4 text-right">Акции</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {categories.map((cat: any) => (
                <React.Fragment key={cat.id}>
                  <tr className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4 font-bold text-gray-900">{cat.nameMk}</td>
                    <td className="px-6 py-4">{cat.nameSq}</td>
                    <td className="px-6 py-4">
                      <span className="bg-blue-100 text-blue-700 px-2.5 py-1 rounded-full text-[10px] font-black uppercase">
                        Главна
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <button onClick={() => handleEdit(cat)} className="p-2 text-gray-400 hover:text-blue-600 transition">
                        <Edit size={18} />
                      </button>
                      <button onClick={() => handleDelete(cat.id)} className="p-2 text-gray-400 hover:text-red-600 transition">
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                  {cat.children?.map((sub: any) => (
                    <tr key={sub.id} className="bg-gray-50/50 hover:bg-gray-50 transition">
                      <td className="px-6 py-3 flex items-center pl-12 text-gray-600">
                        <ChevronRight size={14} className="mr-2" />
                        {sub.nameMk}
                      </td>
                      <td className="px-6 py-3 text-gray-500 italic">{sub.nameSq}</td>
                      <td className="px-6 py-3">
                        <span className="bg-gray-200 text-gray-600 px-2.5 py-1 rounded-full text-[10px] font-black uppercase">
                          Подкатегорија
                        </span>
                      </td>
                      <td className="px-6 py-3 text-right space-x-2">
                        <button onClick={() => handleEdit(sub)} className="p-2 text-gray-400 hover:text-blue-600 transition">
                          <Edit size={16} />
                        </button>
                        <button onClick={() => handleDelete(sub.id)} className="p-2 text-gray-400 hover:text-red-600 transition">
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="p-6 border-b bg-gray-50">
              <h2 className="text-xl font-black uppercase italic">
                {editingCategory ? 'Уреди категорија' : 'Нова категорија'}
              </h2>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-bold uppercase text-gray-700 mb-2">Име (Македонски)</label>
                <input 
                  type="text" 
                  required 
                  value={formData.nameMk}
                  onChange={(e) => setFormData({ ...formData, nameMk: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border focus:ring-2 focus:ring-red-600 outline-none transition"
                />
              </div>
              <div>
                <label className="block text-sm font-bold uppercase text-gray-700 mb-2">Име (Албански)</label>
                <input 
                  type="text" 
                  required 
                  value={formData.nameSq}
                  onChange={(e) => setFormData({ ...formData, nameSq: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border focus:ring-2 focus:ring-red-600 outline-none transition"
                />
              </div>
              <div>
                <label className="block text-sm font-bold uppercase text-gray-700 mb-2">Родителска категорија (Опционално)</label>
                <select 
                  value={formData.parentId}
                  onChange={(e) => setFormData({ ...formData, parentId: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border focus:ring-2 focus:ring-red-600 outline-none transition bg-white"
                >
                  <option value="">Без родител (Главна)</option>
                  {categories.filter((c: any) => c.id !== editingCategory?.id).map((c: any) => (
                    <option key={c.id} value={c.id}>{c.nameMk}</option>
                  ))}
                </select>
              </div>
              <div className="flex gap-4 pt-4">
                <button 
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-grow bg-gray-100 text-gray-700 py-3 rounded-xl font-bold uppercase hover:bg-gray-200 transition"
                >
                  Откажи
                </button>
                <button 
                  type="submit"
                  className="flex-grow bg-red-600 text-white py-3 rounded-xl font-bold uppercase hover:bg-red-700 transition shadow-lg shadow-red-100"
                >
                  Зачувај
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

import React from 'react';
