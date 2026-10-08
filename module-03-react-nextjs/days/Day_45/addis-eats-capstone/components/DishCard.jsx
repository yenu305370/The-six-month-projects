'use client';

import Image from 'next/image';
import { formatETB } from '@/lib/formatters';

export default function DishCard({ dish, onAddToCart }) {
  return (
    <div className="group bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between transform hover:-translate-y-1">
      <div className="relative w-full h-52 bg-slate-100 overflow-hidden">
        <Image
          src={dish.imageUrl}
          alt={dish.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover group-hover:scale-105 transition-transform duration-500"
          priority={dish.isFeatured}
          quality={85}
        />
        <div className="absolute top-3 left-3 flex gap-2">
          <span className="bg-slate-900/80 backdrop-blur-md text-white text-xs font-extrabold px-3 py-1 rounded-full uppercase tracking-wider">
            {dish.category}
          </span>
          {dish.isFeatured && (
            <span className="bg-amber-500 text-white text-xs font-extrabold px-3 py-1 rounded-full uppercase tracking-wider shadow-md">
              Chef&apos;s Choice
            </span>
          )}
        </div>
        <div className="absolute bottom-3 right-3 bg-slate-900/90 backdrop-blur-md text-amber-400 text-xs font-bold px-2.5 py-1 rounded-lg flex items-center gap-1 shadow-md">
          <span>★</span> {dish.rating}
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex justify-between items-start mb-2">
            <h3 className="font-bold text-slate-900 text-lg group-hover:text-amber-600 transition-colors">
              {dish.name}
            </h3>
            <span className="font-extrabold text-amber-600 text-base">
              {formatETB(dish.price)}
            </span>
          </div>
          <p className="text-slate-500 text-xs leading-relaxed mb-4 line-clamp-2">
            {dish.description}
          </p>
        </div>

        <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
          <span className="text-xs font-medium text-slate-400">
            ⏱ {dish.prepTime}
          </span>
          <button
            onClick={() => onAddToCart?.(dish)}
            className="bg-slate-900 hover:bg-amber-500 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-all shadow-sm active:scale-95 flex items-center gap-2"
          >
            <span>+</span> Add to Order
          </button>
        </div>
      </div>
    </div>
  );
}