'use client';
import Image from 'next/image';
import { useState } from 'react';
export default function CarImage({ src, alt, priority = false, sizes = '(max-width:900px) 100vw, 400px' }) {
  const [broken, setBroken] = useState(false);
  // Remove unoptimized to enable Next.js image optimization for better performance
  return <Image src={broken || !src ? '/cars/car-02.jpg' : src} alt={alt} width={800} height={500} sizes={sizes} priority={priority} onError={() => setBroken(true)} />;
}
