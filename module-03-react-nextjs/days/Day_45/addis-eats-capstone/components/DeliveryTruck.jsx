'use client';

export default function DeliveryTruck({ status = 'PREPARING' }) {
  const isEnRoute = status === 'ON_THE_WAY' || status === 'OUT_FOR_DELIVERY';

  return (
    <div className="w-full bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6 overflow-hidden">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h4 className="font-bold text-slate-900">Delivery Status</h4>
          <p className="text-xs text-slate-500">Real-time driver location updates</p>
        </div>
        <span className={`text-xs font-semibold px-3 py-1 rounded-full ${
          isEnRoute ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'
        }`}>
          {isEnRoute ? 'Driver Active' : 'Waiting for Pickup'}
        </span>
      </div>

      <div className="relative w-full h-16 bg-slate-100 rounded-xl flex items-center px-4 overflow-hidden border border-slate-200">
        <div className="absolute inset-x-0 bottom-2 border-b-2 border-dashed border-slate-300" />
        <div className={`relative z-10 text-3xl transition-all duration-1000 ${
          isEnRoute ? 'animate-drive' : 'translate-x-2'
        }`}>
          🚚
        </div>
      </div>

      <div className="flex justify-between text-xs text-slate-500 font-medium mt-3">
        <span>Kitchen / Restaurant</span>
        <span>Customer Address</span>
      </div>
    </div>
  );
}