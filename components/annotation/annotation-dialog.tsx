'use client';

import { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Annotation } from '@/API/annotation.api';

interface AnnotationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: {
    contentMarkdown: string;
    pageReference?: number;
    sectionReference?: string;
  }) => void;
  isLoading?: boolean;
  annotation?: Annotation | null;
}

export function AnnotationDialog({
  open,
  onOpenChange,
  onSubmit,
  isLoading,
  annotation,
}: AnnotationDialogProps) {
  const [contentMarkdown, setContentMarkdown] = useState('');
  const [pageReference, setPageReference] = useState('');
  const [sectionReference, setSectionReference] = useState('');

  useEffect(() => {
    if (annotation) {
      setContentMarkdown(annotation.contentMarkdown);
      setPageReference(annotation.pageReference?.toString() || '');
      setSectionReference(annotation.sectionReference || '');
    } else {
      setContentMarkdown('');
      setPageReference('');
      setSectionReference('');
    }
  }, [annotation, open]);

  const handleSubmit = () => {
    if (!contentMarkdown.trim()) return;

    onSubmit({
      contentMarkdown: contentMarkdown.trim(),
      pageReference: pageReference ? parseInt(pageReference) : undefined,
      sectionReference: sectionReference.trim() || undefined,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{annotation ? 'Edit Annotation' : 'Add Annotation'}</DialogTitle>
          <DialogDescription>
            {annotation
              ? 'Update your note or highlight on this source'
              : 'Add a note or highlight to this source'}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="content">Content</Label>
            <Textarea
              id="content"
              placeholder="Write your annotation here... (Markdown supported)"
              value={contentMarkdown}
              onChange={(e) => setContentMarkdown(e.target.value)}
              className="min-h-[150px] border-2 resize-none"
              disabled={isLoading}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="page">Page Reference</Label>
              <Input
                id="page"
                type="number"
                min="1"
                placeholder="e.g., 42"
                value={pageReference}
                onChange={(e) => setPageReference(e.target.value)}
                className="border-2"
                disabled={isLoading}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="section">Section Reference</Label>
              <Input
                id="section"
                placeholder="e.g., Chapter 3"
                value={sectionReference}
                onChange={(e) => setSectionReference(e.target.value)}
                className="border-2"
                disabled={isLoading}
              />
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!contentMarkdown.trim() || isLoading}
            className="gap-2"
          >
            {isLoading && <Loader2 className="size-4 animate-spin" />}
            {annotation ? 'Update' : 'Add'} Annotation
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
