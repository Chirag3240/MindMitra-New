// components/NavBar.tsx
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { NotebookPen, LayoutDashboard, MessageCircle } from 'lucide-react';

const links = [
  { href: '/journal', label: 'Journal', icon: NotebookPen },
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/companion', label: 'Mitra', icon: MessageCircle },
];

export default function NavBar() {
  const pathname = usePathname();

  return (
    <nav className="sticky top-0 z-40 backdrop-blur-md bg-ink/80 border-b border-white/10">
      <div className="max-w-5xl mx-auto px-5 py-3 flex items-center justify-between">
        <Link href="/dashboard" className="font-display text-xl text-paper italic focus-ring rounded">
          MindMitra
        </Link>
        <div className="flex gap-1">
          {links.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-full text-sm font-medium transition-colors focus-ring ${
                  active
                    ? 'bg-sage text-ink'
                    : 'text-paper/70 hover:text-paper hover:bg-white/5'
                }`}
              >
                <Icon size={16} />
                <span className="hidden sm:inline">{label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
