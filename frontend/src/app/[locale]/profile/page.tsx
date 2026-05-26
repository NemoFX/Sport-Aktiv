'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useLocale } from 'next-intl';
import api from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';
import { useCurrencyStore } from '@/store/useCurrencyStore';
import { User, Package, LogOut, ChevronRight, ShoppingBag, MapPin, Phone, Mail, Ticket, Percent, Upload, Image as ImageIcon, X } from 'lucide-react';
import { toast } from 'react-hot-toast';
import Link from 'next/link';

export default function ProfilePage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState('orders');
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    phone: '',
    avatar: ''
  });
  const [passData, setPassData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  
  const router = useRouter();
  const locale = useLocale();
  const { user, token, logout, setAuth } = useAuthStore();
  const { convert } = useCurrencyStore();

  useEffect(() => {
    if (!token) {
      router.push(`/${locale}/login`);
      return;
    }

    if (user) {
      setFormData({
        name: user.name || '',
        address: user.address || '',
        phone: user.phone || '',
        avatar: user.avatar || ''
      });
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
  }, [token, locale, router, user]);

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
      setFormData({ ...formData, avatar: res.data.url });
      toast.success('Сликата е прикачена');
    } catch (error) {
      toast.error('Грешка при прикачување');
    } finally {
      setUploading(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.put('/users/profile', formData);
      setAuth(res.data, token!);
      toast.success('Профилот е ажуриран!');
      setIsEditing(false);
    } catch (error) {
      toast.error('Грешка при ажурирање на профилот');
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passData.newPassword !== passData.confirmPassword) {
      return toast.error('Лозинките не се совпаѓаат');
    }
    try {
      await api.put('/users/change-password', passData);
      toast.success('Лозинката е променета!');
      setPassData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Грешка при промена на лозинка');
    }
  };

  const handleLogout = () => {
    logout();
    toast.success('Успешно се одјавивте');
    router.push(`/${locale}`);
  };

  if (!user) return null;

  return (
    <div className="bg-gray-50 min-h-screen pb-20">
      <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 admin-content-area">
          
          {/* Sidebar */}
          <div className="lg:col-span-4">
            <div className="bg-white rounded-[2.5rem] shadow-xl border border-gray-100 overflow-hidden sticky top-24">
              <div className="bg-gray-900 p-8 text-center relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-red-600 rounded-bl-full -mr-12 -mt-12 opacity-50"></div>
                <div className="relative z-10">
                  <div className="w-24 h-24 bg-white rounded-full mx-auto mb-4 flex items-center justify-center text-gray-900 shadow-2xl border-4 border-red-600 overflow-hidden">
                    {user?.avatar ? (
                      <img src={user.avatar} alt={user.name || ''} className="w-full h-full object-cover" />
                    ) : (
                      <User size={40} strokeWidth={2.5} />
                    )}
                  </div>
                  <h2 className="text-2xl font-black uppercase italic text-white tracking-tighter">{user?.name || 'Korisnik'}</h2>
                  <p className="text-red-500 text-[10px] font-black uppercase tracking-[0.2em] mt-1">{user?.role || 'customer'}</p>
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
                      <p className="text-sm font-bold text-gray-900">{user?.email}</p>
                    </div>
                  </div>
                  {user?.role === 'admin' && (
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
          <div className="lg:col-span-8 admin-content-area">
            <div className="space-y-8">
              {/* Tabs */}
              <div className="flex flex-wrap gap-4 mb-12 border-b border-gray-100">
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
                <button 
                  onClick={() => setActiveTab('settings')}
                  className={`px-6 py-3 text-sm font-black uppercase italic tracking-widest transition-all duration-300 relative ${
                    activeTab === 'settings' ? 'text-red-600' : 'text-gray-400 hover:text-gray-900'
                  }`}
                >
                  Подесувања
                  {activeTab === 'settings' && <div className="absolute bottom-0 left-0 w-full h-1 bg-red-600 rounded-full"></div>}
                </button>
              </div>

              {activeTab === 'orders' ? (
                <>
                  <div>
                    <h1 className="text-4xl font-black uppercase italic tracking-tighter text-gray-900">Мои Нарачки</h1>
                    <p className="text-gray-700 font-medium mt-2">Преглед на вашата историја на купување.</p>
                  </div>

                  {loading ? (
                    <div className="p-20 text-center bg-white rounded-[2.5rem] border border-gray-100 shadow-sm">
                      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600 mx-auto mb-4"></div>
                      <p className="font-black uppercase text-xs text-gray-900">Начитување нарачки...</p>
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
                                  <p className="text-[10px] font-black uppercase text-gray-700 tracking-widest">Број на нарачка</p>
                                  <p className="font-mono text-xs font-bold text-gray-900 uppercase">#{order.id.substring(0, 12)}</p>
                                </div>
                              </div>
                              <div className="flex items-center gap-4">
                                <div className="text-right">
                                  <p className="text-[10px] font-black uppercase text-gray-700 tracking-widest">Статус</p>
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
                                  <div className="flex items-center gap-3 text-gray-900">
                                    <MapPin size={16} className="text-red-600" />
                                    <span className="text-sm font-bold">{order.address}</span>
                                  </div>
                                  <div className="flex items-center gap-3 text-gray-900">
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
                                        <p className="text-[10px] text-gray-700 font-bold uppercase">{item.variant} × {item.quantity}</p>
                                      </div>
                                      <span className="text-sm font-black text-gray-900">{convert(item.priceMk * item.quantity)}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>

                            <div className="flex justify-between items-end pt-8 border-t border-gray-100">
                              <div>
                                <p className="text-[10px] font-black uppercase text-gray-700 tracking-widest">Датум на нарачка</p>
                                <p className="text-sm font-bold text-gray-900 mt-1">{new Date(order.createdAt).toLocaleDateString('mk-MK', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                              </div>
                              <div className="text-right">
                                <p className="text-[10px] font-black uppercase text-gray-700 tracking-widest">Вкупно за плаќање</p>
                                <p className="text-3xl font-black text-red-600 italic mt-1">{convert(order.totalMk)}</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              ) : activeTab === 'discounts' ? (
                <div className="space-y-8">
                  <div>
                    <h1 className="text-4xl font-black uppercase italic tracking-tighter text-gray-900">Попусти и Купони</h1>
                    <p className="text-gray-700 font-medium mt-2">Ексклузивни понуди за лојални корисници.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Loyalty Card */}
                    <div className="bg-gray-900 p-8 rounded-[2.5rem] shadow-xl border border-gray-800 relative overflow-hidden group md:col-span-2">
                      <div className="absolute top-0 right-0 w-48 h-48 bg-red-600/20 rounded-bl-full -mr-24 -mt-24 group-hover:bg-red-600 transition-colors duration-500"></div>
                      <div className="relative z-10 flex flex-col md:flex-row md:items-center gap-8">
                        <div className="w-20 h-20 bg-white text-gray-900 rounded-3xl flex items-center justify-center shadow-lg shrink-0">
                          <Percent size={40} />
                        </div>
                        <div className="flex-grow">
                          <h3 className="text-3xl font-black uppercase italic text-white tracking-tighter mb-2">Вашата Лојалност</h3>
                          <p className="text-gray-300 text-sm font-bold mb-6">Собравте {user?.loyaltyPoints || 0} поени. Секои 1000 поени ви носат купон од 500 МКД!</p>
                          <div className="h-4 bg-gray-800 rounded-full overflow-hidden border border-gray-700">
                            <div 
                              className="h-full bg-red-600 rounded-full shadow-[0_0_15px_rgba(239,68,68,0.6)] transition-all duration-1000"
                              style={{ width: `${user?.loyaltyPoints ? Math.min((user.loyaltyPoints % 1000) / 10, 100) : 0}%` }}
                            ></div>
                          </div>
                          <p className="text-[10px] font-black uppercase text-gray-400 mt-4 tracking-widest">
                            {user?.loyaltyPoints ? (user.loyaltyPoints % 1000) : 0} / 1000 поени до следен купон
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Discount Card 1 */}
                    <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100 relative overflow-hidden group">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-red-50 rounded-bl-full -mr-16 -mt-16 group-hover:bg-red-600 transition-colors duration-500"></div>
                      <div className="relative z-10">
                        <div className="w-12 h-12 bg-red-600 text-white rounded-2xl flex items-center justify-center mb-6 shadow-lg">
                          <Ticket size={24} />
                        </div>
                        <h3 className="text-2xl font-black uppercase italic text-gray-900 tracking-tighter mb-2">Добредојде!</h3>
                        <p className="text-gray-700 text-sm font-bold mb-6">Добијте 10% попуст на вашата следна нарачка.</p>
                        <div className="flex items-center gap-4">
                          <div className="px-4 py-2 bg-gray-50 border-2 border-dashed border-gray-200 rounded-xl font-mono font-black text-gray-900">
                            WELCOME10
                          </div>
                          <button className="text-[10px] font-black uppercase text-red-600 hover:underline">Копирај</button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-8">
                  <div>
                    <h1 className="text-4xl font-black uppercase italic tracking-tighter text-gray-900">Подесувања на профил</h1>
                    <p className="text-gray-700 font-medium mt-2">Ажурирајте ги вашите лични информации и лозинка.</p>
                  </div>

                  <div className="grid grid-cols-1 gap-8">
                    {/* Profile Form */}
                    <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
                      <h2 className="text-xl font-black uppercase italic mb-6 text-gray-900">Лични информации</h2>
                      <form onSubmit={handleUpdateProfile} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                            <label className="block text-[10px] font-black uppercase text-gray-700 mb-2 tracking-widest">Целосно име</label>
                            <input 
                              type="text"
                              value={formData.name}
                              onChange={(e) => setFormData({...formData, name: e.target.value})}
                              className="w-full px-5 py-4 rounded-2xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-red-600 outline-none transition font-bold text-gray-900"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-black uppercase text-gray-700 mb-2 tracking-widest">Телефон</label>
                            <input 
                              type="text"
                              value={formData.phone}
                              onChange={(e) => setFormData({...formData, phone: e.target.value})}
                              className="w-full px-5 py-4 rounded-2xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-red-600 outline-none transition font-bold text-gray-900"
                            />
                          </div>
                          <div className="md:col-span-2">
                            <label className="block text-[10px] font-black uppercase text-gray-700 mb-2 tracking-widest">Адреса за достава</label>
                            <input 
                              type="text"
                              value={formData.address}
                              onChange={(e) => setFormData({...formData, address: e.target.value})}
                              className="w-full px-5 py-4 rounded-2xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-red-600 outline-none transition font-bold text-gray-900"
                            />
                          </div>
                          <div className="md:col-span-2">
                            <label className="block text-[10px] font-black uppercase text-gray-700 mb-2 tracking-widest">Профилна слика</label>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="relative group aspect-square max-w-[150px] rounded-3xl overflow-hidden border-2 border-dashed border-gray-200 bg-gray-50 flex items-center justify-center">
                                {formData.avatar ? (
                                  <>
                                    <img src={formData.avatar} alt="Avatar" className="w-full h-full object-cover" />
                                    <button 
                                      type="button"
                                      onClick={() => setFormData({ ...formData, avatar: '' })}
                                      className="absolute top-2 right-2 p-1.5 bg-red-600 text-white rounded-lg opacity-0 group-hover:opacity-100 transition shadow-lg"
                                    >
                                      <X size={14} />
                                    </button>
                                  </>
                                ) : (
                                  <div className="text-center">
                                    <ImageIcon size={32} className="text-gray-300 mx-auto mb-1" />
                                    <p className="text-[9px] font-black uppercase text-gray-400">Нема слика</p>
                                  </div>
                                )}
                              </div>
                              
                              <div className="space-y-3">
                                <div className="relative">
                                  <input 
                                    type="file" 
                                    accept="image/*"
                                    onChange={handleFileUpload}
                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                    disabled={uploading}
                                  />
                                  <div className={`w-full py-8 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center transition-all ${
                                    uploading ? 'bg-gray-50 border-gray-200' : 'bg-red-50/50 border-red-200 hover:border-red-600 hover:bg-red-50'
                                  }`}>
                                    {uploading ? (
                                      <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-red-600"></div>
                                    ) : (
                                      <>
                                        <Upload size={20} className="text-red-600 mb-1" />
                                        <span className="text-[9px] font-black uppercase text-red-600">Прикачи слика</span>
                                      </>
                                    )}
                                  </div>
                                </div>
                                <input 
                                  type="text" 
                                  value={formData.avatar}
                                  onChange={(e) => setFormData({...formData, avatar: e.target.value})}
                                  placeholder="Или внеси URL линк..."
                                  className="w-full px-5 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white text-xs font-bold text-gray-900"
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                        <button type="submit" className="bg-red-600 text-white px-8 py-4 rounded-2xl font-black uppercase italic tracking-widest hover:bg-black transition-all duration-300 shadow-xl shadow-red-100">
                          Зачувај промени
                        </button>
                      </form>
                    </div>

                    {/* Password Form */}
                    <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
                      <h2 className="text-xl font-black uppercase italic mb-6 text-gray-900">Промена на лозинка</h2>
                      <form onSubmit={handleChangePassword} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                          <div>
                            <label className="block text-[10px] font-black uppercase text-gray-700 mb-2 tracking-widest">Тековна лозинка</label>
                            <input 
                              type="password"
                              value={passData.currentPassword}
                              onChange={(e) => setPassData({...passData, currentPassword: e.target.value})}
                              className="w-full px-5 py-4 rounded-2xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-red-600 outline-none transition font-bold text-gray-900"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-black uppercase text-gray-700 mb-2 tracking-widest">Нова лозинка</label>
                            <input 
                              type="password"
                              value={passData.newPassword}
                              onChange={(e) => setPassData({...passData, newPassword: e.target.value})}
                              className="w-full px-5 py-4 rounded-2xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-red-600 outline-none transition font-bold text-gray-900"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-black uppercase text-gray-700 mb-2 tracking-widest">Потврди нова лозинка</label>
                            <input 
                              type="password"
                              value={passData.confirmPassword}
                              onChange={(e) => setPassData({...passData, confirmPassword: e.target.value})}
                              className="w-full px-5 py-4 rounded-2xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-red-600 outline-none transition font-bold text-gray-900"
                            />
                          </div>
                        </div>
                        <button type="submit" className="bg-gray-900 text-white px-8 py-4 rounded-2xl font-black uppercase italic tracking-widest hover:bg-red-600 transition-all duration-300 shadow-xl">
                          Ажурирај лозинка
                        </button>
                      </form>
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
