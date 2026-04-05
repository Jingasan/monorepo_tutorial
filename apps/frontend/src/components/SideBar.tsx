'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Building2, Users, User } from 'lucide-react';

const navItems = [
  { href: '/companies', label: '企業', icon: Building2 },
  { href: '/departments', label: '部門', icon: Users },
  { href: '/members', label: '従業員', icon: User },
];

export function SideBar() {
  const pathname = usePathname();

  return (
    <nav className="w-48 border-r h-full bg-background flex flex-col py-4">
      {navItems.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          className={cn(
            'flex items-center gap-3 px-4 py-2 text-sm transition-colors hover:bg-accent hover:text-accent-foreground',
            pathname.startsWith(href) && 'bg-accent text-accent-foreground font-medium'
          )}
        >
          <Icon className="h-4 w-4" />
          {label}
        </Link>
      ))}
    </nav>
  );
}
