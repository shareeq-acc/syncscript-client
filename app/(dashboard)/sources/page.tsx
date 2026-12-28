'use client';

import { useState } from 'react';
import { useQuery, useQueries } from '@tanstack/react-query';
import { BookMarked, Search, MoreHorizontal, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { EmptyState } from '@/components/ui/empty-state';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { getVaults, type Vault } from '@/API/vault.api';
import { getSources } from '@/API/source.api';
import type { Source } from '@/API/source.api';

type SourceWithVault = Source & { vaultName: string; vaultId: string };

export default function SourcesPage() {
  const [search, setSearch] = useState('');

  const { data: vaults = [] } = useQuery({
    queryKey: ['vaults'],
    queryFn: async () => {
      const res = await getVaults();
      if (!res.success) throw new Error(res.response as string);
      return res.response;
    },
  });

  const sourceQueries = useQueries({
    queries: (vaults ?? []).map((v: Vault) => ({
      queryKey: ['sources', v.id],
      queryFn: async (): Promise<{ vaultName: string; vaultId: string; sources: Source[] }> => {
        const res = await getSources(v.id);
        if (!res.success) throw new Error(res.response as string);
        return { vaultName: v.name, vaultId: v.id, sources: res.response.sources };
      },
    })),
  });

  const allSources: SourceWithVault[] = sourceQueries
    .filter((q): q is typeof q & { data: { vaultName: string; vaultId: string; sources: Source[] } } => !!q.data)
    .flatMap((q) =>
      (q.data.sources ?? []).map((s: Source) => ({
        ...s,
        vaultName: q.data.vaultName,
        vaultId: q.data.vaultId,
      }))
    );

  const filteredSources = allSources.filter(
    (s) =>
      s.title.toLowerCase().includes(search.toLowerCase()) ||
      (s.sourceType ?? '').toLowerCase().includes(search.toLowerCase()) ||
      s.vaultName.toLowerCase().includes(search.toLowerCase())
  );

  const isLoading = sourceQueries.some((q) => q.isLoading) && (vaults?.length ?? 0) > 0;

  if (isLoading && vaults.length > 0) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Sources</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Manage references and citations across your research
        </p>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
        <Input
          placeholder="Search sources..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9 border-2"
        />
      </div>

      {filteredSources.length === 0 ? (
        <EmptyState
          icon={<BookMarked className="size-6" />}
          title={search ? 'No sources found' : 'No sources yet'}
          description={
            search
              ? 'Try a different search term'
              : 'Add sources from your vaults to build your reference library'
          }
          action={!search && <Button asChild><Link href="/dashboard/vaults">Go to vaults</Link></Button>}
        />
      ) : (
        <Card className="border-2 border-border">
          <CardContent className="p-0">
            <div className="divide-y divide-border">
              {filteredSources.map((source) => (
                <div
                  key={source.id}
                  className="flex items-center justify-between gap-4 p-4 hover:bg-accent/30 transition-colors group"
                >
                  <Link
                    href={`/dashboard/vaults/${source.vaultId}/sources/${source.id}`}
                    className="flex items-start gap-3 min-w-0 flex-1 text-left"
                  >
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/20 text-primary group-hover:bg-primary/30 transition-colors">
                      <BookMarked className="size-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium truncate">{source.title}</p>
                      <p className="text-sm text-muted-foreground truncate">
                        {source.externalUrl ?? source.publication ?? '-'}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-muted-foreground">{source.sourceType ?? 'PDF'}</span>
                        <span className="text-xs text-muted-foreground">·</span>
                        <span className="text-xs text-muted-foreground">{source.vaultName}</span>
                      </div>
                    </div>
                  </Link>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="shrink-0">
                        <MoreHorizontal className="size-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem asChild>
                        <Link href={`/dashboard/vaults/${source.vaultId}/sources/${source.id}`}>View details</Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link href={`/dashboard/vaults/${source.vaultId}`}>View in vault</Link>
                      </DropdownMenuItem>
                      {source.file?.fileUrl && (
                        <DropdownMenuItem onClick={() => window.open(source.file!.fileUrl, '_blank')}>
                          Open PDF in new tab
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
