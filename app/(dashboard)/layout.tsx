'use client';

import React from 'react';
import { AppLayout } from '@/components/layout/app-layout';
import { CollaborationProvider } from '@/context/collaboration.context';

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <CollaborationProvider>
      <AppLayout>{children}</AppLayout>
    </CollaborationProvider>
  );
}
