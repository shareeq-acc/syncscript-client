import { BookMarked } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal } from 'lucide-react';

interface SourceRowProps {
  id: string;
  title: string;
  url: string;
  type: string;
  vault?: string;
}

export function SourceRow({ id, title, url, type, vault }: SourceRowProps) {
  return (
    <div className="flex items-center justify-between gap-4 p-4 hover:bg-muted/30 transition-colors">
      <div className="flex items-start gap-3 min-w-0 flex-1">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <BookMarked className="size-5" />
        </div>
        <div className="min-w-0">
          <p className="font-medium truncate">{title}</p>
          <p className="text-sm text-muted-foreground truncate">{url}</p>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-xs text-muted-foreground">{type}</span>
            {vault && (
              <>
                <span className="text-xs text-muted-foreground">·</span>
                <span className="text-xs text-muted-foreground">{vault}</span>
              </>
            )}
          </div>
        </div>
      </div>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="shrink-0">
            <MoreHorizontal className="size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem>Edit</DropdownMenuItem>
          <DropdownMenuItem className="text-destructive">Remove</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
