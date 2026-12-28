'use client';

import { Fragment, useContext } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { Bell, FolderKanban, X } from 'lucide-react';

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { UserProfileDropdown } from '@/components/shared/user-profile-dropdown';
import { useAuthStore } from '@/store/auth.store';
import { CollaborationContext } from '@/context/collaboration.context';
import { Button } from '@/components/ui/button';

interface AppHeaderProps {
  /** When false, the sidebar toggle button is hidden. Default true. */
  showSidebarTrigger?: boolean;
}

export function AppHeader({ showSidebarTrigger = true }: AppHeaderProps = {}) {
  const pathname = usePathname();
  const { user } = useAuthStore();
  const collaboration = useContext(CollaborationContext);

  const generateBreadcrumbs = () => {
    const paths = pathname.split('/').filter(Boolean);
    const dashboardHref = pathname.startsWith('/dashboard') ? '/dashboard' : '/';
    const breadcrumbs = [{ label: 'Dashboard', href: dashboardHref }];

    if (paths.length === 0) {
      return breadcrumbs;
    }

    paths.forEach((path, index) => {
      const href = '/' + paths.slice(0, index + 1).join('/');
      const label = path.charAt(0).toUpperCase() + path.slice(1).replace(/-/g, ' ');
      breadcrumbs.push({ label, href });
    });

    return breadcrumbs;
  };

  const breadcrumbs = generateBreadcrumbs();

  const userProfile = {
    name: user?.name || 'User',
    email: user?.email || 'user@example.com',
    role: user?.role || 'USER',
    profilePicture: undefined,
  };

  return (
    <header className="sticky top-0 z-40 flex h-14 items-center gap-4 border-b border-border/50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-4 md:px-6">
      {showSidebarTrigger && <SidebarTrigger className="rounded-lg hover:bg-accent" />}
      <div className="hidden md:flex flex-1 items-center gap-4 min-w-0">
        <Breadcrumb>
          <BreadcrumbList>
            {breadcrumbs.map((crumb, index) => (
              <Fragment key={crumb.href}>
                <BreadcrumbItem>
                  {index === breadcrumbs.length - 1 ? (
                    <BreadcrumbPage className="font-medium">
                      {crumb.label}
                    </BreadcrumbPage>
                  ) : (
                    <BreadcrumbLink asChild>
                      <Link
                        href={crumb.href}
                        className="text-muted-foreground hover:text-foreground transition-colors"
                      >
                        {crumb.label}
                      </Link>
                    </BreadcrumbLink>
                  )}
                </BreadcrumbItem>
                {index < breadcrumbs.length - 1 && <BreadcrumbSeparator />}
              </Fragment>
            ))}
          </BreadcrumbList>
        </Breadcrumb>
      </div>
      <div className="flex flex-1 md:flex-none items-center justify-end gap-2">
        {collaboration && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="h-5 w-5" />
                {collaboration.notifications.length > 0 && (
                  <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-medium text-primary-foreground">
                    {collaboration.notifications.length > 9 ? '9+' : collaboration.notifications.length}
                  </span>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-72">
              {collaboration.notifications.length === 0 ? (
                <div className="px-2 py-4 text-center text-sm text-muted-foreground">
                  No notifications
                </div>
              ) : (
                collaboration.notifications.map((n) => (
                  <DropdownMenuItem key={n.id} asChild>
                    <Link
                      href={`/dashboard/vaults/${n.vaultId}`}
                      className="flex items-start gap-3 py-2"
                      onClick={() => collaboration.dismissNotification(n.id)}
                    >
                      <FolderKanban className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium">
                          Added to vault &quot;{n.vaultName}&quot;
                        </p>
                        <p className="text-xs text-muted-foreground">
                          by {n.addedByName}
                        </p>
                      </div>
                      <button
                        type="button"
                        className="shrink-0 rounded p-1 opacity-50 hover:opacity-100"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          collaboration.dismissNotification(n.id);
                        }}
                        aria-label="Dismiss"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </Link>
                  </DropdownMenuItem>
                ))
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
        <UserProfileDropdown user={userProfile} />
      </div>
    </header>
  );
}
