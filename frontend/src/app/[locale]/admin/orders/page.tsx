'use client';

import { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import api from '@/lib/api';
import { ShoppingBag, User, MapPin, Phone, Calendar, ExternalLink, MessageSquare, Trash2, Download, Filter } from 'lucide-react';
import { useCurrencyStore } from '@/store/useCurrencyStore';
import { toast } from 'react-hot-toast';
import { useLocale } from 'next-intl';

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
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

  const handleDeleteOrder = async (orderId: string) => {
    if (!window.confirm('Дали сте сигурни дека сакате да ја избришете оваа нарачка?')) return;
    try {
      await api.delete(`/orders/${orderId}`);
      toast.success('Нарачката е избришана');
      fetchOrders();
    } catch (error) {
      toast.error('Грешка при бришење');
    }
  };

  const exportToCSV = () => {
    let filteredOrders = orders;
    if (startDate || endDate) {
      filteredOrders = orders.filter((o: any) => {
        const date = new Date(o.createdAt);
        const start = startDate ? new Date(startDate) : new Date(0);
        const end = endDate ? new Date(endDate) : new Date();
        return date >= start && date <= end;
      });
    }

    const headers = ['ID', 'Korisnik', 'Email', 'Adresa', 'Telefon', 'Suma (MKD)', 'Status', 'Datum'];
    const rows = filteredOrders.map((o: any) => [
      o.id.substring(0, 8),
      o.user?.name || 'Gost',
      o.user?.email || 'N/A',
      o.address,
      o.phone,
      o.totalMk,
      o.status,
      new Date(o.createdAt).toLocaleDateString('mk-MK')
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `izvestaj_naracki_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const sendWhatsApp = (order: any) => {
    const ownerPhone = "38970000000"; // Should be from settings
    const message = `*Nova naracka na SportAktiv!*\n\n` +
      `Od: ${order.user?.name || 'Gost'}\n` +
      `Tel: ${order.phone}\n` +
      `Adresa: ${order.address}\n` +
      `Vkupno: ${order.totalMk} MKD\n\n` +
      `Proizvodi:\n` +
      order.items.map((item: any) => `- ${locale === 'mk' ? item.product?.nameMk : item.product?.nameSq} (${item.variant}) x ${item.quantity}`).join('\n');
    
    const waLink = `https://wa.me/${ownerPhone}?text=${encodeURIComponent(message)}`;
    window.open(waLink, '_blank');
  };

  const statusTranslations: any = {
    'pending': 'Во чекање',
    'processing': 'Во обработка',
    'shipped': 'Испратено',
    'completed': 'Завршено',
    'cancelled': 'Откажано'
  };

  if (loading) return <AdminLayout><div className="p-8 text-center font-bold">Начитување нарачки...</div></AdminLayout>;

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-black uppercase italic tracking-tighter text-gray-900 !text-black">Нарачки</h1>
            <p className="text-gray-700 font-medium">Управувајте со нарачките од вашите клиенти.</p>
          </div>
          
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2 bg-white p-2 rounded-2xl border border-gray-100 shadow-sm">
              <Filter size={16} className="text-gray-400 ml-2" />
              <input 
                type="date" 
                value={startDate} 
                onChange={(e) => setStartDate(e.target.value)}
                className="text-[10px] font-black uppercase outline-none bg-transparent"
              />
              <span className="text-gray-300">|</span>
              <input 
                type="date" 
                value={endDate} 
                onChange={(e) => setEndDate(e.target.value)}
                className="text-[10px] font-black uppercase outline-none bg-transparent text-gray-900"
              />
            </div>
            <button 
              onClick={exportToCSV}
              className="flex items-center gap-2 px-6 py-3 bg-gray-900 text-white rounded-2xl font-black uppercase italic text-xs tracking-widest hover:bg-red-600 transition shadow-xl"
            >
              <Download size={16} />
              Експорт (CSV)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {orders
            .filter((o: any) => {
              if (!startDate && !endDate) return true;
              const date = new Date(o.createdAt);
              const start = startDate ? new Date(startDate) : new Date(0);
              const end = endDate ? new Date(endDate) : new Date();
              return date >= start && date <= end;
            })
            .map((order: any) => (
            <div key={order.id} className="bg-white rounded-[2rem] shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-500 group flex flex-col">
              <div className="p-6 flex-grow">
                <div className="flex justify-between items-start mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gray-900 text-white flex items-center justify-center shadow-lg group-hover:bg-red-600 transition-colors">
                      <ShoppingBag size={20} />
                    </div>
                    <div>
                      <p className="text-[9px] font-black uppercase text-gray-500 tracking-widest">ID</p>
                      <p className="font-mono text-[10px] font-bold text-gray-700 uppercase">#{order.id.substring(0, 8)}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => handleDeleteOrder(order.id)}
                    className="p-2 text-gray-300 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>

                <div className="space-y-4 mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center text-gray-400">
                      <User size={14} />
                    </div>
                    <div className="overflow-hidden">
                      <p className="text-xs font-black text-gray-900 uppercase italic truncate">{order.user?.name || 'Гостин'}</p>
                      <p className="text-[9px] font-bold text-gray-500 truncate">{order.user?.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center text-gray-400">
                      <MapPin size={14} />
                    </div>
                    <p className="text-[10px] font-bold text-gray-700 line-clamp-1">{order.address}</p>
                  </div>
                </div>

                <div className="space-y-2 mb-6">
                  <p className="text-[9px] font-black uppercase text-gray-400 tracking-widest border-b border-gray-50 pb-1">Производи ({order.items?.length})</p>
                  <div className="max-h-24 overflow-y-auto pr-2 custom-scrollbar">
                    {order.items?.map((item: any) => (
                      <div key={item.id} className="flex justify-between items-center py-1">
                        <p className="text-[10px] font-bold text-gray-900 line-clamp-1 truncate flex-grow mr-2">{locale === 'mk' ? item.product?.nameMk : item.product?.nameSq}</p>
                        <span className="text-[9px] font-black text-gray-900 shrink-0">{item.quantity}x</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex justify-between items-center bg-gray-50 p-4 rounded-2xl border border-gray-100 mb-6">
                  <div className="flex flex-col">
                    <p className="text-[9px] font-black uppercase text-gray-500 tracking-widest">Статус</p>
                    <select 
                      value={order.status}
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                      className={`mt-1 text-[9px] font-black uppercase italic tracking-widest outline-none bg-transparent cursor-pointer !opacity-100 ${
                        order.status === 'completed' ? 'text-green-600' : 
                        order.status === 'pending' ? 'text-orange-600' : 'text-blue-600'
                      }`}
                    >
                      {Object.keys(statusTranslations).map(key => (
                        <option key={key} value={key} className="text-black">{statusTranslations[key]}</option>
                      ))}
                    </select>
                  </div>
                  <div className="text-right">
                    <p className="text-[9px] font-black uppercase text-gray-500 tracking-widest">Сума</p>
                    <p className="text-xl font-black text-red-600 italic tracking-tighter">{convert(order.totalMk)}</p>
                  </div>
                </div>
              </div>

              <div className="p-6 pt-0 flex gap-2">
                <button 
                  onClick={() => sendWhatsApp(order)}
                  className="flex-grow flex items-center justify-center gap-2 py-3 bg-green-500 text-white rounded-xl font-black uppercase italic text-[10px] tracking-widest hover:bg-green-600 transition shadow-lg shadow-green-50"
                >
                  <MessageSquare size={14} />
                  WhatsApp
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}
