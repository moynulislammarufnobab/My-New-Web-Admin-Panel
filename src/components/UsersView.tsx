import React, { useState, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { UserProfile, Order } from '../types';
import { 
  Users, 
  Search, 
  ShieldCheck, 
  UserCheck, 
  ShoppingBag, 
  DollarSign, 
  Mail, 
  Phone, 
  MapPin, 
  ShieldAlert,
  ArrowUpRight
} from 'lucide-react';

interface UsersViewProps {
  onViewCustomerOrders?: (user: UserProfile) => void;
}

export const UsersView: React.FC<UsersViewProps> = ({ onViewCustomerOrders }) => {
  const { t, addNotification } = useAuth();
  const { usersList, orders, updateUserRole } = useStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [selectedUserForHistory, setSelectedUserForHistory] = useState<UserProfile | null>(null);

  // Filtered Users
  const filteredUsers = useMemo(() => {
    return usersList.filter((u) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch = !q || (
        (u.displayName && u.displayName.toLowerCase().includes(q)) ||
        (u.email && u.email.toLowerCase().includes(q)) ||
        (u.phoneNumber && u.phoneNumber.includes(q))
      );

      const matchesRole = roleFilter === 'all' || u.role === roleFilter;
      return matchesSearch && matchesRole;
    });
  }, [usersList, searchQuery, roleFilter]);

  // Calculate real-time stats per user based on orders collection
  const getUserOrderStats = (user: UserProfile) => {
    const userOrders = orders.filter((o) => 
      (user.email && o.customerEmail && o.customerEmail.toLowerCase() === user.email.toLowerCase()) ||
      (user.phoneNumber && o.customerPhone === user.phoneNumber) ||
      (user.displayName && o.customerName && o.customerName.toLowerCase() === user.displayName.toLowerCase())
    );

    const totalOrders = userOrders.length || user.totalOrders || 0;
    const totalSpent = userOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0) || user.totalSpent || 0;

    return { userOrders, totalOrders, totalSpent };
  };

  const handleRoleToggle = async (user: UserProfile) => {
    const nextRole = user.role === 'admin' ? 'customer' : 'admin';
    await updateUserRole(user.uid, nextRole);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <span>{t.users.title}</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-mono border border-amber-500/30">
              {filteredUsers.length} Customers
            </span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Store accounts, customer lifetime spend, role elevation, and order histories.
          </p>
        </div>
      </div>

      {/* Control Bar: Search & Role Filter */}
      <div className="p-4 rounded-2xl bg-[#09162A] border border-slate-800 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.users.searchPlaceholder}
            className="w-full pl-10 pr-4 py-2.5 bg-[#06101E] border border-slate-700/80 rounded-xl text-xs sm:text-sm text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
          />
        </div>

        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="px-3 py-2.5 bg-[#06101E] border border-slate-700/80 rounded-xl text-xs font-semibold text-slate-300 focus:outline-none focus:border-amber-500"
        >
          <option value="all">All Roles</option>
          <option value="admin">Admins Only</option>
          <option value="customer">Customers Only</option>
        </select>
      </div>

      {/* Users Table */}
      <div className="rounded-2xl bg-[#09162A] border border-slate-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300 min-w-[750px]">
            <thead className="bg-[#06101E] text-slate-400 font-bold border-b border-slate-800 text-[11px] uppercase tracking-wider">
              <tr>
                <th className="p-3.5">{t.users.customerName}</th>
                <th className="p-3.5">{t.users.contact}</th>
                <th className="p-3.5">{t.users.role}</th>
                <th className="p-3.5">{t.users.ordersPlaced}</th>
                <th className="p-3.5">{t.users.totalSpent}</th>
                <th className="p-3.5 text-right">Admin Role Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filteredUsers.map((user) => {
                const { userOrders, totalOrders, totalSpent } = getUserOrderStats(user);
                const isAdmin = user.role === 'admin';

                return (
                  <tr key={user.uid} className="hover:bg-slate-800/40 transition-colors">
                    {/* Name & Avatar */}
                    <td className="p-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center text-slate-950 font-black text-xs">
                          {user.displayName ? user.displayName.charAt(0).toUpperCase() : 'U'}
                        </div>
                        <div>
                          <div className="font-bold text-white text-xs sm:text-sm">
                            {user.displayName || 'Anonymous Shopper'}
                          </div>
                          <div className="text-[10px] text-slate-400">
                            {user.city || 'Sherpur, Bangladesh'}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Email & Phone */}
                    <td className="p-3.5">
                      <div className="text-slate-200">{user.email}</div>
                      {user.phoneNumber && (
                        <div className="text-[11px] text-slate-400 font-mono flex items-center gap-1 mt-0.5">
                          <Phone className="w-3 h-3 text-amber-400" />
                          <span>{user.phoneNumber}</span>
                        </div>
                      )}
                    </td>

                    {/* Role Badge */}
                    <td className="p-3.5">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        isAdmin
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm'
                          : 'bg-slate-800 text-slate-300'
                      }`}>
                        {isAdmin ? <ShieldCheck className="w-3 h-3 text-amber-400" /> : <UserCheck className="w-3 h-3 text-slate-400" />}
                        {isAdmin ? 'ADMINISTRATOR' : 'CUSTOMER'}
                      </span>
                    </td>

                    {/* Orders Count */}
                    <td className="p-3.5">
                      <button
                        onClick={() => setSelectedUserForHistory(user)}
                        className="px-2.5 py-1 rounded-lg bg-[#06101E] border border-slate-700/80 hover:border-amber-500/50 text-slate-200 font-bold font-mono text-xs flex items-center gap-1.5 transition-colors"
                        title="Click to view full purchase history"
                      >
                        <ShoppingBag className="w-3.5 h-3.5 text-amber-400" />
                        <span>{totalOrders} Orders</span>
                        <ArrowUpRight className="w-3 h-3 text-slate-400" />
                      </button>
                    </td>

                    {/* Total Spent */}
                    <td className="p-3.5">
                      <span className="font-extrabold text-amber-400 text-sm">
                        ৳{totalSpent.toLocaleString()}
                      </span>
                    </td>

                    {/* Promote / Revoke Role Action */}
                    <td className="p-3.5 text-right">
                      <button
                        onClick={() => handleRoleToggle(user)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                          isAdmin
                            ? 'bg-rose-950/80 hover:bg-rose-900 text-rose-300 border border-rose-500/30'
                            : 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-sm'
                        }`}
                      >
                        {isAdmin ? t.users.removeAdmin : t.users.makeAdmin}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer Purchase History Modal */}
      {selectedUserForHistory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="bg-[#071326] border border-slate-700 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-gradient-to-r from-[#0A2342] to-[#071326]">
              <div>
                <h3 className="text-base font-bold text-white">
                  Purchase History: {selectedUserForHistory.displayName}
                </h3>
                <p className="text-xs text-slate-400 font-mono">{selectedUserForHistory.email}</p>
              </div>
              <button onClick={() => setSelectedUserForHistory(null)} className="p-1.5 text-slate-400 hover:text-white">
                ✕
              </button>
            </div>

            <div className="p-5 max-h-[60vh] overflow-y-auto space-y-3">
              {getUserOrderStats(selectedUserForHistory).userOrders.length === 0 ? (
                <div className="p-6 text-center text-slate-400 text-xs">
                  No orders found for this user in current records.
                </div>
              ) : (
                getUserOrderStats(selectedUserForHistory).userOrders.map((ord) => (
                  <div key={ord.id} className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
                    <div>
                      <div className="font-mono font-bold text-xs text-white">#{ord.orderNumber || ord.id.slice(0, 8)}</div>
                      <div className="text-[11px] text-slate-400">{ord.deliveryAddress}</div>
                      <div className="text-[10px] text-amber-400">{ord.paymentMethod.toUpperCase()} • {ord.paymentStatus}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-extrabold text-amber-400 text-sm">৳{ord.totalAmount.toLocaleString()}</div>
                      <span className="text-[10px] uppercase px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 font-bold">
                        {ord.orderStatus}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
