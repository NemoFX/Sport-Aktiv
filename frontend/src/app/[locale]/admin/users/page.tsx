'use client';

import { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import api from '@/lib/api';
import { User, Mail, Calendar, ShoppingBag, Shield } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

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

  if (loading) return <AdminLayout><div className="p-8 text-center font-bold">Начитување корисници...</div></AdminLayout>;

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-black uppercase italic tracking-tighter text-gray-900">Корисници</h1>
          <p className="text-gray-500 font-medium">Управувајте со вашите клиенти и администратори.</p>
        </div>

        <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-900 text-white">
                  <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em]">Корисник</th>
                  <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em]">Е-пошта</th>
                  <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em]">Улога</th>
                  <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em]">Нарачки</th>
                  <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em]">Регистриран</th>
                  <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em]">Акции</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {users.map((user: any) => (
                  <tr key={user.id} className="hover:bg-gray-50 transition-colors group">
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center text-red-600 group-hover:bg-red-600 group-hover:text-white transition-all duration-300 shadow-inner">
                          <User size={18} />
                        </div>
                        <span className="font-black text-gray-900 uppercase italic text-sm">{user.name || 'N/A'}</span>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-2 text-gray-600 font-bold text-xs">
                        <Mail size={14} className="text-gray-400" />
                        {user.email}
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <span className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase italic tracking-widest ${
                        user.role === 'admin' 
                        ? 'bg-red-600 text-white shadow-lg shadow-red-200' 
                        : 'bg-gray-100 text-gray-600'
                      }`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-2 font-black text-gray-900">
                        <ShoppingBag size={14} className="text-gray-400" />
                        {user._count?.orders || 0}
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-2 text-gray-500 font-bold text-xs">
                        <Calendar size={14} />
                        {new Date(user.createdAt).toLocaleDateString('mk-MK')}
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <select 
                        value={user.role}
                        onChange={(e) => handleRoleChange(user.id, e.target.value)}
                        className="bg-gray-50 border border-gray-200 text-[10px] font-black uppercase rounded-lg px-3 py-1.5 focus:ring-2 focus:ring-red-600 outline-none cursor-pointer transition"
                      >
                        <option value="customer">Customer</option>
                        <option value="admin">Admin</option>
                      </select>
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
