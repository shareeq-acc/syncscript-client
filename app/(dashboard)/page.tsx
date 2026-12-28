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
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (isLoadingVaults) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Welcome back, {user.name?.split(' ')[0] || 'there'}
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Here&apos;s what&apos;s happening with your research vaults.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <Button asChild className="bg-primary text-primary-foreground border-2 border-foreground/20 shadow-[3px_3px_0_0_rgba(0,0,0,0.1)]">
          <Link href="/dashboard/vaults/new">
            <FolderKanban className="size-4" />
            New vault
          </Link>
        </Button>
        <Button variant="outline" asChild className="border-2 border-foreground/20">
          <Link href="/dashboard/files">
            <FileText className="size-4" />
            Upload files
          </Link>
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="border-2 border-border bg-card shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base font-semibold">Recent Vaults</CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/dashboard/vaults">View all</Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {recentVaults.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4">No vaults yet. Create your first vault above.</p>
              ) : (
                recentVaults.map((vault: Vault) => (
                  <Link
                    key={vault.id}
                    href={`/dashboard/vaults/${vault.id}`}
                    className="flex items-center gap-3 rounded-lg border-2 border-border/50 bg-background p-3 transition-colors hover:border-primary/30 hover:bg-accent/30"
                  >
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/20 text-primary">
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

        <Card className="border-2 border-border bg-card shadow-sm">
          <CardHeader>
            <CardTitle className="text-base font-semibold">Quick actions</CardTitle>
            <CardDescription>Get started with SyncScript</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Link
                href="/dashboard/vaults/new"
                className="flex items-start gap-3 rounded-lg p-3 transition-colors hover:bg-accent/30"
              >
                <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted">
                  <Activity className="size-4 text-muted-foreground" />
                </div>
                <div>
                  <p className="font-medium text-sm">Create a vault</p>
                  <p className="text-xs text-muted-foreground">Organize research by project</p>
                </div>
              </Link>
              <Link
                href="/dashboard/sources"
                className="flex items-start gap-3 rounded-lg p-3 transition-colors hover:bg-accent/30"
              >
                <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted">
                  <FileText className="size-4 text-muted-foreground" />
                </div>
                <div>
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
