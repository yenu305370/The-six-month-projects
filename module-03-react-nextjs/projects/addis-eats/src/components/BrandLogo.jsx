import { UtensilsCrossed } from 'lucide-react';

export default function BrandLogo({ compact = false, light = false }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange text-white shadow-sm">
        <UtensilsCrossed className="h-4 w-4" />
      </span>
      {!compact && <span className={`text-base font-black tracking-tight ${light ? 'text-white' : 'text-ink'}`}>Addis Eats</span>}
    </span>
  );
}
