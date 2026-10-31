'use client';

import { availableTransitions, ACTION_LABEL } from '@/lib/booking';
import { transitionBooking } from '@/lib/actions';
import { useToast } from './Providers';

const CONFIRMATION_ACTIONS = new Set(['cancelled', 'declined']);

function getActionVariant(to) {
  if (CONFIRMATION_ACTIONS.has(to)) {
    return 'btn-ghost';
  }
  if (to === 'confirmed') {
    return 'btn-primary';
  }
  return '';
}

export default function BookingActions({ booking, user, small = true }) {
  const toast = useToast();
  const list = availableTransitions(booking, user);

  if (!list?.length) {
    return null;
  }

  const go = async (to) => {
    if (CONFIRMATION_ACTIONS.has(to)) {
      const confirmed = window.confirm(`${ACTION_LABEL[to]}? This cannot be undone.`);
      if (!confirmed) {
        return;
      }
    }

    try {
      const r = await transitionBooking(booking.id, to);
      const isOk = Boolean(r?.ok);
      const message = isOk ? `${ACTION_LABEL[to]}: done.` : (r?.error || 'Action failed.');
      
      toast(message, isOk ? 'ok' : 'error');
    } catch (err) {
      toast(err?.message || 'An unexpected error occurred.', 'error');
    }
  };

  return (
    <div className="row">
      {list.map((to) => {
        const variantClass = getActionVariant(to);
        const sizeClass = small ? 'btn-sm' : '';
        const btnClasses = ['btn', sizeClass, variantClass].filter(Boolean).join(' ');

        return (
          <button
            key={to}
            type="button"
            className={btnClasses}
            onClick={() => go(to)}
          >
            {ACTION_LABEL[to]}
          </button>
        );
      })}
    </div>
  );
}