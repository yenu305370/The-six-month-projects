'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
export default function SubNav({ items, label }) {
  const path = usePathname();
  const active = items.filter((i) => path === i.href || path.startsWith(i.href + '/')).sort((a, b) => b.href.length - a.href.length)[0];
  return (<nav className="subnav" aria-label={label}><div className="container">{items.map((i) => <Link key={i.href} href={i.href} aria-current={active?.href === i.href ? 'page' : undefined}>{i.label}</Link>)}</div></nav>);
}
