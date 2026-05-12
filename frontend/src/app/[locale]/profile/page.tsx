'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useLocale } from 'next-intl';
import api from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';
import { useCurrencyStore } from '@/store/useCurrencyStore';
import { User, Package, LogOut, ChevronRight, ShoppingBag, MapPin, Phone, Mail, Ticket, Percent } from 'lucide-react';
import { toast } from 'react-hot-toast';
import Link from 'next/link';

export default function ProfilePage() {
  const [orders, setOrders] = useState([]);
  const [activeTab, setActiveTab] = useState('orders');
  const [loading, setLoading] = useState(true);
  
  const router = useRouter();
  const locale = useLocale();
  const { user, token, logout } = useAuthStore();
  const { convert } = useCurrencyStore();

  useEffect(() => {
    if (!token) {
      router.push(`/${locale}/login`);
      return;
    }

    const fetchOrders = async () => {
      try {
        const res = await api.get('/orders/my');
        setOrders(res.data);
      } catch (error) {
        console.error('Error fetching orders:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [token, locale, router]);

  const handleLogout = () => {
    logout();
    toast.success('Успешно се одјавивте');
    router.push(`/${locale}`);
  };

  if (!user) return null;

  return (
    <div className="bg-gray-50 min-h-screen pb-20">
      <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          {/* Sidebar */}
          <div className="lg:col-span-4">
            <div className="bg-white rounded-[2.5rem] shadow-xl border border-gray-100 overflow-hidden sticky top-24">
              <div className="bg-gray-900 p-8 text-center relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-red-600 rounded-bl-full -mr-12 -mt-12 opacity-50"></div>
                <div className="relative z-10">
                  <div className="w-24 h-24 bg-white rounded-full mx-auto mb-4 flex items-center justify-center text-gray-900 shadow-2xl border-4 border-red-600">
                    <User size={40} strokeWidth={2.5} />
                  </div>
                  <h2 className="text-2xl font-black uppercase italic text-white tracking-tighter">{user.name}</h2>
                  <p className="text-red-500 text-[10px] font-black uppercase tracking-[0.2em] mt-1">{user.role}</p>
                </div>
              </div>
              
              <div className="p-8 space-y-4">
                <div className="space-y-4">
                  <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl border border-gray-100">
                    <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-gray-500 shadow-sm">
                      <Mail size={18} />
                    </div>
                    <div>
                      <p className="text-[10px] font-black uppercase text-gray-500 tracking-widest">Е-пошта</p>
                      <p className="text-sm font-bold text-gray-900">{user.email}</p>
                    </div>
                  </div>
                  {user.role === 'admin' && (
                    <Link 
                      href={`/${locale}/admin`}
                      className="flex items-center justify-between w-full p-4 bg-red-50 text-red-600 rounded-2xl border border-red-100 hover:bg-red-600 hover:text-white transition-all duration-300 group"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-sm group-hover:bg-red-500 transition-colors">
                          <Package size={18} />
                        </div>
                        <span className="font-black uppercase italic text-sm">Админ Панел</span>
                      </div>
                      <ChevronRight size={20} />
                    </Link>
                  )}
                </div>

                <button 
                  onClick={handleLogout}
                  className="flex items-center justify-center gap-3 w-full p-5 bg-gray-900 text-white rounded-2xl font-black uppercase italic tracking-widest hover:bg-red-600 transition-all duration-300 shadow-lg"
                >
                  <LogOut size={20} />
                  Одјави се
                </button>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-8">
            <div className="space-y-8">
              {/* Tabs */}
              <div className="flex gap-4 border-b border-gray-100 pb-2">
                <button 
                  onClick={() => setActiveTab('orders')}
                  className={`px-6 py-3 text-sm font-black uppercase italic tracking-widest transition-all duration-300 relative ${
                    activeTab === 'orders' ? 'text-red-600' : 'text-gray-400 hover:text-gray-900'
                  }`}
                >
                  Нарачки
                  {activeTab === 'orders' && <div className="absolute bottom-0 left-0 w-full h-1 bg-red-600 rounded-full"></div>}
                </button>
                <button 
                  onClick={() => setActiveTab('discounts')}
                  className={`px-6 py-3 text-sm font-black uppercase italic tracking-widest transition-all duration-300 relative ${
                    activeTab === 'discounts' ? 'text-red-600' : 'text-gray-400 hover:text-gray-900'
                  }`}
                >
                  Попусти и Купони
                  {activeTab === 'discounts' && <div className="absolute bottom-0 left-0 w-full h-1 bg-red-600 rounded-full"></div>}
                </button>
              </div>

              {activeTab === 'orders' ? (
                <>
                  <div>
                    <h1 className="text-4xl font-black uppercase italic tracking-tighter text-gray-900">Мои Нарачки</h1>
                    <p className="text-gray-500 font-medium mt-2">Преглед на вашата историја на купување.</p>
                  </div>

                  {loading ? (
                    <div className="p-20 text-center bg-white rounded-[2.5rem] border border-gray-100 shadow-sm">
                      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600 mx-auto mb-4"></div>
                      <p className="font-black uppercase text-xs text-gray-400">Начитување нарачки...</p>
                    </div>
                  ) : orders.length === 0 ? (
                    <div className="p-20 text-center bg-white rounded-[2.5rem] border border-gray-100 shadow-sm">
                      <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6 text-gray-300">
                        <ShoppingBag size={40} />
                      </div>
                      <h3 className="text-xl font-black uppercase italic text-gray-900 mb-4 tracking-tighter">Сè уште немате нарачки</h3>
                      <Link 
                        href={`/${locale}`}
                        className="inline-block bg-red-600 text-white px-10 py-4 rounded-2xl font-black uppercase italic tracking-widest hover:bg-black transition-all duration-300 shadow-xl shadow-red-100"
                      >
                        Започни со купување
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {orders.map((order: any) => (
                        <div key={order.id} className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-500 group">
                          <div className="p-8">
                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                              <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-2xl bg-gray-900 text-white flex items-center justify-center shadow-lg group-hover:bg-red-600 transition-colors">
                                  <ShoppingBag size={24} />
                                </div>
                                <div>
                                  <p className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Број на нарачка</p>
                                  <p className="font-mono text-xs font-bold text-gray-600 uppercase">#{order.id.substring(0, 12)}</p>
                                </div>
                              </div>
                              <div className="flex items-center gap-4">
                                <div className="text-right">
                                  <p className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Статус</p>
                                  <span className={`inline-block px-3 py-1 rounded-xl text-[10px] font-black uppercase italic tracking-widest mt-1 ${
                                    order.status === 'completed' ? 'bg-green-100 text-green-700' : 
                                    order.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-blue-100 text-blue-700'
                                  }`}>
                                    {order.status}
                                  </span>
                                </div>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                              <div className="space-y-4">
                                <h4 className="text-[10px] font-black uppercase text-gray-900 border-b border-gray-100 pb-2 tracking-widest">Информации за достава</h4>
                                <div className="space-y-3">
                                  <div className="flex items-center gap-3 text-gray-600">
                                    <MapPin size={16} className="text-red-600" />
                                    <span className="text-sm font-bold">{order.address}</span>
                                  </div>
                                  <div className="flex items-center gap-3 text-gray-600">
                                    <Phone size={16} className="text-red-600" />
                                    <span className="text-sm font-bold">{order.phone}</span>
                                  </div>
                                </div>
                              </div>
                              <div className="space-y-4">
                                <h4 className="text-[10px] font-black uppercase text-gray-900 border-b border-gray-100 pb-2 tracking-widest">Производи ({order.items?.length})</h4>
                                <div className="max-h-40 overflow-y-auto pr-2 custom-scrollbar">
                                  {order.items?.map((item: any) => (
                                    <div key={item.id} className="flex justify-between items-center py-2 border-b border-gray-50 last:border-0">
                                      <div>
                                        <p className="text-xs font-black uppercase italic text-gray-900 line-clamp-1">{locale === 'mk' ? item.product?.nameMk : item.product?.nameSq}</p>
                                        <p className="text-[10px] text-gray-400 font-bold uppercase">{item.variant} × {item.quantity}</p>
                                      </div>
                                      <span className="text-sm font-black text-gray-900">{convert(item.priceMk * item.quantity)}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>

                            <div className="flex justify-between items-end pt-8 border-t border-gray-100">
                              <div>
                                <p className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Датум на нарачка</p>
                                <p className="text-sm font-bold text-gray-900 mt-1">{new Date(order.createdAt).toLocaleDateString('mk-MK', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                              </div>
                              <div className="text-right">
                                <p className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Вкупно за плаќање</p>
                                <p className="text-3xl font-black text-red-600 italic mt-1">{convert(order.totalMk)}</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <div className="space-y-8">
                  <div>
                    <h1 className="text-4xl font-black uppercase italic tracking-tighter text-gray-900">Попусти и Купони</h1>
                    <p className="text-gray-500 font-medium mt-2">Ексклузивни понуди за лојални корисници.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Discount Card 1 */}
                    <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100 relative overflow-hidden group">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-red-50 rounded-bl-full -mr-16 -mt-16 group-hover:bg-red-600 transition-colors duration-500"></div>
                      <div className="relative z-10">
                        <div className="w-12 h-12 bg-red-600 text-white rounded-2xl flex items-center justify-center mb-6 shadow-lg">
                          <Ticket size={24} />
                        </div>
                        <h3 className="text-2xl font-black uppercase italic text-gray-900 tracking-tighter mb-2">Добредојде!</h3>
                        <p className="text-gray-500 text-sm font-bold mb-6">Добијте 10% попуст на вашата следна нарачка.</p>
                        <div className="flex items-center gap-4">
                          <div className="px-4 py-2 bg-gray-50 border-2 border-dashed border-gray-200 rounded-xl font-mono font-black text-gray-900">
                            WELCOME10
                          </div>
                          <button className="text-[10px] font-black uppercase text-red-600 hover:underline">Копирај</button>
                        </div>
                      </div>
                    </div>

                    {/* Discount Card 2 */}
                    <div className="bg-gray-900 p-8 rounded-[2.5rem] shadow-xl border border-gray-800 relative overflow-hidden group">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-red-600/20 rounded-bl-full -mr-16 -mt-16 group-hover:bg-red-600 transition-colors duration-500"></div>
                      <div className="relative z-10">
                        <div className="w-12 h-12 bg-white text-gray-900 rounded-2xl flex items-center justify-center mb-6 shadow-lg">
                          <Percent size={24} />
                        </div>
                        <h3 className="text-2xl font-black uppercase italic text-white tracking-tighter mb-2">Лојалност</h3>
                        <p className="text-gray-400 text-sm font-bold mb-6">Повеќе купување, повеќе поени за попуст.</p>
                        <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                          <div className="w-1/3 h-full bg-red-600 rounded-full shadow-[0_0_10px_rgba(239,68,68,0.5)]"></div>
                        </div>
                        <p className="text-[10px] font-black uppercase text-gray-500 mt-4 tracking-widest">350 / 1000 поени до следен купон</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
