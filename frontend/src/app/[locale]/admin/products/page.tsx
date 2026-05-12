'use client';

import { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import api from '@/lib/api';
import { toast } from 'react-hot-toast';
import { Plus, Edit, Trash2, Search, Package, Star, X } from 'lucide-react';
import { useCurrencyStore } from '@/store/useCurrencyStore';

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const { convert } = useCurrencyStore();
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingCategory] = useState<any>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [formData, setFormData] = useState({
    nameMk: '',
    nameSq: '',
    descriptionMk: '',
    descriptionSq: '',
    priceMk: '',
    discountPrice: '',
    images: '',
    stock: '',
    categoryId: '',
    featured: false,
    variants: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [pRes, cRes] = await Promise.all([
        api.get('/products?limit=100'),
        api.get('/categories')
      ]);
      const fetchedProducts = pRes.data.products || (Array.isArray(pRes.data) ? pRes.data : []);
      setProducts(fetchedProducts);
      setCategories(cRes.data);
      setSelectedIds([]); // Clear selection on refresh
    } catch (error) {
      toast.error('Грешка при преземање податоци');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(filteredProducts.map((p: any) => p.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleBulkDelete = async () => {
    if (!confirm(`Дали сте сигурни дека сакате да избришете ${selectedIds.length} производи?`)) return;
    try {
      await api.post('/products/bulk-delete', { ids: selectedIds });
      toast.success('Производите се избришани');
      fetchData();
    } catch (error) {
      toast.error('Грешка при групно бришење');
    }
  };

  const handleBulkToggleFeatured = async (featured: boolean) => {
    try {
      await api.post('/products/bulk-update', { 
        ids: selectedIds, 
        data: { featured } 
      });
      toast.success('Производите се ажурирани');
      fetchData();
    } catch (error) {
      toast.error('Грешка при ажурирање');
    }
  };

  const handleBulkChangeCategory = async (categoryId: string) => {
    if (!categoryId) return;
    try {
      await api.post('/products/bulk-update', { 
        ids: selectedIds, 
        data: { categoryId } 
      });
      toast.success('Категориите се променети');
      fetchData();
    } catch (error) {
      toast.error('Грешка при ажурирање на категории');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        priceMk: parseFloat(formData.priceMk),
        discountPrice: formData.discountPrice ? parseFloat(formData.discountPrice) : null,
        stock: parseInt(formData.stock),
      };

      if (editingProduct) {
        await api.put(`/products/${editingProduct.id}`, payload);
        toast.success('Производот е ажуриран');
      } else {
        await api.post('/products', payload);
        toast.success('Производот е креиран');
      }
      setShowModal(false);
      fetchData();
    } catch (error) {
      toast.error('Грешка при зачувување');
    }
  };

  const handleEdit = (product: any) => {
    setEditingCategory(product);
    setFormData({
      nameMk: product.nameMk,
      nameSq: product.nameSq,
      descriptionMk: product.descriptionMk,
      descriptionSq: product.descriptionSq,
      priceMk: product.priceMk.toString(),
      discountPrice: product.discountPrice?.toString() || '',
      images: product.images,
      stock: product.stock.toString(),
      categoryId: product.categoryId,
      featured: product.featured,
      variants: product.variants || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Дали сте сигурни?')) return;
    try {
      await api.delete(`/products/${id}`);
      toast.success('Производот е избришан');
      fetchData();
    } catch (error) {
      toast.error('Грешка при бришење');
    }
  };

  if (loading) return <AdminLayout><div>Начитување...</div></AdminLayout>;

  const filteredProducts = products.filter((p: any) => 
    p.nameMk.toLowerCase().includes(search.toLowerCase()) ||
    p.category?.nameMk?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-black uppercase italic">Менаџирање на производи</h1>
            <p className="text-gray-500">Управувајте со вашиот инвентар.</p>
          </div>
          <button 
            onClick={() => { setEditingCategory(null); setFormData({
              nameMk: '', nameSq: '', descriptionMk: '', descriptionSq: '',
              priceMk: '', discountPrice: '', images: '', stock: '',
              categoryId: '', featured: false, variants: ''
            }); setShowModal(true); }}
            className="bg-red-600 text-white px-6 py-2.5 rounded-lg font-bold flex items-center gap-2 hover:bg-red-700 transition"
          >
            <Plus size={20} />
            Додај нов производ
          </button>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
          <div className="p-4 border-b flex items-center justify-between gap-4">
            <div className="relative flex-grow max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input 
                type="text" 
                placeholder="Пребарај производи..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border rounded-lg outline-none focus:border-red-600 transition"
              />
            </div>

            {selectedIds.length > 0 && (
              <div className="flex items-center gap-2 animate-in fade-in slide-in-from-top-1">
                <span className="text-xs font-black uppercase text-red-600 mr-2">Избрани: {selectedIds.length}</span>
                <select 
                  onChange={(e) => handleBulkChangeCategory(e.target.value)}
                  className="px-3 py-2 border rounded-lg text-[10px] font-black uppercase outline-none focus:border-red-600 transition"
                  defaultValue=""
                >
                  <option value="" disabled>Промени категорија</option>
                  {categories.map((c: any) => (
                    <option key={c.id} value={c.id}>{c.nameMk}</option>
                  ))}
                </select>
                <button 
                  onClick={() => handleBulkToggleFeatured(true)}
                  className="p-2 bg-yellow-50 text-yellow-600 rounded-lg hover:bg-yellow-100 transition border border-yellow-100"
                  title="Издвој"
                >
                  <Star size={18} />
                </button>
                <button 
                  onClick={handleBulkDelete}
                  className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition border border-red-100"
                  title="Избриши"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-6 py-4 w-10">
                    <input 
                      type="checkbox" 
                      onChange={handleSelectAll}
                      checked={selectedIds.length === filteredProducts.length && filteredProducts.length > 0}
                      className="w-4 h-4 accent-red-600 rounded cursor-pointer"
                    />
                  </th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Производ</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Категорија</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Цена</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Залиха</th>
                  <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Акции</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredProducts.map((product: any) => (
                  <tr key={product.id} className={`hover:bg-gray-50 transition ${selectedIds.includes(product.id) ? 'bg-red-50/30' : ''}`}>
                    <td className="px-6 py-4">
                      <input 
                        type="checkbox" 
                        checked={selectedIds.includes(product.id)}
                        onChange={() => handleSelectOne(product.id)}
                        className="w-4 h-4 accent-red-600 rounded cursor-pointer"
                      />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <img src={product.images.split(',')[0]} className="w-12 h-12 rounded-xl object-cover border shadow-sm" />
                        <div>
                          <div className="font-bold text-gray-900 line-clamp-1">{product.nameMk}</div>
                        {product.featured && (
                          <div className="inline-flex items-center mt-1 px-2 py-0.5 rounded text-[9px] font-black uppercase bg-yellow-100 text-yellow-800 border border-yellow-200">
                            ★ Издвоен
                          </div>
                        )}
                      </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {product.category?.nameMk}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-black text-gray-900">{convert(product.priceMk)}</div>
                      {product.discountPrice && <div className="text-[10px] text-red-500 line-through font-bold">{convert(product.discountPrice)}</div>}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${
                        product.stock > 10 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                      }`}>
                        {product.stock} на залиха
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <button onClick={() => handleEdit(product)} className="p-2 text-gray-400 hover:text-blue-600 transition">
                        <Edit size={18} />
                      </button>
                      <button onClick={() => handleDelete(product.id)} className="p-2 text-gray-400 hover:text-red-600 transition">
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Product Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl my-8 overflow-hidden">
            <div className="p-6 border-b bg-gray-50 flex justify-between items-center">
              <h2 className="text-xl font-black uppercase italic">
                {editingProduct ? 'Уреди производ' : 'Нов производ'}
              </h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold uppercase text-gray-700 mb-2">Име (MK)</label>
                  <input type="text" required value={formData.nameMk} onChange={(e) => setFormData({...formData, nameMk: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border focus:ring-2 focus:ring-red-600 outline-none transition" />
                </div>
                <div>
                  <label className="block text-sm font-bold uppercase text-gray-700 mb-2">Опис (MK)</label>
                  <textarea rows={3} value={formData.descriptionMk} onChange={(e) => setFormData({...formData, descriptionMk: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border focus:ring-2 focus:ring-red-600 outline-none transition" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold uppercase text-gray-700 mb-2">Цена (MKD)</label>
                    <input type="number" required value={formData.priceMk} onChange={(e) => setFormData({...formData, priceMk: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border focus:ring-2 focus:ring-red-600 outline-none transition" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold uppercase text-gray-700 mb-2">Залиха</label>
                    <input type="number" required value={formData.stock} onChange={(e) => setFormData({...formData, stock: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border focus:ring-2 focus:ring-red-600 outline-none transition" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-bold uppercase text-gray-700 mb-2">Категорија</label>
                  <select required value={formData.categoryId} onChange={(e) => setFormData({...formData, categoryId: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border focus:ring-2 focus:ring-red-600 outline-none transition bg-white">
                    <option value="">Избери категорија</option>
                    {categories.map((c: any) => (
                      <option key={c.id} value={c.id}>{c.nameMk}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold uppercase text-gray-700 mb-2">Име (SQ)</label>
                  <input type="text" required value={formData.nameSq} onChange={(e) => setFormData({...formData, nameSq: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border focus:ring-2 focus:ring-red-600 outline-none transition" />
                </div>
                <div>
                  <label className="block text-sm font-bold uppercase text-gray-700 mb-2">Слики (URL, одделени со запирка)</label>
                  <input type="text" required value={formData.images} onChange={(e) => setFormData({...formData, images: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border focus:ring-2 focus:ring-red-600 outline-none transition" placeholder="https://..." />
                </div>
                <div className="flex items-center space-x-2 py-4">
                  <input type="checkbox" id="featured" checked={formData.featured} onChange={(e) => setFormData({...formData, featured: e.target.checked})} className="w-5 h-5 accent-red-600" />
                  <label htmlFor="featured" className="text-sm font-bold uppercase text-gray-700">Издвоен производ</label>
                </div>
                <div className="flex gap-4 pt-6">
                  <button type="button" onClick={() => setShowModal(false)} className="flex-grow bg-gray-100 text-gray-700 py-3 rounded-xl font-bold uppercase hover:bg-gray-200 transition">Откажи</button>
                  <button type="submit" className="flex-grow bg-red-600 text-white py-3 rounded-xl font-bold uppercase hover:bg-red-700 transition shadow-lg">Зачувај</button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}


