'use client';

import { MessageSquare, Edit2, Trash2, FileText, MoreVertical } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Annotation } from '@/API/annotation.api';
import { formatDistanceToNow } from 'date-fns';

interface AnnotationCardProps {
  annotation: Annotation;
  onEdit?: (annotation: Annotation) => void;
  onDelete?: (annotationId: string) => void;
  onView?: (annotation: Annotation) => void;
}

export function AnnotationCard({ annotation, onEdit, onDelete, onView }: AnnotationCardProps) {
  // Get first line or first 60 characters as preview
  const preview = annotation.contentMarkdown.split('\n')[0].substring(0, 60);
  const hasMore = annotation.contentMarkdown.length > 60 || annotation.contentMarkdown.includes('\n');

  const handleClick = () => {
    if (onEdit) {
      onEdit(annotation);
    } else if (onView) {
      onView(annotation);
    }
  };

  return (
    <Card className="group border-2 border-border hover:border-primary/30 transition-all duration-200 hover:shadow-md cursor-pointer"
      onClick={handleClick}
    >
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0 flex-1">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary group-hover:bg-primary/20 transition-colors">
              <MessageSquare className="size-4" />
            </div>
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-medium text-sm">{annotation.author.name}</span>
                <span className="text-xs text-muted-foreground">
                  {formatDistanceToNow(new Date(annotation.createdAt), { addSuffix: true })}
                </span>
                {annotation.version > 1 && (
                  <span className="text-xs px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                    v{annotation.version}
                  </span>
                )}
              </div>
              <p className="text-sm text-muted-foreground line-clamp-1">
                {preview}{hasMore && '...'}
              </p>
              {(annotation.pageReference || annotation.sectionReference) && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <FileText className="size-3" />
                  {annotation.pageReference && <span>Page {annotation.pageReference}</span>}
                  {annotation.pageReference && annotation.sectionReference && <span>·</span>}
                  {annotation.sectionReference && <span>{annotation.sectionReference}</span>}
                </div>
              )}
            </div>
          </div>
          {(onEdit || onDelete) && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-8 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <MoreVertical className="size-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {onEdit && (
                  <DropdownMenuItem onClick={(e) => {
                    e.stopPropagation();
                    onEdit(annotation);
                  }}>
                    <Edit2 className="size-4 mr-2" />
                    Edit
                  </DropdownMenuItem>
                )}
                {onDelete && (
                  <DropdownMenuItem
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(annotation.id);
                    }}
                    className="text-destructive focus:text-destructive"
                  >
                    <Trash2 className="size-4 mr-2" />
                    Delete
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
    </Card>
  );
}
