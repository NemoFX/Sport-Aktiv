'use client';

import { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import api from '@/lib/api';
import { toast } from 'react-hot-toast';
import { 
  Save, Palette, Image as ImageIcon, Mail, Globe, 
  Settings as SettingsIcon, FileText, Share2, BarChart3, Bell, Upload, X
} from 'lucide-react';

export default function AdminSettings() {
  const [activeTab, setActiveTab] = useState('branding');
  const [uploading, setUploading] = useState<string | null>(null);
  const [settings, setSettings] = useState({
    // Branding
    primary_color: '#ef4444',
    secondary_color: '#1f2937',
    logo_header: '',
    logo_footer: '',
    eur_rate: '61.5',
    // SMTP Settings
    smtp_host: '',
    smtp_port: '587',
    smtp_user: '',
    smtp_pass: '',
    smtp_from: '',
    // Store Info
    store_name: 'SportAktiv',
    store_address: '',
    store_phone: '',
    store_email: '',
    whatsapp_number: '',
    // Policies
    shipping_policy_mk: '',
    return_policy_mk: '',
    terms_mk: '',
    // Social
    facebook_url: '',
    instagram_url: '',
    tiktok_url: '',
    // Analytics
    google_analytics_id: '',
    pixel_id: '',
    // Shop Logic
    welcome_bonus_mkd: '0',
    free_delivery_threshold: '3000',
    paid_delivery_price: '150',
    // Notification Bar
    notification_bar_text_mk: 'Бесплатна достава за сите нарачки над 3000 МКД',
    notification_bar_text_sq: 'Transport falas për të gjitha porositë mbi 3000 MKD',
    notification_bar_bg: '#111827',
    notification_bar_text_color: '#ffffff',
    notification_bar_enabled: 'true'
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const res = await api.get('/settings');
      setSettings(prev => ({ ...prev, ...res.data }));
    } catch (error) {
      toast.error('Грешка при преземање на подесувањата');
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, key: string) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const uploadData = new FormData();
    uploadData.append('image', file);

    try {
      setUploading(key);
      const res = await api.post('/upload', uploadData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setSettings({ ...settings, [key]: res.data.url });
      toast.success('Сликата е прикачена');
    } catch (error) {
      toast.error('Грешка при прикачување');
    } finally {
      setUploading(null);
    }
  };

  const handleSave = async () => {
    try {
      await api.post('/settings', settings);
      toast.success('Подесувањата се зачувани');
    } catch (error) {
      toast.error('Грешка при зачувување');
    }
  };

  if (loading) return <AdminLayout><div>Начитување...</div></AdminLayout>;

  const tabs = [
    { id: 'branding', name: 'Брендирање', icon: Palette },
    { id: 'shop', name: 'Логика на купување', icon: SettingsIcon },
    { id: 'store', name: 'Продавница', icon: Globe },
    { id: 'smtp', name: 'Е-пошта', icon: Mail },
    { id: 'policies', name: 'Политики', icon: FileText },
    { id: 'social', name: 'Социјални мрежи', icon: Share2 },
    { id: 'analytics', name: 'Аналитика', icon: BarChart3 },
  ];

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-black uppercase italic tracking-tighter text-gray-900">Подесувања</h1>
            <p className="text-gray-500 font-medium">Конфигурирајте го вашиот бизнис.</p>
          </div>
          <button 
            onClick={handleSave}
            className="bg-red-600 text-white px-8 py-3 rounded-2xl font-black uppercase italic tracking-widest hover:bg-black transition-all duration-300 shadow-xl shadow-red-100 flex items-center gap-2"
          >
            <Save size={20} />
            Зачувај промени
          </button>
        </div>

        {/* Tabs Navigation */}
        <div className="flex overflow-x-auto pb-2 gap-2 custom-scrollbar">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-black uppercase italic text-xs tracking-widest whitespace-nowrap transition-all duration-300 border-2 ${
                activeTab === tab.id 
                ? 'bg-gray-900 text-white border-gray-900 shadow-lg' 
                : 'bg-white text-gray-500 border-gray-100 hover:border-gray-300'
              }`}
            >
              <tab.icon size={16} />
              {tab.name}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-8">
          {/* Branding Tab */}
          {activeTab === 'branding' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100 space-y-6">
                <h3 className="text-sm font-black uppercase text-gray-900 border-b pb-4">Бои и Курс</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-black uppercase text-gray-600 mb-2">Примарна боја</label>
                    <div className="flex gap-4">
                      <input type="color" value={settings.primary_color} onChange={(e) => setSettings({ ...settings, primary_color: e.target.value })} className="h-12 w-20 rounded-xl cursor-pointer" />
                      <input type="text" value={settings.primary_color} onChange={(e) => setSettings({ ...settings, primary_color: e.target.value })} className="flex-grow px-4 border rounded-xl font-mono text-sm text-black font-bold" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-black uppercase text-gray-600 mb-2">EUR Курс (1€ = ? MKD)</label>
                    <input type="number" step="0.1" value={settings.eur_rate} onChange={(e) => setSettings({ ...settings, eur_rate: e.target.value })} className="w-full px-4 py-3 border rounded-xl font-black text-xl text-black" />
                  </div>
                </div>
              </div>
              <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100 space-y-8 admin-content-area">
                <h3 className="text-sm font-black uppercase text-gray-900 border-b pb-4">Лого на продавницата</h3>
                
                {/* Header Logo */}
                <div className="space-y-4">
                  <label className="block text-[10px] font-black uppercase text-gray-600 tracking-widest">Лого за Хедер (Header Logo)</label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="relative group aspect-[3/1] rounded-2xl overflow-hidden border-2 border-dashed border-gray-200 bg-gray-50 flex items-center justify-center p-4">
                      {settings.logo_header ? (
                        <>
                          <img src={settings.logo_header} alt="Header Logo" className="max-w-full max-h-full object-contain" />
                          <button 
                            onClick={() => setSettings({ ...settings, logo_header: '' })}
                            className="absolute top-2 right-2 p-1.5 bg-red-600 text-white rounded-lg opacity-0 group-hover:opacity-100 transition shadow-lg"
                          >
                            <X size={14} />
                          </button>
                        </>
                      ) : (
                        <div className="text-center">
                          <ImageIcon size={32} className="text-gray-300 mx-auto mb-1" />
                          <p className="text-[9px] font-black uppercase text-gray-400">Нема лого</p>
                        </div>
                      )}
                    </div>
                    
                    <div className="space-y-3">
                      <div className="relative">
                        <input 
                          type="file" 
                          accept="image/*"
                          onChange={(e) => handleFileUpload(e, 'logo_header')}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                          disabled={uploading === 'logo_header'}
                        />
                        <div className={`w-full py-6 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center transition-all ${
                          uploading === 'logo_header' ? 'bg-gray-50 border-gray-200' : 'bg-red-50/50 border-red-200 hover:border-red-600 hover:bg-red-50'
                        }`}>
                          {uploading === 'logo_header' ? (
                            <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-red-600"></div>
                          ) : (
                            <>
                              <Upload size={20} className="text-red-600 mb-1" />
                              <span className="text-[9px] font-black uppercase text-red-600">Прикачи</span>
                            </>
                          )}
                        </div>
                      </div>
                      <input 
                        type="text" 
                        value={settings.logo_header} 
                        onChange={(e) => setSettings({ ...settings, logo_header: e.target.value })} 
                        placeholder="Или внеси URL линк..." 
                        className="w-full px-4 py-2.5 border rounded-xl text-[11px] font-bold text-black bg-gray-50 focus:bg-white transition" 
                      />
                    </div>
                  </div>
                </div>

                {/* Footer Logo */}
                <div className="space-y-4 pt-4 border-t border-gray-50">
                  <label className="block text-[10px] font-black uppercase text-gray-600 tracking-widest">Лого за Футер (Footer Logo)</label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="relative group aspect-[3/1] rounded-2xl overflow-hidden border-2 border-dashed border-gray-200 bg-gray-50 flex items-center justify-center p-4">
                      {settings.logo_footer ? (
                        <>
                          <img src={settings.logo_footer} alt="Footer Logo" className="max-w-full max-h-full object-contain" />
                          <button 
                            onClick={() => setSettings({ ...settings, logo_footer: '' })}
                            className="absolute top-2 right-2 p-1.5 bg-red-600 text-white rounded-lg opacity-0 group-hover:opacity-100 transition shadow-lg"
                          >
                            <X size={14} />
                          </button>
                        </>
                      ) : (
                        <div className="text-center">
                          <ImageIcon size={32} className="text-gray-300 mx-auto mb-1" />
                          <p className="text-[9px] font-black uppercase text-gray-400">Нема лого</p>
                        </div>
                      )}
                    </div>
                    
                    <div className="space-y-3">
                      <div className="relative">
                        <input 
                          type="file" 
                          accept="image/*"
                          onChange={(e) => handleFileUpload(e, 'logo_footer')}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                          disabled={uploading === 'logo_footer'}
                        />
                        <div className={`w-full py-6 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center transition-all ${
                          uploading === 'logo_footer' ? 'bg-gray-50 border-gray-200' : 'bg-red-50/50 border-red-200 hover:border-red-600 hover:bg-red-50'
                        }`}>
                          {uploading === 'logo_footer' ? (
                            <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-red-600"></div>
                          ) : (
                            <>
                              <Upload size={20} className="text-red-600 mb-1" />
                              <span className="text-[9px] font-black uppercase text-red-600">Прикачи</span>
                            </>
                          )}
                        </div>
                      </div>
                      <input 
                        type="text" 
                        value={settings.logo_footer} 
                        onChange={(e) => setSettings({ ...settings, logo_footer: e.target.value })} 
                        placeholder="Или внеси URL линк..." 
                        className="w-full px-4 py-2.5 border rounded-xl text-[11px] font-bold text-black bg-gray-50 focus:bg-white transition" 
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Shop Tab */}
          {activeTab === 'shop' && (
            <div className="space-y-8">
              <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100 space-y-6 max-w-2xl">
                <h3 className="text-sm font-black uppercase text-gray-900 border-b pb-4">Логика на купување и Попусти</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-[10px] font-black uppercase text-gray-600 mb-2">Добредојде Бонус (МКД)</label>
                    <input 
                      type="number" 
                      value={settings.welcome_bonus_mkd} 
                      onChange={(e) => setSettings({ ...settings, welcome_bonus_mkd: e.target.value })} 
                      className="w-full px-4 py-3 border rounded-xl text-black font-bold" 
                      placeholder="Пример: 500"
                    />
                    <p className="text-[10px] text-gray-500 mt-1 italic">Бонус поени кои ги добива секој нов корисник при регистрација.</p>
                  </div>
                  <div>
                    <label className="block text-[10px] font-black uppercase text-gray-600 mb-2">Граница за бесплатна достава (МКД)</label>
                    <input 
                      type="number" 
                      value={settings.free_delivery_threshold} 
                      onChange={(e) => setSettings({ ...settings, free_delivery_threshold: e.target.value })} 
                      className="w-full px-4 py-3 border rounded-xl text-black font-bold" 
                      placeholder="Пример: 3000"
                    />
                    <p className="text-[10px] text-gray-500 mt-1 italic">Нарачки над оваа сума имаат бесплатна достава.</p>
                  </div>
                  <div>
                    <label className="block text-[10px] font-black uppercase text-gray-600 mb-2">Цена на платена достава (МКД)</label>
                    <input 
                      type="number" 
                      value={settings.paid_delivery_price} 
                      onChange={(e) => setSettings({ ...settings, paid_delivery_price: e.target.value })} 
                      className="w-full px-4 py-3 border rounded-xl text-black font-bold" 
                      placeholder="Пример: 150"
                    />
                    <p className="text-[10px] text-gray-500 mt-1 italic">Фиксна цена за достава доколку не е исполнет прагот.</p>
                  </div>
                </div>
              </div>

              {/* Notification Bar Settings */}
              <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100 space-y-6 max-w-2xl">
                <div className="flex items-center justify-between border-b pb-4">
                  <h3 className="text-sm font-black uppercase text-gray-900">Лента за известувања (Top Bar)</h3>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={settings.notification_bar_enabled === 'true'} 
                      onChange={(e) => setSettings({ ...settings, notification_bar_enabled: e.target.checked ? 'true' : 'false' })} 
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
                  </label>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-black uppercase text-gray-600 mb-2">Текст (Македонски)</label>
                    <input 
                      type="text" 
                      value={settings.notification_bar_text_mk} 
                      onChange={(e) => setSettings({ ...settings, notification_bar_text_mk: e.target.value })} 
                      className="w-full px-4 py-3 border rounded-xl text-black font-bold" 
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black uppercase text-gray-600 mb-2">Текст (Албански)</label>
                    <input 
                      type="text" 
                      value={settings.notification_bar_text_sq} 
                      onChange={(e) => setSettings({ ...settings, notification_bar_text_sq: e.target.value })} 
                      className="w-full px-4 py-3 border rounded-xl text-black font-bold" 
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-black uppercase text-gray-600 mb-2">Боја на позадина</label>
                      <div className="flex gap-2">
                        <input type="color" value={settings.notification_bar_bg} onChange={(e) => setSettings({ ...settings, notification_bar_bg: e.target.value })} className="h-10 w-10 rounded-lg cursor-pointer" />
                        <input type="text" value={settings.notification_bar_bg} onChange={(e) => setSettings({ ...settings, notification_bar_bg: e.target.value })} className="flex-grow px-3 border rounded-lg text-xs font-mono text-black font-bold" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[10px] font-black uppercase text-gray-600 mb-2">Боја на текст</label>
                      <div className="flex gap-2">
                        <input type="color" value={settings.notification_bar_text_color} onChange={(e) => setSettings({ ...settings, notification_bar_text_color: e.target.value })} className="h-10 w-10 rounded-lg cursor-pointer" />
                        <input type="text" value={settings.notification_bar_text_color} onChange={(e) => setSettings({ ...settings, notification_bar_text_color: e.target.value })} className="flex-grow px-3 border rounded-lg text-xs font-mono text-black font-bold" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Store Tab */}
          {activeTab === 'store' && (
            <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100 space-y-6 max-w-2xl">
              <h3 className="text-sm font-black uppercase text-gray-900 border-b pb-4">Информации за контакт</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-[10px] font-black uppercase text-gray-600 mb-2">Име на продавница</label>
                  <input type="text" value={settings.store_name} onChange={(e) => setSettings({ ...settings, store_name: e.target.value })} className="w-full px-4 py-3 border rounded-xl text-black font-bold" />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase text-gray-600 mb-2">Е-пошта за контакт</label>
                  <input type="email" value={settings.store_email} onChange={(e) => setSettings({ ...settings, store_email: e.target.value })} className="w-full px-4 py-3 border rounded-xl text-black font-bold" />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase text-gray-600 mb-2">Телефон</label>
                  <input type="text" value={settings.store_phone} onChange={(e) => setSettings({ ...settings, store_phone: e.target.value })} className="w-full px-4 py-3 border rounded-xl text-black font-bold" />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase text-gray-600 mb-2">WhatsApp Број</label>
                  <input type="text" value={settings.whatsapp_number} onChange={(e) => setSettings({ ...settings, whatsapp_number: e.target.value })} className="w-full px-4 py-3 border rounded-xl text-black font-bold" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[10px] font-black uppercase text-gray-600 mb-2">Адреса</label>
                  <input type="text" value={settings.store_address} onChange={(e) => setSettings({ ...settings, store_address: e.target.value })} className="w-full px-4 py-3 border rounded-xl text-black font-bold" />
                </div>
              </div>
            </div>
          )}

          {/* SMTP Tab */}
          {activeTab === 'smtp' && (
            <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100 space-y-6 max-w-2xl">
              <h3 className="text-sm font-black uppercase text-gray-900 border-b pb-4">SMTP Конфигурација</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="sm:col-span-2">
                  <label className="block text-[10px] font-black uppercase text-gray-600 mb-2">SMTP Host</label>
                  <input type="text" value={settings.smtp_host} onChange={(e) => setSettings({ ...settings, smtp_host: e.target.value })} placeholder="smtp.gmail.com" className="w-full px-4 py-3 border rounded-xl text-black font-bold" />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase text-gray-600 mb-2">Порт</label>
                  <input type="text" value={settings.smtp_port} onChange={(e) => setSettings({ ...settings, smtp_port: e.target.value })} placeholder="587" className="w-full px-4 py-3 border rounded-xl text-black font-bold" />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-[10px] font-black uppercase text-gray-600 mb-2">Корисничко име</label>
                  <input type="text" value={settings.smtp_user} onChange={(e) => setSettings({ ...settings, smtp_user: e.target.value })} className="w-full px-4 py-3 border rounded-xl text-black font-bold" />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-[10px] font-black uppercase text-gray-600 mb-2">Лозинка</label>
                  <input type="password" value={settings.smtp_pass} onChange={(e) => setSettings({ ...settings, smtp_pass: e.target.value })} className="w-full px-4 py-3 border rounded-xl text-black font-bold" />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-[10px] font-black uppercase text-gray-600 mb-2">Од (Email)</label>
                  <input type="text" value={settings.smtp_from} onChange={(e) => setSettings({ ...settings, smtp_from: e.target.value })} className="w-full px-4 py-3 border rounded-xl text-black font-bold" />
                </div>
              </div>
            </div>
          )}

          {/* Policies Tab */}
          {activeTab === 'policies' && (
            <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100 space-y-6">
              <h3 className="text-sm font-black uppercase text-gray-900 border-b pb-4">Правни Политики</h3>
              <div className="space-y-6">
                <div>
                  <label className="block text-[10px] font-black uppercase text-gray-400 mb-2">Политика за достава</label>
                  <textarea rows={4} value={settings.shipping_policy_mk} onChange={(e) => setSettings({ ...settings, shipping_policy_mk: e.target.value })} className="w-full px-4 py-3 border rounded-xl text-black font-bold text-sm" />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase text-gray-400 mb-2">Политика за враќање</label>
                  <textarea rows={4} value={settings.return_policy_mk} onChange={(e) => setSettings({ ...settings, return_policy_mk: e.target.value })} className="w-full px-4 py-3 border rounded-xl text-black font-bold text-sm" />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase text-gray-400 mb-2">Услови на користење</label>
                  <textarea rows={4} value={settings.terms_mk} onChange={(e) => setSettings({ ...settings, terms_mk: e.target.value })} className="w-full px-4 py-3 border rounded-xl text-black font-bold text-sm" />
                </div>
              </div>
            </div>
          )}

          {/* Social Tab */}
          {activeTab === 'social' && (
            <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100 space-y-6 max-w-xl">
              <h3 className="text-sm font-black uppercase text-gray-900 border-b pb-4">Социјални Мрежи</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] font-black uppercase text-gray-400 mb-2">Facebook URL</label>
                  <input type="text" value={settings.facebook_url} onChange={(e) => setSettings({ ...settings, facebook_url: e.target.value })} className="w-full px-4 py-3 border rounded-xl text-black font-bold" />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase text-gray-400 mb-2">Instagram URL</label>
                  <input type="text" value={settings.instagram_url} onChange={(e) => setSettings({ ...settings, instagram_url: e.target.value })} className="w-full px-4 py-3 border rounded-xl text-black font-bold" />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase text-gray-400 mb-2">TikTok URL</label>
                  <input type="text" value={settings.tiktok_url} onChange={(e) => setSettings({ ...settings, tiktok_url: e.target.value })} className="w-full px-4 py-3 border rounded-xl text-black font-bold" />
                </div>
              </div>
            </div>
          )}

          {/* Analytics Tab */}
          {activeTab === 'analytics' && (
            <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100 space-y-6 max-w-xl">
              <h3 className="text-sm font-black uppercase text-gray-900 border-b pb-4">Маркетинг и Аналитика</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] font-black uppercase text-gray-400 mb-2">Google Analytics ID</label>
                  <input type="text" value={settings.google_analytics_id} onChange={(e) => setSettings({ ...settings, google_analytics_id: e.target.value })} placeholder="G-XXXXXXXXXX" className="w-full px-4 py-3 border rounded-xl text-black font-bold" />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase text-gray-400 mb-2">Facebook Pixel ID</label>
                  <input type="text" value={settings.pixel_id} onChange={(e) => setSettings({ ...settings, pixel_id: e.target.value })} placeholder="1234567890" className="w-full px-4 py-3 border rounded-xl text-black font-bold" />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}

