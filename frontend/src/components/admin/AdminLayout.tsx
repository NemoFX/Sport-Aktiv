'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLocale } from 'next-intl';
import { LayoutDashboard, Package, ListTree, ShoppingBag, Settings, LogOut, ExternalLink, Users, Menu, X } from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { Bell, AlertCircle } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '@/lib/api';
import { useState, useEffect } from 'react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const locale = useLocale();
  const logout = useAuthStore((state) => state.logout);
  const [lastOrderId, setLastOrderId] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const checkNewOrders = async () => {
      try {
        const res = await api.get('/orders/all');
        const latestOrder = res.data[0];
        if (latestOrder && lastOrderId && latestOrder.id !== lastOrderId) {
          toast.success(`Нова нарачка од ${latestOrder.user?.name || 'Gost'}!`, {
            duration: 10000,
            icon: <Bell className="text-red-600" />,
            style: {
              borderRadius: '1.5rem',
              background: '#111827',
              color: '#fff',
              padding: '1.5rem',
              fontWeight: 'bold',
              textTransform: 'uppercase',
              fontSize: '0.75rem',
              letterSpacing: '0.1em'
            }
          });
          // Play notification sound
          const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
          audio.play().catch(() => {});
        }
        if (latestOrder) setLastOrderId(latestOrder.id);
      } catch (error) {
        console.error('Error checking new orders:', error);
      }
    };

    const interval = setInterval(checkNewOrders, 30000); // Check every 30 seconds
    checkNewOrders(); // Initial check

    return () => clearInterval(interval);
  }, [lastOrderId]);

  const menuItems = [
    { name: 'Dashboard', nameMk: 'Контролна табла', href: `/${locale}/admin`, icon: LayoutDashboard },
    { name: 'Products', nameMk: 'Производи', href: `/${locale}/admin/products`, icon: Package },
    { name: 'Categories', nameMk: 'Категории', href: `/${locale}/admin/categories`, icon: ListTree },
    { name: 'Import', nameMk: 'Масовен увоз', href: `/${locale}/admin/import`, icon: Upload },
    { name: 'Orders', nameMk: 'Нарачки', href: `/${locale}/admin/orders`, icon: ShoppingBag },
    { name: 'Users', nameMk: 'Клиенти', href: `/${locale}/admin/users`, icon: Users },
    { name: 'Settings', nameMk: 'Подесувања', href: `/${locale}/admin/settings`, icon: Settings },
  ];

  if (!mounted) return null;

  return (
    <div className="flex min-h-screen bg-gray-100 overflow-x-hidden">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[150] lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 w-64 bg-gray-900 text-white flex flex-col z-[200] transition-transform duration-300 ease-in-out lg:translate-x-0
        ${isSidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="p-6 border-b border-gray-800 flex items-center justify-between shrink-0">
          <h2 className="text-xl font-black uppercase italic tracking-tighter">Sport<span className="text-red-600">Aktiv</span> Admin</h2>
          <button 
            className="lg:hidden p-2 hover:bg-gray-800 rounded-lg transition"
            onClick={() => setIsSidebarOpen(false)}
          >
            <X size={20} />
          </button>
        </div>
        
        <nav className="flex-grow px-4 space-y-1 py-6 overflow-y-auto custom-scrollbar">
          {menuItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsSidebarOpen(false)}
                className={`flex items-center space-x-3 px-4 py-3.5 rounded-xl transition-all duration-200 group ${
                  isActive ? 'bg-red-600 text-white shadow-lg shadow-red-900/20' : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                }`}
              >
                <item.icon size={20} className={isActive ? 'text-white' : 'group-hover:text-red-500'} />
                <span className="font-bold uppercase text-xs tracking-wider">{locale === 'mk' ? item.nameMk : item.name}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-gray-800 space-y-2 bg-gray-950 shrink-0 relative z-[210]">
          <Link 
            href={`/${locale}`}
            className="flex items-center space-x-3 px-4 py-3 text-gray-300 hover:text-white transition group"
          >
            <ExternalLink size={18} className="group-hover:text-blue-500" />
            <span className="font-bold uppercase text-[10px] tracking-widest">Види продавница</span>
          </Link>
          <button 
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              logout();
            }}
            className="w-full flex items-center space-x-3 px-4 py-3 text-red-400 hover:bg-red-900/40 hover:text-red-300 transition rounded-xl group relative z-[220] cursor-pointer"
          >
            <LogOut size={18} className="group-hover:rotate-12 transition-transform" />
            <span className="font-bold uppercase text-[10px] tracking-widest">Одјави се</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 lg:ml-64">
        {/* Mobile Header */}
        <header className="lg:hidden h-16 bg-white border-b flex items-center justify-between px-4 sticky top-0 z-[100] shadow-sm">
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="p-2 text-gray-900 hover:bg-gray-100 rounded-lg transition"
          >
            <Menu size={24} />
          </button>
          <span className="text-xl font-black italic tracking-tighter">Sport<span className="text-red-600">Aktiv</span></span>
          <div className="w-10" /> {/* Spacer */}
        </header>

        <main className="p-4 md:p-8 lg:p-12 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
