'use client';

import Link from 'next/link';
import { FolderKanban, FileText, Users, ArrowRight } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface VaultCardProps {
  id: string;
  name: string;
  description?: string;
  filesCount?: number;
  membersCount?: number;
}

export function VaultCard({
  id,
  name,
  description,
  filesCount = 0,
  membersCount = 0,
}: VaultCardProps) {
  return (
    <Link
      href={`/dashboard/vaults/${id}`}
      className="group block focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 rounded-2xl"
    >
      <Card
        className={cn(
          'h-full overflow-hidden rounded-2xl border-2 border-border bg-card',
          'transition-all duration-200 ease-out',
          'hover:border-primary/35 hover:shadow-lg hover:shadow-primary/5 hover:-translate-y-0.5'
        )}
      >
        <CardContent className="p-0">
          {/* Accent bar */}
          <div className="h-1 w-full bg-gradient-to-r from-primary/50 to-primary/20 transition-opacity group-hover:from-primary/70 group-hover:to-primary/30" />

          <div className="relative p-5">
            <div className="flex items-start gap-4">
              <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/15 transition-colors group-hover:bg-primary/15 group-hover:ring-primary/25">
                <FolderKanban className="size-7" />
              </div>
              <div className="min-w-0 flex-1 pr-10">
                <h3 className="font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                  {name}
                </h3>
                {description ? (
                  <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                    {description}
                  </p>
                ) : (
                  <p className="mt-1 text-sm text-muted-foreground italic">
                    No description
                  </p>
                )}
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-muted/80 px-2.5 py-1 text-xs font-medium text-muted-foreground">
                    <FileText className="size-3.5" />
                    {filesCount} {filesCount === 1 ? 'file' : 'files'}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-muted/80 px-2.5 py-1 text-xs font-medium text-muted-foreground">
                    <Users className="size-3.5" />
                    {membersCount} {membersCount === 1 ? 'member' : 'members'}
                  </span>
                </div>
              </div>
            </div>
            <div className="absolute right-5 top-5 flex size-8 items-center justify-center rounded-full bg-primary/10 text-primary opacity-0 transition-all group-hover:opacity-100 group-focus-within:opacity-100">
              <ArrowRight className="size-4" />
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
