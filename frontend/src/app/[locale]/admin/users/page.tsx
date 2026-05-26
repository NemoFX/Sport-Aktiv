'use client';

import { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import api from '@/lib/api';
import { User, Mail, Calendar, ShoppingBag, Shield, Trash2 } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState('all');

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await api.get('/users');
      setUsers(res.data);
    } catch (error) {
      console.error('Error fetching users:', error);
      toast.error('Грешка при влечење на корисници');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleRoleChange = async (userId: string, newRole: string) => {
    try {
      await api.put(`/users/${userId}/role`, { role: newRole });
      toast.success('Улогата е променета');
      fetchUsers();
    } catch (error) {
      toast.error('Грешка при промена на улога');
    }
  };

  const handleLoyaltyChange = async (userId: string, points: string) => {
    try {
      await api.put(`/users/${userId}/loyalty`, { loyaltyPoints: points });
      toast.success('Поените се ажурирани');
      fetchUsers();
    } catch (error) {
      toast.error('Грешка при ажурирање поени');
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!window.confirm('Дали сте сигурни дека сакате да го избришете овој корисник?')) return;
    try {
      await api.delete(`/users/${userId}`);
      toast.success('Корисникот е избришан');
      fetchUsers();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Грешка при бришење на корисник');
    }
  };

  if (loading) return <AdminLayout><div className="p-8 text-center font-bold text-black">Начитување корисници...</div></AdminLayout>;

  const filteredUsers = users.filter((u: any) => {
    const matchesSearch = (u.name || '').toLowerCase().includes(search.toLowerCase()) || 
                         u.email.toLowerCase().includes(search.toLowerCase());
    const matchesRole = filterRole === 'all' || u.role === filterRole;
    return matchesSearch && matchesRole;
  });

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black uppercase italic tracking-tighter text-gray-900 !text-black">Корисници</h1>
            <p className="text-gray-700 font-medium">Управувајте со вашите клиенти и администратори.</p>
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <input 
                type="text" 
                placeholder="Пребарај (име, е-пошта)..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-4 pr-10 py-2.5 border rounded-xl outline-none focus:ring-2 focus:ring-red-600 transition text-xs font-bold w-64 shadow-sm"
              />
            </div>
            <select 
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value)}
              className="px-4 py-2.5 border rounded-xl text-xs font-black uppercase outline-none focus:ring-2 focus:ring-red-600 transition bg-white shadow-sm"
            >
              <option value="all">Сите улоги</option>
              <option value="customer">Клиенти</option>
              <option value="admin">Администратори</option>
            </select>
          </div>
        </div>

        <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[1000px]">
              <thead>
                <tr className="bg-gray-900 text-white">
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-[0.2em]">Корисник</th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-[0.2em]">Е-пошта</th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-[0.2em]">Верификуван</th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-[0.2em]">Улога</th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-[0.2em]">Лојалност</th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-[0.2em]">Нарачки</th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-[0.2em]">Регистриран</th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-[0.2em] bg-red-600 text-center">Акции</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white">
                {filteredUsers.map((user: any) => (
                  <tr key={user.id} className="hover:bg-gray-50 transition-colors group">
                    <td className="px-6 py-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center text-red-600 group-hover:bg-red-600 group-hover:text-white transition-all duration-300 shadow-inner">
                          <User size={18} />
                        </div>
                        <span className="font-black text-gray-900 uppercase italic text-sm">{user.name || 'N/A'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-6">
                      <div className="flex items-center gap-2 text-gray-700 font-bold text-xs">
                        <Mail size={14} className="text-gray-500" />
                        {user.email}
                      </div>
                    </td>
                    <td className="px-6 py-6 text-center">
                      <span className={`px-2 py-1 rounded-lg text-[9px] font-black uppercase ${
                        user.isVerified ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                      }`}>
                        {user.isVerified ? 'Да' : 'Не'}
                      </span>
                    </td>
                    <td className="px-6 py-6">
                      <span className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase italic tracking-widest ${
                        user.role === 'admin' 
                        ? 'bg-red-600 text-white shadow-lg shadow-red-200' 
                        : 'bg-gray-100 text-gray-700'
                      }`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-6 py-6">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2">
                          <Shield size={14} className="text-red-600" />
                          <span className="font-black text-gray-900 text-xs">{user.loyaltyPoints || 0}</span>
                        </div>
                        <input 
                          type="number" 
                          placeholder="Points"
                          className="w-20 px-2 py-1 text-[10px] border rounded bg-gray-50 focus:bg-white outline-none text-gray-900 font-bold"
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              handleLoyaltyChange(user.id, (e.target as HTMLInputElement).value);
                            }
                          }}
                        />
                      </div>
                    </td>
                    <td className="px-6 py-6">
                      <div className="flex items-center gap-2 font-black text-gray-900">
                        <ShoppingBag size={14} className="text-gray-500" />
                        {user._count?.orders || 0}
                      </div>
                    </td>
                    <td className="px-6 py-6">
                      <div className="flex items-center gap-2 text-gray-700 font-bold text-xs">
                        <Calendar size={14} className="text-gray-500" />
                        {new Date(user.createdAt).toLocaleDateString('mk-MK')}
                      </div>
                    </td>
                    <td className="px-6 py-6 bg-gray-50/50">
                      <div className="flex items-center gap-3">
                        <select 
                          value={user.role}
                          onChange={(e) => handleRoleChange(user.id, e.target.value)}
                          className="bg-white border border-gray-200 text-[10px] font-black uppercase rounded-lg px-3 py-2 focus:ring-2 focus:ring-red-600 outline-none cursor-pointer transition text-gray-900 shadow-sm"
                        >
                          <option value="customer">Customer</option>
                          <option value="admin">Admin</option>
                        </select>
                        <button 
                          onClick={() => handleDeleteUser(user.id)}
                          className="p-2.5 text-gray-400 hover:text-white hover:bg-red-600 rounded-xl transition-all duration-300 shadow-sm bg-white border border-gray-100"
                          title="Избриши корисник"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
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
