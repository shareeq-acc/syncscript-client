'use client';

import React from 'react';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import { AppSidebar } from './app-sidebar';
import { AppHeader } from './app-header';
import { EmailVerificationAlert } from '@/components/shared/email-verification-alert';
import { useAuthStore } from '@/store/auth.store';

interface AppLayoutProps {
  children: React.ReactNode;
  /** When false, sidebar is hidden (e.g. for dashboard). Default true. */
  sidebar?: boolean;
}

export function AppLayout({ children, sidebar = true }: AppLayoutProps) {
  const { user } = useAuthStore();

  const mainContent = (
    <>
      <AppHeader showSidebarTrigger={sidebar} />
      <main
        className="flex flex-1 flex-col gap-6 p-4 md:p-6 overflow-auto relative"
        style={{
          backgroundImage: 'radial-gradient(circle at center, #E5E3E0 1.5px, transparent 1.5px)',
          backgroundSize: '24px 24px',
        }}
      >
        {user && !user.isEmailVerified && (
          <EmailVerificationAlert email={user.email} />
        )}
        {children}
      </main>
    </>
  );

  if (!sidebar) {
    return (
      <div className="flex flex-col min-h-screen w-full">
        {mainContent}
      </div>
    );
  }

  return (
    <SidebarProvider defaultOpen={true}>
      <AppSidebar />
      <SidebarInset>
        {mainContent}
      </SidebarInset>
    </SidebarProvider>
  );
}
