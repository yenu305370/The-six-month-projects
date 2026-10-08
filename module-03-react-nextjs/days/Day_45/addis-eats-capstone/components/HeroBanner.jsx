import Image from 'next/image';

export default function HeroBanner() {
  return (
    <div className="relative w-full h-64 md:h-80 rounded-3xl overflow-hidden mb-8 shadow-md">
      <Image
        src="/images/HeroBanner.jpg"
        alt="Authentic Ethiopian Cuisine Header"
        fill
        priority
        className="object-cover"
        sizes="100vw"
        placeholder="blur"
        blurDataURL="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiB2aWV3Qm94PSIwIDAgMTAwIDEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjNmMTRlNCIvPjwvc3ZnPg=="
      />
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/40 to-transparent flex items-center justify-center p-6">
        <h1 className="text-white text-3xl md:text-5xl font-extrabold text-center drop-shadow-md">
          Authentic Addis Eats Cuisine Delivered Fast
        </h1>
      </div>
    </div>
  );
}