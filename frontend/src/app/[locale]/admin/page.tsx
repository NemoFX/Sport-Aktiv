'use client';

import { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import api from '@/lib/api';
import { Package, ShoppingBag, Users, ListTree, TrendingUp, Clock } from 'lucide-react';
import { useCurrencyStore } from '@/store/useCurrencyStore';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    productsCount: 0,
    ordersCount: 0,
    usersCount: 0,
    categoriesCount: 0,
    totalRevenue: 0,
    recentOrders: []
  });
  const [loading, setLoading] = useState(true);
  const { convert } = useCurrencyStore();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [productsRes, ordersRes, categoriesRes, usersRes] = await Promise.all([
          api.get('/products?limit=1'), // Just to get the total count from pagination
          api.get('/orders/all'),
          api.get('/categories'),
          api.get('/users')
        ]);

        const revenue = ordersRes.data.reduce((acc: number, order: any) => acc + order.totalMk, 0);

        setStats({
          productsCount: productsRes.data.pagination?.total || 0,
          ordersCount: ordersRes.data.length,
          usersCount: usersRes.data.length,
          categoriesCount: categoriesRes.data.length,
          totalRevenue: revenue,
          recentOrders: ordersRes.data.slice(0, 5)
        });
      } catch (error) {
        console.error('Error fetching admin stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) return <AdminLayout><div className="flex items-center justify-center h-full">Начитување...</div></AdminLayout>;

  const statCards = [
    { name: 'Вкупно производи', value: stats.productsCount, icon: Package, color: 'bg-blue-500' },
    { name: 'Вкупно нарачки', value: stats.ordersCount, icon: ShoppingBag, color: 'bg-green-500' },
    { name: 'Категории', value: stats.categoriesCount, icon: ListTree, color: 'bg-purple-500' },
    { name: 'Клиенти', value: stats.usersCount, icon: Users, color: 'bg-indigo-500' },
    { name: 'Вкупен промет', value: convert(stats.totalRevenue), icon: TrendingUp, color: 'bg-red-500' },
  ];

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-black uppercase italic">Контролна табла</h1>
          <p className="text-gray-500">Преглед на вашиот бизнис во реално време.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {statCards.map((stat) => (
            <div key={stat.name} className="bg-white p-6 rounded-2xl shadow-sm border flex items-center space-x-4">
              <div className={`${stat.color} p-4 rounded-xl text-white shadow-lg`}>
                <stat.icon size={24} />
              </div>
              <div>
                <p className="text-sm font-bold text-gray-700 uppercase tracking-wider">{stat.name}</p>
                <p className="text-2xl font-black text-gray-900">{stat.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Recent Orders */}
        <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
          <div className="p-6 border-b flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Clock className="text-gray-600" size={20} />
              <h2 className="text-xl font-bold uppercase tracking-tight text-gray-900">Последни нарачки</h2>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50 text-gray-700 text-xs font-bold uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4">ID на нарачка</th>
                  <th className="px-6 py-4">Клиент</th>
                  <th className="px-6 py-4">Статус</th>
                  <th className="px-6 py-4">Вкупно</th>
                  <th className="px-6 py-4">Датум</th>
                </tr>
              </thead>
              <tbody className="divide-y text-sm">
                {stats.recentOrders.map((order: any) => (
                  <tr key={order.id} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4 font-mono text-gray-600">{order.id.substring(0, 8)}...</td>
                    <td className="px-6 py-4 font-bold text-gray-900">{order.user?.name || 'Гостин'}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${
                        order.status === 'completed' ? 'bg-green-100 text-green-700' : 
                        order.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-blue-100 text-blue-700'
                      }`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-black text-gray-900">{convert(order.totalMk)}</td>
                    <td className="px-6 py-4 text-gray-700">{new Date(order.createdAt).toLocaleDateString('mk-MK')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
