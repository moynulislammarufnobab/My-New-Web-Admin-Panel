import React, { useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { ActiveTab, Order } from '../types';
import { 
  DollarSign, 
  ShoppingBag, 
  Clock, 
  Package, 
  Users, 
  AlertTriangle, 
  TrendingUp, 
  CheckCircle, 
  XCircle, 
  ArrowUpRight, 
  MapPin, 
  CreditCard,
  Eye,
  Sparkles,
  RefreshCw
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid 
} from 'recharts';

interface DashboardViewProps {
  setActiveTab: (tab: ActiveTab) => void;
  onViewOrder: (order: Order) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ setActiveTab, onViewOrder }) => {
  const { t } = useAuth();
  const { orders, products, usersList, updatePaymentStatus } = useStore();

  // Metrics Calculations
  const totalRevenue = useMemo(() => {
    return orders
      .filter((o) => o.orderStatus !== 'cancelled')
      .reduce((sum, o) => sum + (o.totalAmount || 0), 0);
  }, [orders]);

  const totalOrdersCount = orders.length;
  const pendingPayments = useMemo(() => orders.filter((o) => o.paymentStatus === 'pending_verification'), [orders]);
  const activeProductsCount = products.filter((p) => p.inStock).length;
  const totalUsersCount = usersList.length || 4;
  const lowStockProducts = useMemo(() => products.filter((p) => p.stockCount <= 5), [products]);

  // Sadar vs Outside
  const sadarOrdersCount = orders.filter((o) => o.deliveryZone === 'sherpur_sadar').length;
  const outsideOrdersCount = orders.filter((o) => o.deliveryZone === 'outside_sherpur').length;

  // Chart Data Generation (Last 7 Days)
  const chartData = useMemo(() => {
    const daysMap: { [key: string]: { date: string; revenue: number; orders: number } } = {};
    const now = new Date();

    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const dateStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      daysMap[dateStr] = { date: dateStr, revenue: 0, orders: 0 };
    }

    orders.forEach((o) => {
      if (o.orderStatus === 'cancelled') return;
      const orderDate = new Date(o.createdAt);
      const dateStr = orderDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      if (daysMap[dateStr]) {
        daysMap[dateStr].revenue += o.totalAmount || 0;
        daysMap[dateStr].orders += 1;
      }
    });

    return Object.values(daysMap);
  }, [orders]);

  return (
    <div className="space-y-6">
      {/* Top Banner Notice */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-[#0A2342] via-[#0E2E56] to-[#0A2342] border border-amber-500/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold border border-amber-500/40 uppercase">
              Sherpur Central Hub
            </span>
            <span className="text-slate-300 text-xs font-medium">Real-Time Sync Active</span>
          </div>
          <h2 className="text-lg md:text-xl font-black text-white tracking-tight">
            Trendify Sherpur Store Management
          </h2>
          <p className="text-xs text-slate-300">
            Monitoring live store orders, customer IP footprints, and automated payment verifications.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('orders')}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-all shadow-lg shadow-amber-500/20"
          >
            <span>{t.nav.orders}</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* KPI Metrics Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3.5 md:gap-4">
        {/* Metric 1: Total Sales */}
        <div className="p-4 rounded-2xl bg-[#09162A] border border-slate-800 hover:border-amber-500/40 transition-all shadow-sm group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400">{t.metrics.totalSales}</span>
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 group-hover:scale-110 transition-transform">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2.5">
            <div className="text-xl md:text-2xl font-extrabold text-white tracking-tight">
              ৳{totalRevenue.toLocaleString()}
            </div>
            <span className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1 mt-1">
              <TrendingUp className="w-3 h-3" /> Live store gross
            </span>
          </div>
        </div>

        {/* Metric 2: Total Orders */}
        <div className="p-4 rounded-2xl bg-[#09162A] border border-slate-800 hover:border-amber-500/40 transition-all shadow-sm group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400">{t.metrics.totalOrders}</span>
            <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400 group-hover:scale-110 transition-transform">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2.5">
            <div className="text-xl md:text-2xl font-extrabold text-white tracking-tight">
              {totalOrdersCount}
            </div>
            <span className="text-[11px] text-slate-400 mt-1 block">
              Sadar: <strong className="text-slate-200">{sadarOrdersCount}</strong> | Out: <strong className="text-slate-200">{outsideOrdersCount}</strong>
            </span>
          </div>
        </div>

        {/* Metric 3: Pending Payments */}
        <div className="p-4 rounded-2xl bg-[#09162A] border border-slate-800 hover:border-amber-500/40 transition-all shadow-sm group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400">{t.metrics.pendingPayments}</span>
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 group-hover:scale-110 transition-transform">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2.5">
            <div className="text-xl md:text-2xl font-extrabold text-amber-400 tracking-tight">
              {pendingPayments.length}
            </div>
            <span className="text-[11px] text-amber-300/80 mt-1 block">
              bKash / Nagad TrxID
            </span>
          </div>
        </div>

        {/* Metric 4: Active Products */}
        <div className="p-4 rounded-2xl bg-[#09162A] border border-slate-800 hover:border-amber-500/40 transition-all shadow-sm group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400">{t.metrics.activeProducts}</span>
            <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400 group-hover:scale-110 transition-transform">
              <Package className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2.5">
            <div className="text-xl md:text-2xl font-extrabold text-white tracking-tight">
              {products.length}
            </div>
            <span className="text-[11px] text-purple-300/80 mt-1 block">
              {activeProductsCount} In-Stock
            </span>
          </div>
        </div>

        {/* Metric 5: Registered Customers */}
        <div className="p-4 rounded-2xl bg-[#09162A] border border-slate-800 hover:border-amber-500/40 transition-all shadow-sm group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400">{t.metrics.registeredUsers}</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 group-hover:scale-110 transition-transform">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2.5">
            <div className="text-xl md:text-2xl font-extrabold text-white tracking-tight">
              {totalUsersCount}
            </div>
            <span className="text-[11px] text-emerald-300/80 mt-1 block">
              Verified Shoppers
            </span>
          </div>
        </div>

        {/* Metric 6: Low Stock Alert */}
        <div className="p-4 rounded-2xl bg-[#09162A] border border-slate-800 hover:border-rose-500/40 transition-all shadow-sm group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400">{t.metrics.lowStockAlerts}</span>
            <div className="p-2 rounded-xl bg-rose-500/10 text-rose-400 group-hover:scale-110 transition-transform">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2.5">
            <div className="text-xl md:text-2xl font-extrabold text-rose-400 tracking-tight">
              {lowStockProducts.length}
            </div>
            <span className="text-[11px] text-rose-300/80 mt-1 block">
              ≤ 5 units left
            </span>
          </div>
        </div>
      </div>

      {/* Chart & Quick Payment Approval Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Revenue Trend Chart */}
        <div className="lg:col-span-2 p-5 rounded-2xl bg-[#09162A] border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm md:text-base font-bold text-white flex items-center gap-2">
                <span>Revenue & Order Velocity</span>
                <span className="text-xs px-2 py-0.5 rounded bg-amber-500/10 text-amber-300 font-normal">7-Day Trend</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">Calculated in Bangladesh Taka (BDT ৳)</p>
            </div>
          </div>

          <div className="w-full h-64 md:h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D4AF37" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#D4AF37" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                <XAxis dataKey="date" stroke="#64748B" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748B" fontSize={11} tickLine={false} tickFormatter={(val) => `৳${val}`} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#071326',
                    borderColor: '#D4AF37',
                    borderRadius: '12px',
                    color: '#FFF',
                    fontSize: '12px'
                  }}
                  formatter={(value: any) => [`৳${Number(value).toLocaleString()}`, 'Revenue']}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#D4AF37"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorRevenue)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right: Instant Payment Verification Stream */}
        <div className="p-5 rounded-2xl bg-[#09162A] border border-slate-800 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm md:text-base font-bold text-white flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-amber-400" />
                <span>Pending Approvals</span>
              </h3>
              <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-bold">
                {pendingPayments.length} Pending
              </span>
            </div>
            <p className="text-xs text-slate-400 mb-4">
              bKash & Nagad sender numbers requiring manual TrxID confirmation.
            </p>

            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
              {pendingPayments.length === 0 ? (
                <div className="p-6 rounded-xl bg-slate-900/60 border border-slate-800 text-center text-slate-400 text-xs">
                  <CheckCircle className="w-6 h-6 text-emerald-400 mx-auto mb-2" />
                  All payments are currently verified and clear!
                </div>
              ) : (
                pendingPayments.slice(0, 4).map((order) => (
                  <div
                    key={order.id}
                    className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-amber-500/30 transition-all space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded uppercase ${
                          order.paymentMethod === 'bkash' ? 'bg-pink-600/20 text-pink-400 border border-pink-500/30' : 'bg-orange-600/20 text-orange-400 border border-orange-500/30'
                        }`}>
                          {order.paymentMethod}
                        </span>
                        <span className="text-xs font-bold text-white">#{order.orderNumber || order.id.slice(0, 6)}</span>
                      </div>
                      <span className="text-xs font-bold text-amber-400">৳{order.totalAmount.toLocaleString()}</span>
                    </div>

                    <div className="text-[11px] text-slate-300 flex flex-col gap-0.5">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Sender Phone:</span>
                        <strong className="text-slate-200 font-mono">{order.paymentSenderPhone || order.customerPhone}</strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">TrxID:</span>
                        <strong className="text-amber-300 font-mono tracking-wider">{order.transactionId || 'N/A'}</strong>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-1 border-t border-slate-800/80">
                      <button
                        onClick={() => updatePaymentStatus(order.id, 'approved')}
                        className="flex-1 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] flex items-center justify-center gap-1 transition-colors"
                      >
                        <CheckCircle className="w-3 h-3" /> Approve
                      </button>
                      <button
                        onClick={() => updatePaymentStatus(order.id, 'rejected')}
                        className="py-1.5 px-2.5 rounded-lg bg-rose-950 hover:bg-rose-900 text-rose-300 font-semibold text-[11px] flex items-center justify-center transition-colors"
                      >
                        <XCircle className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {pendingPayments.length > 4 && (
            <button
              onClick={() => setActiveTab('orders')}
              className="mt-3 w-full py-2 text-xs font-semibold text-amber-400 hover:text-amber-300 text-center"
            >
              View all {pendingPayments.length} pending payments →
            </button>
          )}
        </div>
      </div>

      {/* Recent Orders with IP Badges Table */}
      <div className="p-5 rounded-2xl bg-[#09162A] border border-slate-800">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm md:text-base font-bold text-white">Recent Store Orders</h3>
            <p className="text-xs text-slate-400">Latest incoming orders with customer IP geolocation tracking</p>
          </div>
          <button
            onClick={() => setActiveTab('orders')}
            className="text-xs font-bold text-amber-400 hover:text-amber-300 flex items-center gap-1"
          >
            <span>All Orders ({orders.length})</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-[#06101E] text-slate-400 font-bold border-b border-slate-800">
              <tr>
                <th className="p-3">Order ID</th>
                <th className="p-3">Customer</th>
                <th className="p-3">Zone</th>
                <th className="p-3">Customer IP</th>
                <th className="p-3">Payment</th>
                <th className="p-3">Total</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400">
                    <ShoppingBag className="w-8 h-8 text-slate-600 mx-auto mb-2 opacity-75" />
                    <p className="font-semibold text-sm">কোনো অর্ডার পাওয়া যায়নি (No Orders Found)</p>
                    <p className="text-xs text-slate-500 mt-1">কাস্টমার যখন অর্ডার প্লেস করবেন, তখন এখানে লাইভ শো করবে।</p>
                  </td>
                </tr>
              ) : (
                orders.slice(0, 5).map((order) => (
                  <tr key={order.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-3 font-bold text-white font-mono">
                      #{order.orderNumber || order.id.slice(0, 6)}
                    </td>
                    <td className="p-3">
                      <div className="font-semibold text-slate-200">{order.customerName}</div>
                      <div className="text-[11px] text-slate-400">{order.customerPhone}</div>
                    </td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        order.deliveryZone === 'sherpur_sadar'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          : 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                      }`}>
                        {order.deliveryZone === 'sherpur_sadar' ? 'Sherpur Sadar' : 'Outside'}
                      </span>
                    </td>
                    <td className="p-3">
                      <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-300">
                        {order.customerIp || 'N/A'}
                      </span>
                    </td>
                    <td className="p-3">
                      <div className="flex items-center gap-1.5">
                        <span className="uppercase font-bold text-[10px] text-slate-200">{order.paymentMethod}</span>
                        {order.paymentStatus === 'approved' ? (
                          <span className="w-2 h-2 rounded-full bg-emerald-400" title="Paid" />
                        ) : (
                          <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" title="Pending Verification" />
                        )}
                      </div>
                    </td>
                    <td className="p-3 font-bold text-white">৳{order.totalAmount.toLocaleString()}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        order.orderStatus === 'delivered' ? 'bg-emerald-500/20 text-emerald-300' :
                        order.orderStatus === 'shipped' ? 'bg-blue-500/20 text-blue-300' :
                        order.orderStatus === 'processing' ? 'bg-amber-500/20 text-amber-300' :
                        'bg-slate-700 text-slate-300'
                      }`}>
                        {order.orderStatus}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => onViewOrder(order)}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-slate-300 transition-colors"
                        title="View Details"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
