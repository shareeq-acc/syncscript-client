'use client';

import React from 'react';
import { AppLayout } from '@/components/layout/app-layout';
import { CollaborationProvider } from '@/context/collaboration.context';
import { DashboardTabs } from '@/components/layout/dashboard-tabs';

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <CollaborationProvider>
      <AppLayout sidebar={false}>
        <DashboardTabs />
        {children}
      </AppLayout>
    </CollaborationProvider>
  );
}
