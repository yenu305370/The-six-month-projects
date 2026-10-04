import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';

export default function LoginScreen() {
  const [name, setName] = useState('Sara Mengistu');
  const [phone, setPhone] = useState('+251 911 234 567');
  const login = useAuthStore((state) => state.login);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogin = async (e) => {
    e.preventDefault();
    login({ name, phone });
    const destination = location.state?.from?.pathname || '/';
    await navigate(destination, { replace: true });
  };

  return (
    <div className="py-16 max-w-sm mx-auto space-y-5">
      <div className="text-center">
        <h1 className="text-xl font-black text-ink">Sign In to Addis Eats</h1>
        <p className="text-xs text-muted mt-1">Enter your details to proceed with your order.</p>
      </div>

      <form onSubmit={handleLogin} className="p-5 bg-white rounded-3xl border border-brandBorder space-y-4">
        <div>
          <label htmlFor="customerName" className="block text-[10px] font-bold text-muted uppercase">Full Name</label>
          <input
            id="customerName"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full mt-1 bg-cream/50 border border-brandBorder rounded-xl p-2.5 text-xs font-bold text-ink outline-none"
          />
        </div>

        <div>
          <label htmlFor="customerPhone" className="block text-[10px] font-bold text-muted uppercase">Phone Number</label>
          <input
            id="customerPhone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full mt-1 bg-cream/50 border border-brandBorder rounded-xl p-2.5 text-xs font-bold text-ink outline-none"
          />
        </div>

        <button
          type="submit"
          className="w-full bg-orange text-white py-3 rounded-2xl font-black text-xs shadow hover:bg-orange-dark transition"
        >
          Continue
        </button>
      </form>
    </div>
  );
}