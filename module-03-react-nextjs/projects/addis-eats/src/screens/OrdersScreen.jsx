import { useNavigate } from 'react-router-dom';
import { RotateCcw, CheckCircle, Package } from 'lucide-react';
import { useOrderStore } from '../store/useOrderStore';
import { useCartStore } from '../store/useCartStore';
import { formatETB } from '../utils/formatCurrency';
import { navigateSafely } from '../utils/navigateSafely';

export default function OrdersScreen() {
  const orders = useOrderStore((state) => state.orders);
  const addItem = useCartStore((state) => state.addItem);
  const navigate = useNavigate();

  const handleReorder = (order) => {
    order.items.forEach((item) => {
      addItem(item, { spice: 'Standard' });
    });
    navigateSafely(navigate, '/cart');
  };

  if (orders.length === 0) {
    return (
      <div className="py-20 text-center space-y-2">
        <Package className="w-12 h-12 text-muted mx-auto" />
        <h2 className="text-sm font-black text-ink">No past orders found</h2>
        <p className="text-xs text-muted">Your completed orders will appear here.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-20">
      <h1 className="text-lg font-black text-ink">Order History</h1>
      <div className="space-y-3">
        {orders.map((ord) => (
          <div key={ord.id} className="p-4 bg-white rounded-3xl border border-brandBorder shadow-sm space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-black text-ink">#{ord.id}</span>
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-green bg-green/10 px-2 py-0.5 rounded-full">
                <CheckCircle className="w-3 h-3" /> {ord.status}
              </span>
            </div>

            <div className="text-[11px] text-muted border-y border-brandBorder/40 py-2 space-y-1">
              {ord.items.map((it) => (
                <div key={`${ord.id}-${it.id || it.name}`} className="flex justify-between">
                  <span>{it.quantity}x {it.name}</span>
                  <span className="font-bold text-ink">{formatETB(it.price * it.quantity)}</span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between pt-1">
              <div>
                <span className="text-[9px] uppercase tracking-wider text-muted font-bold block">Total Paid</span>
                <span className="font-black text-xs text-orange">{formatETB(ord.total)}</span>
              </div>

              <button
                type="button"
                onClick={() => handleReorder(ord)}
                className="flex items-center gap-1 bg-cream hover:bg-cream-dark text-ink font-extrabold text-[11px] px-3 py-1.5 rounded-xl transition"
              >
                <RotateCcw className="w-3.5 h-3.5 text-orange" /> Reorder
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}