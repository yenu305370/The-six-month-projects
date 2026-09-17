import { useState } from 'react';
import { Trash2, Plus, Minus, Tag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCartStore } from '../store/useCartStore';
import { formatETB } from '../utils/formatCurrency';

export default function CartScreen() {
  const { items, updateQuantity, clearCart, getSubtotal } = useCartStore();
  const [orderType, setOrderType] = useState('delivery');
  const [promoCode, setPromoCode] = useState('');
  const [discount, setDiscount] = useState(0);

  const subtotal = getSubtotal();
  const deliveryFee = orderType === 'delivery' ? 85 : 0;
  const finalTotal = Math.max(0, subtotal + deliveryFee - discount);

  const applyPromo = (e) => {
    e.preventDefault();
    if (promoCode.toUpperCase() === 'GURSHA25') {
      setDiscount(Math.round(subtotal * 0.25));
    }
  };

  if (items.length === 0) {
    return (
      <div className="py-20 text-center space-y-3">
        <div className="w-16 h-16 rounded-3xl bg-orange/10 text-orange grid place-items-center mx-auto text-2xl">
          🛍️
        </div>
        <h2 className="text-base font-black text-ink">Your cart is empty</h2>
        <p className="text-xs text-muted max-w-xs mx-auto">
          Explore our menu and add authentic specialties to your bag.
        </p>
        <Link
          to="/menu"
          className="inline-block bg-orange text-white text-xs font-black px-5 py-2.5 rounded-xl shadow mt-2"
        >
          Explore Menu
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-28">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h1 className="text-lg font-black text-ink">My Order</h1>
          <span className="text-[10px] font-bold bg-orange/15 text-orange px-2 py-0.5 rounded-full">
            {items.length} items
          </span>
        </div>
        <button
          type="button"
          onClick={clearCart}
          className="text-xs font-bold text-muted hover:text-red-500 transition"
        >
          Clear Cart
        </button>
      </div>

      {/* Perk Banner with S6772 spacing fix */}
      <div className="p-3 bg-[#e9f2ee] border border-green/20 rounded-2xl flex items-center gap-3">
        <span className="text-xl">🎁</span>
        <div className="text-[11px] text-green-light font-medium">
          <strong className="block text-green font-bold">A Gift of Gursha Included</strong>
          <span>Includes extra warm rolled injera &amp; hand wipes.</span>
        </div>
      </div>

      <div className="flex bg-cream p-1 rounded-2xl border border-brandBorder">
        <button
          type="button"
          onClick={() => setOrderType('delivery')}
          className={`flex-1 py-2 text-xs font-bold rounded-xl transition ${
            orderType === 'delivery' ? 'bg-white text-ink shadow-sm' : 'text-muted'
          }`}
        >
          🛵 Delivery (30–40 min)
        </button>
        <button
          type="button"
          onClick={() => setOrderType('pickup')}
          className={`flex-1 py-2 text-xs font-bold rounded-xl transition ${
            orderType === 'pickup' ? 'bg-white text-ink shadow-sm' : 'text-muted'
          }`}
        >
          🏬 Pickup (Takeaway)
        </button>
      </div>

      <div className="space-y-3">
        {items.map((item) => (
          <div
            key={item.cartKey}
            className="p-3 bg-white rounded-2xl border border-brandBorder shadow-sm flex items-center gap-3"
          >
            <img src={item.image} alt={item.name} className="w-16 h-16 rounded-xl object-cover" />
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-xs text-ink truncate">{item.name}</h3>
              <div className="text-[10px] text-muted mt-0.5 font-medium">
                {item.selectedOptions?.spice || 'Standard'}
              </div>
              <div className="text-xs font-black text-orange mt-1">
                {formatETB(item.price * item.quantity)}
              </div>
            </div>

            <div className="flex items-center gap-2 bg-cream p-1 rounded-xl">
              <button
                type="button"
                aria-label="Decrease item quantity"
                onClick={() => updateQuantity(item.cartKey, -1)}
                className="w-6 h-6 rounded-lg bg-white grid place-items-center text-xs font-bold shadow"
              >
                {item.quantity === 1 ? <Trash2 className="w-3 h-3 text-red-500" /> : <Minus className="w-3 h-3" />}
              </button>
              <span className="text-xs font-black w-4 text-center">{item.quantity}</span>
              <button
                type="button"
                aria-label="Increase item quantity"
                onClick={() => updateQuantity(item.cartKey, 1)}
                className="w-6 h-6 rounded-lg bg-white grid place-items-center text-xs font-bold shadow"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <form onSubmit={applyPromo} className="flex gap-2">
        <div className="flex-1 flex items-center bg-white border border-brandBorder rounded-2xl px-3 py-2">
          <Tag className="w-4 h-4 text-muted mr-2" />
          <input
            type="text"
            value={promoCode}
            onChange={(e) => setPromoCode(e.target.value)}
            placeholder="Promo code (e.g. GURSHA25)"
            className="w-full bg-transparent text-xs font-bold text-ink outline-none uppercase"
          />
        </div>
        <button type="submit" className="bg-ink text-white text-xs font-bold px-4 rounded-2xl">
          Apply
        </button>
      </form>

      <div className="p-4 bg-white rounded-3xl border border-brandBorder space-y-2 text-xs">
        <div className="flex justify-between text-muted">
          <span>Subtotal</span>
          <span className="font-bold text-ink">{formatETB(subtotal)}</span>
        </div>
        {deliveryFee > 0 && (
          <div className="flex justify-between text-muted">
            <span>Delivery (Bole Hub)</span>
            <span className="font-bold text-ink">{formatETB(deliveryFee)}</span>
          </div>
        )}
        {discount > 0 && (
          <div className="flex justify-between text-green font-bold">
            <span>Discount (GURSHA25)</span>
            <span>-{formatETB(discount)}</span>
          </div>
        )}
        <div className="border-t border-brandBorder pt-2 flex justify-between font-black text-sm text-ink">
          <span>Total</span>
          <span className="text-orange">{formatETB(finalTotal)}</span>
        </div>
      </div>

      <Link
        to="/checkout"
        className="block w-full bg-orange text-white text-center py-3.5 rounded-2xl font-black text-xs shadow-lg hover:bg-orange-dark transition"
      >
        Proceed to Checkout • {formatETB(finalTotal)}
      </Link>
    </div>
  );
}