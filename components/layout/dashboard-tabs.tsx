'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { sidebarNavItems } from '@/lib/navigation';
import { useAuthStore } from '@/store/auth.store';
import { UserRole } from '@/lib/enums';

export function DashboardTabs() {
  const pathname = usePathname();
  const { user } = useAuthStore();

  const filteredNavItems = sidebarNavItems.filter((item) =>
    item.role?.includes(user?.role as UserRole)
  );

  if (!pathname.startsWith('/dashboard')) return null;

  return (
    <nav
      className="flex w-full border-b border-border/50 bg-background/80 pb-4 -mb-2"
      aria-label="Dashboard navigation"
    >
      <div className="flex gap-1 rounded-xl border-2 border-border bg-muted/30 p-1 overflow-x-auto">
        {filteredNavItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            pathname === item.url ||
            (item.url !== '/dashboard' && pathname.startsWith(item.url));
          return (
            <Link
              key={item.url}
              href={item.url}
              className={cn(
                'inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors',
                isActive
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground hover:bg-background/50'
              )}
            >
              <Icon className="size-4 shrink-0" />
              <span>{item.title}</span>
              {item.badge && (
                <span className="text-xs font-medium text-muted-foreground">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
