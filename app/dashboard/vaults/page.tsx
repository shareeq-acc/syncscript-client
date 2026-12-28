'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { FolderKanban, Plus, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { VaultCard } from '@/components/vault/vault-card';
import { getVaults, Vault } from '@/API/vault.api';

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
      <div className="space-y-8">
        <div className="h-28 animate-pulse rounded-2xl bg-muted/40" />
        <div className="flex gap-4">
          <div className="h-11 flex-1 max-w-md animate-pulse rounded-xl bg-muted/40" />
          <div className="h-11 w-32 animate-pulse rounded-xl bg-muted/40" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-40 animate-pulse rounded-2xl bg-muted/30" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl border border-border/60 bg-gradient-to-br from-card via-card to-primary/[0.04] px-6 py-8 shadow-sm sm:px-8 sm:py-10">
        <div className="relative z-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Research
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Vaults
            </h1>
            <p className="max-w-lg text-sm text-muted-foreground sm:text-base">
              Organize your research in collaborative vaults. Keep sources, annotations, and your team in one place.
            </p>
          </div>
          <Button
            asChild
            size="lg"
            className="shrink-0 gap-2 rounded-xl bg-primary px-6 text-primary-foreground shadow-[4px_4px_0_0_rgba(0,0,0,0.08)] transition-[transform,box-shadow] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0_0_rgba(0,0,0,0.08)] border-2 border-foreground/10"
          >
            <Link href="/dashboard/vaults/new">
              <Plus className="size-5" />
              New vault
            </Link>
          </Button>
        </div>
      </section>

      {/* Toolbar */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-md">
          <Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground pointer-events-none" aria-hidden />
          <Input
            placeholder="Search vaults by name or description…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-11 rounded-xl border-2 border-border bg-background pl-11 text-sm placeholder:text-muted-foreground focus-visible:border-primary/50 focus-visible:ring-2 focus-visible:ring-primary/15"
            aria-label="Search vaults"
          />
        </div>
        {filteredVaults.length > 0 && (
          <p className="text-sm text-muted-foreground tabular-nums">
            {filteredVaults.length} {filteredVaults.length === 1 ? 'vault' : 'vaults'}
          </p>
        )}
      </section>

      {/* Content */}
      {filteredVaults.length === 0 ? (
        <section className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-muted/5 px-6 py-20 text-center sm:py-24">
          <div className="flex size-20 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-2 ring-primary/10">
            <FolderKanban className="size-10" />
          </div>
          <h2 className="mt-6 text-xl font-semibold text-foreground">
            {search ? 'No vaults match your search' : 'No vaults yet'}
          </h2>
          <p className="mt-2 max-w-sm text-sm text-muted-foreground">
            {search
              ? 'Try a different search term or clear the search to see all vaults.'
              : 'Create your first vault to start organizing research and collaborating with others.'}
          </p>
          {!search && (
            <Button
              asChild
              size="lg"
              className="mt-8 gap-2 rounded-xl bg-primary text-primary-foreground border-2 border-foreground/10 shadow-[4px_4px_0_0_rgba(0,0,0,0.08)]"
            >
              <Link href="/dashboard/vaults/new">
                <Plus className="size-5" />
                Create your first vault
              </Link>
            </Button>
          )}
        </section>
      ) : (
        <section className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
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
        </section>
      )}
    </div>
  );
}
