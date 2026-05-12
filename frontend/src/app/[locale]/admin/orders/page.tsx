'use client';

import { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import api from '@/lib/api';
import { ShoppingBag, User, MapPin, Phone, Calendar, ExternalLink, MessageSquare } from 'lucide-react';
import { useCurrencyStore } from '@/store/useCurrencyStore';
import { toast } from 'react-hot-toast';
import { useLocale } from 'next-intl';

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { convert } = useCurrencyStore();
  const locale = useLocale();

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await api.get('/orders/all');
      setOrders(res.data);
    } catch (error) {
      console.error('Error fetching orders:', error);
      toast.error('Грешка при влечење на нарачки');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    try {
      await api.put(`/orders/${orderId}/status`, { status: newStatus });
      toast.success('Статусот е ажуриран');
      fetchOrders();
    } catch (error) {
      toast.error('Грешка при ажурирање');
    }
  };

  const sendWhatsApp = (order: any) => {
    const ownerPhone = "38970000000"; // Should be from settings
    const message = `*Nova naracka na SportAktiv!*\n\n` +
      `Od: ${order.user?.name}\n` +
      `Tel: ${order.phone}\n` +
      `Adresa: ${order.address}\n` +
      `Vkupno: ${order.totalMk} MKD\n\n` +
      `Proizvodi:\n` +
      order.items.map((item: any) => `- ${locale === 'mk' ? item.product?.nameMk : item.product?.nameSq} (${item.variant}) x ${item.quantity}`).join('\n');
    
    const waLink = `https://wa.me/${ownerPhone}?text=${encodeURIComponent(message)}`;
    window.open(waLink, '_blank');
  };

  if (loading) return <AdminLayout><div className="p-8 text-center font-bold">Начитување нарачки...</div></AdminLayout>;

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-black uppercase italic tracking-tighter text-gray-900">Нарачки</h1>
          <p className="text-gray-500 font-medium">Управувајте со нарачките од вашите клиенти.</p>
        </div>

        <div className="space-y-6">
          {orders.map((order: any) => (
            <div key={order.id} className="bg-white rounded-[2rem] shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-500 group">
              <div className="p-8">
                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-8">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-gray-900 text-white flex items-center justify-center shadow-lg group-hover:bg-red-600 transition-colors">
                      <ShoppingBag size={28} />
                    </div>
                    <div>
                      <p className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Нарачка ID</p>
                      <p className="font-mono text-sm font-bold text-gray-600 uppercase">#{order.id.substring(0, 12)}</p>
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap items-center gap-4 w-full lg:w-auto">
                    <button 
                      onClick={() => sendWhatsApp(order)}
                      className="flex items-center gap-2 px-6 py-3 bg-green-500 text-white rounded-xl font-black uppercase italic text-xs tracking-widest hover:bg-green-600 transition shadow-lg shadow-green-100"
                    >
                      <MessageSquare size={16} />
                      WhatsApp
                    </button>
                    
                    <div className="flex flex-col">
                      <p className="text-[10px] font-black uppercase text-gray-400 tracking-widest mb-1">Статус на нарачка</p>
                      <select 
                        value={order.status}
                        onChange={(e) => handleStatusChange(order.id, e.target.value)}
                        className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase italic tracking-widest outline-none cursor-pointer transition border-2 ${
                          order.status === 'completed' ? 'border-green-500 bg-green-50 text-green-700' : 
                          order.status === 'pending' ? 'border-yellow-500 bg-yellow-50 text-yellow-700' : 'border-blue-500 bg-blue-50 text-blue-700'
                        }`}
                      >
                        <option value="pending">Pending</option>
                        <option value="processing">Processing</option>
                        <option value="shipped">Shipped</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8 border-y border-gray-50 py-8">
                  <div className="space-y-4">
                    <h4 className="text-[10px] font-black uppercase text-gray-400 tracking-widest flex items-center gap-2">
                      <User size={14} /> Клиент
                    </h4>
                    <div>
                      <p className="text-sm font-black text-gray-900 uppercase italic">{order.user?.name || 'Гостин'}</p>
                      <p className="text-xs font-bold text-gray-500">{order.user?.email}</p>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <h4 className="text-[10px] font-black uppercase text-gray-400 tracking-widest flex items-center gap-2">
                      <MapPin size={14} /> Адреса
                    </h4>
                    <p className="text-sm font-bold text-gray-900">{order.address}</p>
                  </div>
                  <div className="space-y-4">
                    <h4 className="text-[10px] font-black uppercase text-gray-400 tracking-widest flex items-center gap-2">
                      <Phone size={14} /> Контакт
                    </h4>
                    <p className="text-sm font-bold text-gray-900">{order.phone}</p>
                  </div>
                </div>

                <div className="space-y-4 mb-8">
                  <h4 className="text-[10px] font-black uppercase text-gray-900 tracking-widest border-b border-gray-100 pb-2">Производи во нарачка</h4>
                  <div className="grid grid-cols-1 gap-3">
                    {order.items?.map((item: any) => (
                      <div key={item.id} className="flex justify-between items-center bg-gray-50 p-4 rounded-2xl border border-gray-100 group-hover:bg-white transition-colors">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-xl overflow-hidden border border-gray-200 bg-white">
                            <img src={item.product?.images.split(',')[0]} alt="" className="w-full h-full object-cover" />
                          </div>
                          <div>
                            <p className="text-xs font-black uppercase italic text-gray-900">{locale === 'mk' ? item.product?.nameMk : item.product?.nameSq}</p>
                            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">{item.variant} × {item.quantity}</p>
                          </div>
                        </div>
                        <span className="text-sm font-black text-gray-900">{convert(item.priceMk * item.quantity)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex justify-between items-end">
                  <div>
                    <p className="text-[10px] font-black uppercase text-gray-400 tracking-widest flex items-center gap-2">
                      <Calendar size={14} /> Датум
                    </p>
                    <p className="text-sm font-bold text-gray-900 mt-1">{new Date(order.createdAt).toLocaleDateString('mk-MK', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Вкупна сума</p>
                    <p className="text-4xl font-black text-red-600 italic tracking-tighter">{convert(order.totalMk)}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}
