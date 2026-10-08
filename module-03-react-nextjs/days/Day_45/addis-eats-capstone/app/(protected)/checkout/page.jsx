import { requireAuth } from '@/lib/auth';
import { redirect } from 'next/navigation';

export const metadata = {
  title: 'Checkout | Addis Eats',
  description: 'Complete your food order.',
};

export default async function CheckoutPage() {
  try {
    await requireAuth();
  } catch {
    redirect('/signin?next=/checkout');
  }

  return (
    <main className="max-w-2xl mx-auto p-6 md:p-10">
      <h1 className="text-2xl font-extrabold text-slate-900 mb-4">Checkout</h1>
      <p className="text-slate-500 text-xs">Confirm your order details and delivery address.</p>
    </main>
  );
}