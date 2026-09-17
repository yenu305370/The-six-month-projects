import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, MapPin, User, CheckCircle2 } from 'lucide-react';
import { useCartStore } from '../store/useCartStore';
import { useOrderStore } from '../store/useOrderStore';
import { formatETB } from '../utils/formatCurrency';

export default function CheckoutScreen() {
  const navigate = useNavigate();
  const { items, getSubtotal, clearCart } = useCartStore();
  const addOrder = useOrderStore((state) => state.addOrder);

  const [formData, setFormData] = useState({
    fullName: 'Sara Mengistu',
    phone: '+251 911 234 567',
    subcity: 'Bole — Atlas Hotel Area, House #402',
    instructions: 'Ring black gate bell #4, guard will open. Call 2 mins before arrival.',
  });

  const [submittedOrder, setSubmittedOrder] = useState(null);
  const totalAmount = getSubtotal() + 85;

  const handleSubmit = (e) => {
    e.preventDefault();
    const newOrder = {
      id: `GB-${Date.now().toString().slice(-4)}`,
      date: new Date().toISOString(),
      items: [...items],
      total: totalAmount,
      status: 'In Preparation',
      deliveryArea: formData.subcity,
    };

    addOrder(newOrder);
    setSubmittedOrder(newOrder);
    clearCart();
  };

  if (submittedOrder) {
    return (
      <div className="py-16 text-center space-y-4 max-w-sm mx-auto">
        <CheckCircle2 className="w-16 h-16 text-green mx-auto animate-bounce" />
        <h1 className="text-xl font-black text-ink">Order Placed Successfully!</h1>
        <p className="text-xs text-muted leading-relaxed">
          Your order <span className="font-bold text-ink">#{submittedOrder.id}</span> has been dispatched to Bole Central Kitchen.
        </p>
        <div className="p-4 bg-cream rounded-2xl text-left text-xs space-y-1">
          <div><strong>Address:</strong>{' '}{submittedOrder.deliveryArea}</div>
          <div><strong>Total:</strong>{' '}{formatETB(submittedOrder.total)}</div>
          <div><strong>ETA:</strong>{' '}25–35 mins</div>
        </div>
        <button
          type="button"
          onClick={() => navigate('/orders')}
          className="w-full bg-ink text-white font-bold text-xs py-3 rounded-xl shadow"
        >
          View in Order History
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 pb-24">
      <div className="flex items-center justify-between text-[11px] font-bold text-muted py-2 border-b border-brandBorder">
        <span className="text-green flex items-center gap-1">✓ Cart</span>
        <span className="text-orange font-black">2. Delivery & Pay</span>
        <span>3. Placed</span>
      </div>

      <div className="p-4 bg-white rounded-3xl border border-brandBorder space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black text-ink flex items-center gap-1.5">
            <User className="w-4 h-4 text-orange" /> Recipient Contact
          </span>
          <span className="text-[10px] font-bold text-green bg-green/10 px-2 py-0.5 rounded-full">
            Verified
          </span>
        </div>

        <div>
          <label htmlFor="fullName" className="block text-[10px] font-bold text-muted uppercase">Full Name</label>
          <input
            id="fullName"
            type="text"
            required
            value={formData.fullName}
            onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
            className="w-full mt-1 bg-cream/50 border border-brandBorder rounded-xl p-2 text-xs font-bold text-ink outline-none"
          />
        </div>

        <div>
          <label htmlFor="phoneNumber" className="block text-[10px] font-bold text-muted uppercase">Phone Number</label>
          <input
            id="phoneNumber"
            type="tel"
            required
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            className="w-full mt-1 bg-cream/50 border border-brandBorder rounded-xl p-2 text-xs font-bold text-ink outline-none"
          />
        </div>
      </div>

      <div className="p-4 bg-white rounded-3xl border border-brandBorder space-y-3">
        <span className="text-xs font-black text-ink flex items-center gap-1.5">
          <MapPin className="w-4 h-4 text-orange" /> Delivery Location
        </span>

        <div>
          <label htmlFor="subcity" className="block text-[10px] font-bold text-muted uppercase">Subcity & Area</label>
          <select
            id="subcity"
            value={formData.subcity}
            onChange={(e) => setFormData({ ...formData, subcity: e.target.value })}
            className="w-full mt-1 bg-cream/50 border border-brandBorder rounded-xl p-2.5 text-xs font-bold text-ink outline-none"
          >
            <option>Bole — Atlas Hotel Area, House #402</option>
            <option>Bole — Medhanialem / Edna Mall Area</option>
            <option>Kazanchis — Near UNECA Compound</option>
            <option>Sarbet — Old Airport Area</option>
            <option>CMC — Michael Area</option>
          </select>
        </div>

        <div>
          <label htmlFor="gateInstructions" className="block text-[10px] font-bold text-muted uppercase">Gate Instructions</label>
          <textarea
            id="gateInstructions"
            rows="2"
            value={formData.instructions}
            onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
            className="w-full mt-1 bg-cream/50 border border-brandBorder rounded-xl p-2 text-xs font-semibold text-ink outline-none"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 text-[10px] text-muted justify-center">
        <ShieldCheck className="w-4 h-4 text-green" /> 256-bit Encrypted Checkout • SMS Track Code
      </div>

      <button
        type="submit"
        className="w-full bg-orange text-white py-3.5 rounded-2xl font-black text-xs shadow-lg hover:bg-orange-dark transition"
      >
        Place Order • {formatETB(totalAmount)}
      </button>
    </form>
  );
}