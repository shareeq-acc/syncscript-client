'use client';

import { FileUp, Link2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

interface SourceTypeSelectorProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectFile: () => void;
  onSelectExternal: () => void;
}

export function SourceTypeSelector({
  open,
  onOpenChange,
  onSelectFile,
  onSelectExternal,
}: SourceTypeSelectorProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add Source</DialogTitle>
          <DialogDescription>
            Choose how you'd like to add a source to this vault
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-3 py-4">
          <Button
            variant="outline"
            className="h-auto flex-col gap-3 p-6 border-2 hover:border-primary hover:bg-accent/50 transition-all"
            onClick={() => {
              onSelectFile();
              onOpenChange(false);
            }}
          >
            <div className="flex size-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <FileUp className="size-6" />
            </div>
            <div className="text-center">
              <p className="font-semibold">Upload File</p>
              <p className="text-xs text-muted-foreground mt-1">
                Upload a PDF or document from your computer
              </p>
            </div>
          </Button>

          <Button
            variant="outline"
            className="h-auto flex-col gap-3 p-6 border-2 hover:border-primary hover:bg-accent/50 transition-all"
            onClick={() => {
              onSelectExternal();
              onOpenChange(false);
            }}
          >
            <div className="flex size-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Link2 className="size-6" />
            </div>
            <div className="text-center">
              <p className="font-semibold">External Source</p>
              <p className="text-xs text-muted-foreground mt-1">
                Add a reference without uploading a file
              </p>
            </div>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
