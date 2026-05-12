'use client';

import { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import api from '@/lib/api';
import { toast } from 'react-hot-toast';
import { 
  Save, Palette, Image as ImageIcon, Mail, Globe, 
  Settings as SettingsIcon, FileText, Share2, BarChart3, Bell
} from 'lucide-react';

export default function AdminSettings() {
  const [activeTab, setActiveTab] = useState('branding');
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
    pixel_id: ''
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
                    <label className="block text-[10px] font-black uppercase text-gray-400 mb-2">Примарна боја</label>
                    <div className="flex gap-4">
                      <input type="color" value={settings.primary_color} onChange={(e) => setSettings({ ...settings, primary_color: e.target.value })} className="h-12 w-20 rounded-xl cursor-pointer" />
                      <input type="text" value={settings.primary_color} onChange={(e) => setSettings({ ...settings, primary_color: e.target.value })} className="flex-grow px-4 border rounded-xl font-mono text-sm text-black" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-black uppercase text-gray-400 mb-2">EUR Курс (1€ = ? MKD)</label>
                    <input type="number" step="0.1" value={settings.eur_rate} onChange={(e) => setSettings({ ...settings, eur_rate: e.target.value })} className="w-full px-4 py-3 border rounded-xl font-black text-xl text-black" />
                  </div>
                </div>
              </div>
              <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100 space-y-6">
                <h3 className="text-sm font-black uppercase text-gray-900 border-b pb-4">Лого</h3>
                <div>
                  <label className="block text-[10px] font-black uppercase text-gray-400 mb-2">URL на логото</label>
                  <input type="text" value={settings.logo_header} onChange={(e) => setSettings({ ...settings, logo_header: e.target.value })} placeholder="https://..." className="w-full px-4 py-3 border rounded-xl text-black font-bold" />
                  {settings.logo_header && <div className="mt-4 p-4 bg-gray-50 rounded-2xl border border-dashed flex items-center justify-center h-24"><img src={settings.logo_header} alt="Preview" className="h-full object-contain" /></div>}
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
                  <label className="block text-[10px] font-black uppercase text-gray-400 mb-2">Име на продавница</label>
                  <input type="text" value={settings.store_name} onChange={(e) => setSettings({ ...settings, store_name: e.target.value })} className="w-full px-4 py-3 border rounded-xl text-black font-bold" />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase text-gray-400 mb-2">Е-пошта за контакт</label>
                  <input type="email" value={settings.store_email} onChange={(e) => setSettings({ ...settings, store_email: e.target.value })} className="w-full px-4 py-3 border rounded-xl text-black font-bold" />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase text-gray-400 mb-2">Телефон</label>
                  <input type="text" value={settings.store_phone} onChange={(e) => setSettings({ ...settings, store_phone: e.target.value })} className="w-full px-4 py-3 border rounded-xl text-black font-bold" />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase text-gray-400 mb-2">WhatsApp Број</label>
                  <input type="text" value={settings.whatsapp_number} onChange={(e) => setSettings({ ...settings, whatsapp_number: e.target.value })} className="w-full px-4 py-3 border rounded-xl text-black font-bold" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[10px] font-black uppercase text-gray-400 mb-2">Адреса</label>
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
                  <label className="block text-[10px] font-black uppercase text-gray-400 mb-2">SMTP Host</label>
                  <input type="text" value={settings.smtp_host} onChange={(e) => setSettings({ ...settings, smtp_host: e.target.value })} placeholder="smtp.gmail.com" className="w-full px-4 py-3 border rounded-xl text-black font-bold" />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase text-gray-400 mb-2">Порт</label>
                  <input type="text" value={settings.smtp_port} onChange={(e) => setSettings({ ...settings, smtp_port: e.target.value })} placeholder="587" className="w-full px-4 py-3 border rounded-xl text-black font-bold" />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-[10px] font-black uppercase text-gray-400 mb-2">Корисничко име</label>
                  <input type="text" value={settings.smtp_user} onChange={(e) => setSettings({ ...settings, smtp_user: e.target.value })} className="w-full px-4 py-3 border rounded-xl text-black font-bold" />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-[10px] font-black uppercase text-gray-400 mb-2">Лозинка</label>
                  <input type="password" value={settings.smtp_pass} onChange={(e) => setSettings({ ...settings, smtp_pass: e.target.value })} className="w-full px-4 py-3 border rounded-xl text-black font-bold" />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-[10px] font-black uppercase text-gray-400 mb-2">Од (Email)</label>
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

