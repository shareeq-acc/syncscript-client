'use client';

import { useAuthStore } from '@/store/auth.store';
import { useQuery } from '@tanstack/react-query';
import { Loader2, FolderKanban, FileText, Activity } from 'lucide-react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { getVaults, type Vault } from '@/API/vault.api';
import { formatDistanceToNow } from 'date-fns';

export default function DashboardPage() {
  const { user } = useAuthStore();

  const { data: vaultsData, isLoading: isLoadingVaults } = useQuery({
    queryKey: ['vaults'],
    queryFn: async () => {
      const res = await getVaults();
      if (!res.success) throw new Error(res.response as string);
      return res.response;
    },
    enabled: !!user,
  });

  const vaults = vaultsData ?? [];
  const recentVaults = vaults.slice(0, 3);

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[320px] gap-4">
        <Loader2 className="size-10 animate-spin text-primary" aria-hidden />
        <p className="text-sm text-muted-foreground">Loading…</p>
      </div>
    );
  }

  if (isLoadingVaults) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[320px] gap-4">
        <Loader2 className="size-10 animate-spin text-primary" aria-hidden />
        <p className="text-sm text-muted-foreground">Loading dashboard…</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <header className="space-y-1">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Overview
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Welcome back, {user.name?.split(' ')[0] || 'there'}
        </h1>
        <p className="max-w-md text-sm text-muted-foreground">
          Here&apos;s what&apos;s happening with your research vaults.
        </p>
      </header>

      <div className="flex flex-wrap gap-3">
        <Button
          asChild
          size="lg"
          className="shrink-0 bg-primary text-primary-foreground border-2 border-foreground/15 shadow-[3px_3px_0_0_rgba(0,0,0,0.08)] transition-[transform,box-shadow] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[1px_1px_0_0_rgba(0,0,0,0.08)]"
        >
          <Link href="/dashboard/vaults/new" className="gap-2">
            <FolderKanban className="size-4" />
            New vault
          </Link>
        </Button>
        <Button variant="outline" asChild size="lg" className="border-2 border-foreground/15">
          <Link href="/dashboard/files" className="gap-2">
            <FileText className="size-4" />
            Upload files
          </Link>
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="rounded-xl border-2 border-border bg-card shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <CardTitle className="text-base font-semibold">Recent Vaults</CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/dashboard/vaults">View all</Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {recentVaults.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4">
                  No vaults yet. Create your first vault above.
                </p>
              ) : (
                recentVaults.map((vault: Vault) => (
                  <Link
                    key={vault.id}
                    href={`/dashboard/vaults/${vault.id}`}
                    className="flex items-center gap-3 rounded-xl border-2 border-border bg-background p-3.5 transition-all hover:border-primary/30 hover:bg-accent/20 hover:shadow-sm"
                  >
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary ring-1 ring-primary/10">
                      <FolderKanban className="size-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-sm truncate">{vault.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {vault._count.files} files · {formatDistanceToNow(new Date(vault.updatedAt), { addSuffix: true })}
                      </p>
                    </div>
                  </Link>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-xl border-2 border-border bg-card shadow-sm">
          <CardHeader>
            <CardTitle className="text-base font-semibold">Quick actions</CardTitle>
            <CardDescription>Get started with SyncScript</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Link
                href="/dashboard/vaults/new"
                className="flex items-start gap-3 rounded-xl p-3.5 transition-all hover:bg-accent/20 border-2 border-transparent hover:border-primary/20"
              >
                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary ring-1 ring-primary/10">
                  <Activity className="size-4" />
                </div>
                <div className="min-w-0">
                  <p className="font-medium text-sm">Create a vault</p>
                  <p className="text-xs text-muted-foreground">Organize research by project</p>
                </div>
              </Link>
              <Link
                href="/dashboard/sources"
                className="flex items-start gap-3 rounded-xl p-3.5 transition-all hover:bg-accent/20 border-2 border-transparent hover:border-primary/20"
              >
                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary ring-1 ring-primary/10">
                  <FileText className="size-4" />
                </div>
                <div className="min-w-0">
                  <p className="font-medium text-sm">Add sources</p>
                  <p className="text-xs text-muted-foreground">Papers, articles, datasets</p>
                </div>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
