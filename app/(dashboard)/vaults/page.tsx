'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { FolderKanban, Plus, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { EmptyState } from '@/components/ui/empty-state';
import { VaultCard } from '@/components/vault/vault-card';
import { getVaults, type Vault } from '@/API/vault.api';
import { Loader2 } from 'lucide-react';

export default function VaultsPage() {
  const [search, setSearch] = useState('');

  const { data: vaults = [], isLoading } = useQuery({
    queryKey: ['vaults'],
    queryFn: async () => {
      const res = await getVaults();
      if (!res.success) throw new Error(res.response as string);
      return res.response;
    },
  });

  const filteredVaults = vaults.filter(
    (v: Vault) =>
      v.name.toLowerCase().includes(search.toLowerCase()) ||
      v.description?.toLowerCase().includes(search.toLowerCase())
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Vaults</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Organize your research in collaborative vaults
          </p>
        </div>
        <Button asChild className="bg-primary text-primary-foreground border-2 border-foreground/20 shadow-[3px_3px_0_0_rgba(0,0,0,0.1)]">
          <Link href="/dashboard/vaults/new">
            <Plus className="size-4" />
            New vault
          </Link>
        </Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
        <Input
          placeholder="Search vaults..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9 border-2"
        />
      </div>

      {filteredVaults.length === 0 && (
        <EmptyState
          icon={<FolderKanban className="size-6" />}
          title={search ? 'No vaults found' : 'No vaults yet'}
          description={search ? 'Try a different search term' : 'Create your first vault to start organizing research'}
          action={search ? undefined : <Button asChild><Link href="/dashboard/vaults/new"><Plus className="size-4" />Create vault</Link></Button>}
        />
      )}
      {filteredVaults.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredVaults.map((vault: Vault) => (
            <VaultCard
              key={vault.id}
              id={vault.id}
              name={vault.name}
              description={vault.description ?? undefined}
              filesCount={vault._count.files}
              membersCount={vault._count.members}
            />
          ))}
        </div>
      )}
    </div>
  );
}
