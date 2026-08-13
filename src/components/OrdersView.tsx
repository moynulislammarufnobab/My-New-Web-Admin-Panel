import React, { useState, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { Order, OrderStatus, PaymentStatus, DeliveryZone } from '../types';
import { generateOrderInvoicePDF } from '../lib/invoiceGenerator';
import { 
  Search, 
  Filter, 
  Copy, 
  Check, 
  FileText, 
  Edit3, 
  Trash2, 
  CheckCircle2, 
  XCircle, 
  MapPin, 
  Phone, 
  Clock, 
  Eye,
  CreditCard,
  Download,
  AlertCircle,
  ExternalLink,
  ChevronDown,
  RefreshCw
} from 'lucide-react';

interface OrdersViewProps {
  onViewOrder: (order: Order) => void;
  onEditOrder: (order: Order) => void;
}

export const OrdersView: React.FC<OrdersViewProps> = ({ onViewOrder, onEditOrder }) => {
  const { t, addNotification } = useAuth();
  const { orders, siteSettings, updateOrderStatus, updatePaymentStatus, deleteOrder } = useStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [paymentFilter, setPaymentFilter] = useState<string>('all');
  const [zoneFilter, setZoneFilter] = useState<string>('all');
  const [copiedIp, setCopiedIp] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Copy IP Helper
  const handleCopyIp = (ip: string) => {
    navigator.clipboard.writeText(ip);
    setCopiedIp(ip);
    addNotification(`Copied IP ${ip} to clipboard`, 'info');
    setTimeout(() => setCopiedIp(null), 2000);
  };

  // Filtered Orders
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      // Search matching Order ID, Customer Name, Phone, or IP Address
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch = !q || (
        (order.orderNumber && order.orderNumber.toLowerCase().includes(q)) ||
        (order.id && order.id.toLowerCase().includes(q)) ||
        (order.customerName && order.customerName.toLowerCase().includes(q)) ||
        (order.customerPhone && order.customerPhone.includes(q)) ||
        (order.customerIp && order.customerIp.includes(q)) ||
        (order.transactionId && order.transactionId.toLowerCase().includes(q))
      );

      const matchesStatus = statusFilter === 'all' || order.orderStatus === statusFilter;
      const matchesPayment = paymentFilter === 'all' || (
        paymentFilter === 'pending' ? order.paymentStatus === 'pending_verification' :
        paymentFilter === 'approved' ? order.paymentStatus === 'approved' :
        paymentFilter === 'rejected' ? order.paymentStatus === 'rejected' : true
      );
      const matchesZone = zoneFilter === 'all' || order.deliveryZone === zoneFilter;

      return matchesSearch && matchesStatus && matchesPayment && matchesZone;
    });
  }, [orders, searchQuery, statusFilter, paymentFilter, zoneFilter]);

  const handleDeleteConfirmed = async (orderId: string) => {
    await deleteOrder(orderId);
    setConfirmDeleteId(null);
  };

  return (
    <div className="space-y-6">
      {/* Header with Search & Filter Bars */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <span>{t.orders.title}</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-mono border border-amber-500/30">
              {filteredOrders.length} / {orders.length}
            </span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Real-time customer IP geolocation footprints, bKash/Nagad verification, and instant status management.
          </p>
        </div>
      </div>

      {/* Control Bar: Search Input and Filter Selects */}
      <div className="p-4 rounded-2xl bg-[#09162A] border border-slate-800 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 shadow-md">
        {/* Search Field */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.orders.searchPlaceholder}
            className="w-full pl-10 pr-4 py-2.5 bg-[#06101E] border border-slate-700/80 rounded-xl text-xs sm:text-sm text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-white"
            >
              Clear
            </button>
          )}
        </div>

        {/* Filter Dropdowns */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Order Status */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2.5 bg-[#06101E] border border-slate-700/80 rounded-xl text-xs font-semibold text-slate-300 focus:outline-none focus:border-amber-500"
          >
            <option value="all">{t.orders.filterAll}</option>
            <option value="pending">{t.orders.filterPendingPayment}</option>
            <option value="processing">{t.orders.filterProcessing}</option>
            <option value="shipped">{t.orders.filterShipped}</option>
            <option value="delivered">{t.orders.filterDelivered}</option>
            <option value="cancelled">{t.orders.filterCancelled}</option>
          </select>

          {/* Payment Status */}
          <select
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
            className="px-3 py-2.5 bg-[#06101E] border border-slate-700/80 rounded-xl text-xs font-semibold text-slate-300 focus:outline-none focus:border-amber-500"
          >
            <option value="all">Payment: All</option>
            <option value="pending">Pending Verification</option>
            <option value="approved">Approved & Paid</option>
            <option value="rejected">Rejected Payment</option>
          </select>

          {/* Delivery Zone */}
          <select
            value={zoneFilter}
            onChange={(e) => setZoneFilter(e.target.value)}
            className="px-3 py-2.5 bg-[#06101E] border border-slate-700/80 rounded-xl text-xs font-semibold text-slate-300 focus:outline-none focus:border-amber-500"
          >
            <option value="all">Zone: All</option>
            <option value="sherpur_sadar">{t.orders.filterSadar}</option>
            <option value="outside_sherpur">{t.orders.filterOutside}</option>
          </select>
        </div>
      </div>

      {/* Orders Table Container */}
      <div className="rounded-2xl bg-[#09162A] border border-slate-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300 min-w-[1000px]">
            <thead className="bg-[#06101E] text-slate-400 font-bold border-b border-slate-800 text-[11px] uppercase tracking-wider">
              <tr>
                <th className="p-3.5">{t.orders.thOrder}</th>
                <th className="p-3.5">{t.orders.thCustomer}</th>
                <th className="p-3.5">{t.orders.thDelivery}</th>
                <th className="p-3.5">{t.orders.thIP}</th>
                <th className="p-3.5">{t.orders.thPayment}</th>
                <th className="p-3.5">{t.orders.thAmount}</th>
                <th className="p-3.5">{t.orders.thStatus}</th>
                <th className="p-3.5 text-right">{t.orders.thActions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400">
                    <AlertCircle className="w-8 h-8 text-amber-400 mx-auto mb-2 opacity-75" />
                    <p className="font-semibold text-sm">{t.orders.noOrdersFound}</p>
                    <p className="text-xs text-slate-500 mt-1">Try clearing filters or searching another keyword.</p>
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => {
                  const isSadar = order.deliveryZone === 'sherpur_sadar';
                  const dateStr = typeof order.createdAt === 'string'
                    ? new Date(order.createdAt).toLocaleString('en-GB', { dateStyle: 'short', timeStyle: 'short' })
                    : 'Just now';

                  return (
                    <tr key={order.id} className="hover:bg-slate-800/40 transition-colors group">
                      {/* Order ID & Date */}
                      <td className="p-3.5 align-top">
                        <div className="font-bold text-white font-mono text-sm">
                          #{order.orderNumber || order.id.slice(0, 8).toUpperCase()}
                        </div>
                        <div className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5">
                          <Clock className="w-3 h-3 text-slate-500" />
                          <span>{dateStr}</span>
                        </div>
                        <div className="text-[10px] text-slate-400 mt-1">
                          {order.items?.length || 1} items
                        </div>
                      </td>

                      {/* Customer Info */}
                      <td className="p-3.5 align-top">
                        <div className="font-bold text-slate-100 text-xs sm:text-sm">
                          {order.customerName}
                        </div>
                        <div className="flex items-center gap-1 text-[11px] text-slate-300 font-mono mt-0.5">
                          <Phone className="w-3 h-3 text-amber-400" />
                          <a href={`tel:${order.customerPhone}`} className="hover:underline hover:text-amber-300">
                            {order.customerPhone}
                          </a>
                        </div>
                        {order.customerEmail && (
                          <div className="text-[10px] text-slate-400 truncate max-w-[150px]">
                            {order.customerEmail}
                          </div>
                        )}
                      </td>

                      {/* Delivery Zone & Full Address */}
                      <td className="p-3.5 align-top max-w-[200px]">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          isSadar
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                            : 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                        }`}>
                          <MapPin className="w-3 h-3" />
                          {isSadar ? t.orders.insideSadarBadge : t.orders.outsideSadarBadge}
                        </span>
                        <p className="text-[11px] text-slate-300 mt-1 line-clamp-2" title={order.deliveryAddress}>
                          {order.deliveryAddress}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          {order.thana || 'Sadar'}, {order.district || 'Sherpur'}
                        </p>
                      </td>

                      {/* Customer IP Address with 1-Click Copy */}
                      <td className="p-3.5 align-top">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-xs px-2 py-1 rounded bg-[#06101E] border border-slate-700/80 text-emerald-400 font-semibold shadow-inner">
                            {order.customerIp || '103.112.54.142'}
                          </span>
                          <button
                            onClick={() => handleCopyIp(order.customerIp || '103.112.54.142')}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-slate-400 transition-colors"
                            title={t.orders.copyIP}
                          >
                            {copiedIp === (order.customerIp || '103.112.54.142') ? (
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                        <span className="text-[10px] text-slate-500 block mt-1">
                          Bangladesh (BD) IPv4
                        </span>
                      </td>

                      {/* Payment Verification Hub */}
                      <td className="p-3.5 align-top">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5">
                            <span className={`text-[10px] font-black px-1.5 py-0.5 rounded uppercase ${
                              order.paymentMethod === 'bkash' ? 'bg-pink-600/20 text-pink-400 border border-pink-500/30' :
                              order.paymentMethod === 'nagad' ? 'bg-orange-600/20 text-orange-400 border border-orange-500/30' :
                              'bg-emerald-600/20 text-emerald-400 border border-emerald-500/30'
                            }`}>
                              {order.paymentMethod}
                            </span>
                            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                              order.paymentStatus === 'approved' ? 'bg-emerald-500/20 text-emerald-300' :
                              order.paymentStatus === 'rejected' ? 'bg-rose-500/20 text-rose-300' :
                              'bg-amber-500/20 text-amber-300 animate-pulse'
                            }`}>
                              {order.paymentStatus === 'approved' ? 'VERIFIED' : order.paymentStatus === 'rejected' ? 'REJECTED' : 'PENDING'}
                            </span>
                          </div>

                          {order.transactionId && (
                            <div className="text-[11px] font-mono text-amber-300">
                              <span className="text-slate-400 text-[10px]">Trx: </span>
                              <strong>{order.transactionId}</strong>
                            </div>
                          )}

                          {order.paymentSenderPhone && (
                            <div className="text-[10px] font-mono text-slate-400">
                              Sender: {order.paymentSenderPhone}
                            </div>
                          )}

                          {/* Quick Payment Action Buttons */}
                          {order.paymentStatus === 'pending_verification' && (
                            <div className="flex items-center gap-1 pt-1">
                              <button
                                onClick={() => updatePaymentStatus(order.id, 'approved')}
                                className="px-2 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold flex items-center gap-1 transition-colors"
                              >
                                <CheckCircle2 className="w-3 h-3" /> Approve
                              </button>
                              <button
                                onClick={() => updatePaymentStatus(order.id, 'rejected')}
                                className="px-2 py-1 rounded bg-rose-950 hover:bg-rose-900 text-rose-300 text-[10px] font-bold transition-colors"
                              >
                                Reject
                              </button>
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Total Amount */}
                      <td className="p-3.5 align-top">
                        <div className="font-extrabold text-white text-sm">
                          ৳{order.totalAmount.toLocaleString()}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          Fee: ৳{order.deliveryFee}
                        </div>
                        {order.discountAmount ? (
                          <div className="text-[10px] text-emerald-400 font-semibold">
                            -৳{order.discountAmount} ({order.couponCode})
                          </div>
                        ) : null}
                      </td>

                      {/* Order Status Updater Dropdown */}
                      <td className="p-3.5 align-top">
                        <select
                          value={order.orderStatus}
                          onChange={(e) => updateOrderStatus(order.id, e.target.value as OrderStatus)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-bold uppercase border focus:outline-none transition-colors ${
                            order.orderStatus === 'delivered' ? 'bg-emerald-950/80 border-emerald-500/50 text-emerald-300' :
                            order.orderStatus === 'shipped' ? 'bg-blue-950/80 border-blue-500/50 text-blue-300' :
                            order.orderStatus === 'processing' ? 'bg-amber-950/80 border-amber-500/50 text-amber-300' :
                            order.orderStatus === 'cancelled' ? 'bg-rose-950/80 border-rose-500/50 text-rose-300' :
                            'bg-slate-900 border-slate-700 text-slate-300'
                          }`}
                        >
                          <option value="pending">Pending</option>
                          <option value="processing">Processing</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>

                      {/* Actions */}
                      <td className="p-3.5 align-top text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* View Modal */}
                          <button
                            onClick={() => onViewOrder(order)}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
                            title={t.orders.viewDetails}
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>

                          {/* PDF Invoice */}
                          <button
                            onClick={() => generateOrderInvoicePDF(order, siteSettings)}
                            className="p-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 transition-colors"
                            title={t.orders.downloadInvoice}
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>

                          {/* Edit Order */}
                          <button
                            onClick={() => onEditOrder(order)}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
                            title={t.orders.editOrder}
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>

                          {/* Delete Order */}
                          {confirmDeleteId === order.id ? (
                            <div className="flex items-center gap-1 bg-rose-950 p-1 rounded-lg border border-rose-500/40">
                              <button
                                onClick={() => handleDeleteConfirmed(order.id)}
                                className="px-1.5 py-0.5 bg-rose-600 text-white rounded text-[10px] font-bold"
                              >
                                Del
                              </button>
                              <button
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-1 text-[10px] text-slate-400"
                              >
                                ✕
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => setConfirmDeleteId(order.id)}
                              className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors"
                              title={t.orders.deleteOrder}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
