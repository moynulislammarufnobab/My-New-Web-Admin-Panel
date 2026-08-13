import React, { useState } from 'react';
import { Order } from '../types';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { generateOrderInvoicePDF } from '../lib/invoiceGenerator';
import { 
  X, 
  Download, 
  MapPin, 
  Phone, 
  Mail, 
  CreditCard, 
  Globe, 
  CheckCircle2, 
  XCircle, 
  Copy, 
  Check, 
  Calendar,
  Truck,
  FileText,
  AlertTriangle
} from 'lucide-react';

interface OrderDetailsModalProps {
  order: Order | null;
  onClose: () => void;
  onEdit: (order: Order) => void;
}

export const OrderDetailsModal: React.FC<OrderDetailsModalProps> = ({
  order,
  onClose,
  onEdit,
}) => {
  const { t, addNotification } = useAuth();
  const { siteSettings, updateOrderStatus, updatePaymentStatus } = useStore();
  const [copiedIp, setCopiedIp] = useState(false);

  if (!order) return null;

  const handleCopyIp = () => {
    if (order.customerIp) {
      navigator.clipboard.writeText(order.customerIp);
      setCopiedIp(true);
      addNotification(`Copied IP: ${order.customerIp}`, 'info');
      setTimeout(() => setCopiedIp(false), 2000);
    }
  };

  const isSadar = order.deliveryZone === 'sherpur_sadar';
  const dateStr = typeof order.createdAt === 'string'
    ? new Date(order.createdAt).toLocaleString('en-GB', { dateStyle: 'full', timeStyle: 'short' })
    : 'Recent Order';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="bg-[#071326] border border-slate-700 rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Modal Top Header */}
        <div className="p-4 md:p-5 border-b border-slate-800 flex items-center justify-between bg-gradient-to-r from-[#0A2342] to-[#071326]">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/30">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base md:text-lg font-bold text-white font-mono">
                  #{order.orderNumber || order.id.slice(0, 8).toUpperCase()}
                </h3>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                  order.orderStatus === 'delivered' ? 'bg-emerald-500/20 text-emerald-300' :
                  order.orderStatus === 'shipped' ? 'bg-blue-500/20 text-blue-300' :
                  order.orderStatus === 'processing' ? 'bg-amber-500/20 text-amber-300' :
                  'bg-slate-800 text-slate-300'
                }`}>
                  {order.orderStatus}
                </span>
              </div>
              <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                <Calendar className="w-3.5 h-3.5" />
                <span>{dateStr}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => generateOrderInvoicePDF(order, siteSettings)}
              className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-colors shadow-md"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download PDF</span>
            </button>
            <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-white rounded-lg">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Top Info Grid: Customer, Delivery, IP Tracking & Payment */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Customer & Shipping Box */}
            <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-3">
              <span className="text-xs font-bold text-amber-400 uppercase tracking-wider block">
                Customer & Shipping
              </span>

              <div className="space-y-1.5 text-xs text-slate-200">
                <div className="font-bold text-sm text-white">{order.customerName}</div>
                <div className="flex items-center gap-1.5 text-slate-300 font-mono">
                  <Phone className="w-3.5 h-3.5 text-amber-400" />
                  <a href={`tel:${order.customerPhone}`} className="hover:underline">{order.customerPhone}</a>
                </div>
                {order.customerEmail && (
                  <div className="flex items-center gap-1.5 text-slate-400">
                    <Mail className="w-3.5 h-3.5" />
                    <span>{order.customerEmail}</span>
                  </div>
                )}
                <div className="pt-2 border-t border-slate-800 flex items-start gap-1.5 text-slate-300">
                  <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full mb-1 ${
                      isSadar ? 'bg-amber-500/20 text-amber-300' : 'bg-indigo-500/20 text-indigo-300'
                    }`}>
                      {isSadar ? 'Sherpur Sadar' : 'Outside Sherpur'}
                    </span>
                    <p className="text-xs text-slate-200 leading-snug">{order.deliveryAddress}</p>
                    <p className="text-[11px] text-slate-400">{order.thana || 'Sadar'}, {order.district || 'Sherpur'}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* IP Tracking & Payment Verification Box */}
            <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-3 flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wider block mb-2">
                  IP Footprint & Payment
                </span>

                {/* IP Badge */}
                <div className="p-2.5 rounded-lg bg-[#06101E] border border-slate-700/80 flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Globe className="w-4 h-4 text-emerald-400" />
                    <div>
                      <span className="text-[10px] text-slate-400 block">Customer Public IP</span>
                      <span className="font-mono text-xs font-bold text-emerald-300">{order.customerIp || '103.112.54.142'}</span>
                    </div>
                  </div>
                  <button
                    onClick={handleCopyIp}
                    className="p-1.5 rounded bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-slate-300 text-xs transition-colors"
                    title="Copy IP"
                  >
                    {copiedIp ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>

                {/* Payment Breakdown */}
                <div className="space-y-1.5 text-xs text-slate-300">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Payment Gateway:</span>
                    <span className="font-bold uppercase text-white">{order.paymentMethod}</span>
                  </div>
                  {order.transactionId && (
                    <div className="flex justify-between">
                      <span className="text-slate-400">Transaction ID (TrxID):</span>
                      <strong className="text-amber-300 font-mono">{order.transactionId}</strong>
                    </div>
                  )}
                  {order.paymentSenderPhone && (
                    <div className="flex justify-between">
                      <span className="text-slate-400">Sender Phone:</span>
                      <strong className="text-slate-200 font-mono">{order.paymentSenderPhone}</strong>
                    </div>
                  )}
                  <div className="flex justify-between items-center pt-1 border-t border-slate-800">
                    <span className="text-slate-400">Verification Status:</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      order.paymentStatus === 'approved' ? 'bg-emerald-500/20 text-emerald-300' :
                      order.paymentStatus === 'rejected' ? 'bg-rose-500/20 text-rose-300' :
                      'bg-amber-500/20 text-amber-300'
                    }`}>
                      {order.paymentStatus.toUpperCase()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Payment Verification Buttons */}
              <div className="flex items-center gap-2 pt-2 border-t border-slate-800">
                <button
                  onClick={() => updatePaymentStatus(order.id, 'approved')}
                  className="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> Approve Payment
                </button>
                <button
                  onClick={() => updatePaymentStatus(order.id, 'rejected')}
                  className="px-3 py-2 rounded-xl bg-rose-950 hover:bg-rose-900 text-rose-300 font-semibold text-xs transition-colors"
                >
                  Reject
                </button>
              </div>
            </div>
          </div>

          {/* Ordered Products Table */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-300 block uppercase tracking-wider">
              Ordered Items ({order.items?.length || 0})
            </span>
            <div className="rounded-xl bg-slate-900/60 border border-slate-800 overflow-hidden">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-[#06101E] text-slate-400 font-bold border-b border-slate-800">
                  <tr>
                    <th className="p-3">Product</th>
                    <th className="p-3">Variant</th>
                    <th className="p-3 text-right">Price</th>
                    <th className="p-3 text-right">Qty</th>
                    <th className="p-3 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {order.items?.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-800/40">
                      <td className="p-3 font-semibold text-white">
                        <div className="flex items-center gap-2.5">
                          {item.image && (
                            <img src={item.image} alt="" className="w-8 h-8 rounded object-cover border border-slate-700 shrink-0" />
                          )}
                          <span>{item.title}</span>
                        </div>
                      </td>
                      <td className="p-3 text-slate-400">
                        {[item.selectedSize, item.selectedColor].filter(Boolean).join(' / ') || '-'}
                      </td>
                      <td className="p-3 text-right">৳{item.price.toLocaleString()}</td>
                      <td className="p-3 text-right font-bold text-white">{item.quantity}</td>
                      <td className="p-3 text-right font-bold text-amber-400">৳{(item.price * item.quantity).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Totals Summary */}
          <div className="p-4 rounded-xl bg-[#06101E] border border-slate-800 flex flex-col items-end space-y-1.5 text-xs">
            <div className="flex justify-between w-48 text-slate-400">
              <span>Subtotal:</span>
              <span className="text-slate-200">৳{order.subtotal?.toLocaleString()}</span>
            </div>
            <div className="flex justify-between w-48 text-slate-400">
              <span>Delivery Charge:</span>
              <span className="text-slate-200">৳{order.deliveryFee?.toLocaleString()}</span>
            </div>
            {order.discountAmount ? (
              <div className="flex justify-between w-48 text-emerald-400 font-semibold">
                <span>Discount ({order.couponCode}):</span>
                <span>-৳{order.discountAmount?.toLocaleString()}</span>
              </div>
            ) : null}
            <div className="flex justify-between w-48 pt-2 border-t border-slate-700 text-sm font-extrabold text-white">
              <span>Grand Total:</span>
              <span className="text-amber-400">৳{order.totalAmount?.toLocaleString()}</span>
            </div>
          </div>

          {/* Customer Special Notes */}
          {order.specialNotes && (
            <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs">
              <span className="font-bold text-amber-300 block mb-1">Customer Delivery Instructions:</span>
              <p className="text-slate-200">{order.specialNotes}</p>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-800 bg-[#071326] flex items-center justify-between">
          <button
            onClick={() => {
              onClose();
              onEdit(order);
            }}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-colors"
          >
            Edit Order Details
          </button>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
