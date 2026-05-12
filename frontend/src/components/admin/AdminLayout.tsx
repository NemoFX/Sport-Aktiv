'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLocale } from 'next-intl';
import { LayoutDashboard, Package, ListTree, ShoppingBag, Settings, LogOut, ExternalLink, Users } from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const locale = useLocale();
  const logout = useAuthStore((state) => state.logout);

  const menuItems = [
    { name: 'Dashboard', nameMk: 'Контролна табла', href: `/${locale}/admin`, icon: LayoutDashboard },
    { name: 'Products', nameMk: 'Производи', href: `/${locale}/admin/products`, icon: Package },
    { name: 'Categories', nameMk: 'Категории', href: `/${locale}/admin/categories`, icon: ListTree },
    { name: 'Orders', nameMk: 'Нарачки', href: `/${locale}/admin/orders`, icon: ShoppingBag },
    { name: 'Users', nameMk: 'Клиенти', href: `/${locale}/admin/users`, icon: Users },
    { name: 'Settings', nameMk: 'Подесувања', href: `/${locale}/admin/settings`, icon: Settings },
  ];

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-gray-900 text-white flex flex-col fixed inset-y-0 shadow-2xl">
        <div className="p-6 border-b border-gray-800">
          <h2 className="text-xl font-black uppercase italic tracking-tighter">Sport<span className="text-red-600">Aktiv</span> Admin</h2>
        </div>
        
        <nav className="flex-grow px-4 space-y-1 py-6">
          {menuItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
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

        <div className="p-4 border-t border-gray-800 space-y-2 bg-gray-950/50">
          <Link 
            href={`/${locale}`}
            className="flex items-center space-x-3 px-4 py-3 text-gray-300 hover:text-white transition group"
          >
            <ExternalLink size={18} className="group-hover:text-blue-500" />
            <span className="font-bold uppercase text-[10px] tracking-widest">Види продавница</span>
          </Link>
          <button 
            onClick={logout}
            className="w-full flex items-center space-x-3 px-4 py-3 text-red-400 hover:bg-red-900/20 hover:text-red-300 transition rounded-xl group"
          >
            <LogOut size={18} />
            <span className="font-bold uppercase text-[10px] tracking-widest text-left">Одјави се</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-grow ml-64 p-8">
        {children}
      </main>
    </div>
  );
}
