import React, { useState, useEffect } from 'react';
import { Order, OrderStatus, PaymentStatus, DeliveryZone } from '../types';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { X, Save, AlertCircle } from 'lucide-react';

interface EditOrderModalProps {
  order: Order | null;
  isOpen: boolean;
  onClose: () => void;
}

export const EditOrderModal: React.FC<EditOrderModalProps> = ({
  order,
  isOpen,
  onClose,
}) => {
  const { addNotification } = useAuth();
  const { updateOrderDetails } = useStore();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [thana, setThana] = useState('');
  const [deliveryZone, setDeliveryZone] = useState<DeliveryZone>('sherpur_sadar');
  const [totalAmount, setTotalAmount] = useState<number>(0);
  const [deliveryFee, setDeliveryFee] = useState<number>(60);
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('pending_verification');
  const [orderStatus, setOrderStatus] = useState<OrderStatus>('pending');
  const [transactionId, setTransactionId] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (order) {
      setCustomerName(order.customerName || '');
      setCustomerPhone(order.customerPhone || '');
      setCustomerEmail(order.customerEmail || '');
      setDeliveryAddress(order.deliveryAddress || '');
      setThana(order.thana || 'Sherpur Sadar');
      setDeliveryZone(order.deliveryZone || 'sherpur_sadar');
      setTotalAmount(order.totalAmount || 0);
      setDeliveryFee(order.deliveryFee || 60);
      setPaymentStatus(order.paymentStatus || 'pending_verification');
      setOrderStatus(order.orderStatus || 'pending');
      setTransactionId(order.transactionId || '');
      setAdminNotes(order.adminNotes || '');
    }
  }, [order, isOpen]);

  if (!isOpen || !order) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      await updateOrderDetails(order.id, {
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        customerEmail: customerEmail.trim(),
        deliveryAddress: deliveryAddress.trim(),
        thana: thana.trim(),
        deliveryZone,
        totalAmount: Number(totalAmount),
        deliveryFee: Number(deliveryFee),
        paymentStatus,
        orderStatus,
        transactionId: transactionId.trim(),
        adminNotes: adminNotes.trim(),
      });
    } catch (err) {
      console.error("Save order error:", err);
    } finally {
      setIsSaving(false);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="bg-[#071326] border border-slate-700 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl">
        {/* Modal Header */}
        <div className="p-4 md:p-5 border-b border-slate-800 flex items-center justify-between bg-gradient-to-r from-[#0A2342] to-[#071326]">
          <div>
            <h3 className="text-base md:text-lg font-bold text-white">
              Edit Order #{order.orderNumber || order.id.slice(0, 8)}
            </h3>
            <p className="text-xs text-slate-400">Modify customer info, delivery parameters, and internal notes.</p>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-white rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Edit Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* Customer Name & Phone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-300">Customer Full Name *</label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#06101E] border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-300">Phone Number *</label>
              <input
                type="text"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#06101E] border border-slate-700 rounded-xl text-xs text-white font-mono focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {/* Delivery Zone & Thana */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-300">Delivery Zone</label>
              <select
                value={deliveryZone}
                onChange={(e) => setDeliveryZone(e.target.value as DeliveryZone)}
                className="w-full px-3.5 py-2.5 bg-[#06101E] border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none"
              >
                <option value="sherpur_sadar">Inside Sherpur Sadar (৳60)</option>
                <option value="outside_sherpur">Outside Sherpur (৳120)</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-300">Thana / Upazila</label>
              <input
                type="text"
                value={thana}
                onChange={(e) => setThana(e.target.value)}
                placeholder="e.g. Sherpur Sadar, Nakla, Nalitabari"
                className="w-full px-3.5 py-2.5 bg-[#06101E] border border-slate-700 rounded-xl text-xs text-white focus:outline-none"
              />
            </div>
          </div>

          {/* Full Address */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-300">Delivery Street Address *</label>
            <textarea
              rows={2}
              required
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#06101E] border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none"
            />
          </div>

          {/* Status Selectors & TrxID */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-300">Order Status</label>
              <select
                value={orderStatus}
                onChange={(e) => setOrderStatus(e.target.value as OrderStatus)}
                className="w-full px-3.5 py-2.5 bg-[#06101E] border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none"
              >
                <option value="pending">Pending</option>
                <option value="processing">Processing</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-300">Payment Status</label>
              <select
                value={paymentStatus}
                onChange={(e) => setPaymentStatus(e.target.value as PaymentStatus)}
                className="w-full px-3.5 py-2.5 bg-[#06101E] border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none"
              >
                <option value="pending_verification">Pending Verification</option>
                <option value="approved">Approved / Verified</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-300">Transaction ID (TrxID)</label>
              <input
                type="text"
                value={transactionId}
                onChange={(e) => setTransactionId(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#06101E] border border-slate-700 rounded-xl text-xs text-amber-300 font-mono focus:outline-none"
              />
            </div>
          </div>

          {/* Pricing Adjustments */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-amber-400">Total Amount Charged (BDT ৳) *</label>
              <input
                type="number"
                min={0}
                required
                value={totalAmount}
                onChange={(e) => setTotalAmount(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 bg-[#06101E] border border-amber-500/50 rounded-xl text-sm font-bold text-white focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-300">Delivery Fee (৳)</label>
              <input
                type="number"
                min={0}
                value={deliveryFee}
                onChange={(e) => setDeliveryFee(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 bg-[#06101E] border border-slate-700 rounded-xl text-xs text-white focus:outline-none"
              />
            </div>
          </div>

          {/* Admin Internal Notes */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-300">Admin Internal Notes & Courier Tracking</label>
            <textarea
              rows={2}
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              placeholder="e.g. Dispatched with Steadfast courier, Tracking #ST-991209"
              className="w-full px-3.5 py-2.5 bg-[#06101E] border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none"
            />
          </div>

          {/* Footer CTA */}
          <div className="pt-4 border-t border-slate-800 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold flex items-center gap-1.5 shadow-md shadow-amber-500/20"
            >
              <Save className="w-4 h-4" />
              <span>{isSaving ? 'Saving...' : 'Save Order Changes'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
