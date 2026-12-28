'use client';

import { useState } from 'react';
import { Loader2, X, FileText } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { FileDropzone } from '@/components/ui/file-dropzone';
import { toast } from 'sonner';

interface UploadFileDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpload: (file: File) => void;
  isLoading?: boolean;
}

export function UploadFileDialog({
  open,
  onOpenChange,
  onUpload,
  isLoading,
}: UploadFileDialogProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
  const PDF_ACCEPT = 'application/pdf,.pdf';

  const handleReset = () => {
    setSelectedFile(null);
  };

  const handleUpload = () => {
    if (selectedFile) {
      onUpload(selectedFile);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(open) => {
        onOpenChange(open);
        if (!open) handleReset();
      }}
    >
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Upload File</DialogTitle>
          <DialogDescription>
            Upload a PDF or document to this vault
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <FileDropzone
            accept={PDF_ACCEPT}
            maxSize={MAX_FILE_SIZE}
            multiple={false}
            onFilesSelected={(files) => setSelectedFile(files[0] ?? null)}
            onRejected={(rejected) => {
              rejected.forEach(({ file, reason }) => {
                toast.error(`${file.name}: ${reason}`);
              });
            }}
          />

          {selectedFile && (
            <div className="space-y-2 pt-2 border-t border-border">
              <p className="text-sm font-medium">Selected file</p>
              <div className="flex items-center justify-between gap-2 rounded-lg border-2 border-border bg-muted/20 px-3 py-2 text-sm">
                <span className="flex items-center gap-2 min-w-0">
                  <FileText className="size-4 shrink-0 text-muted-foreground" />
                  <span className="truncate">{selectedFile.name}</span>
                </span>
                <span className="flex items-center gap-2 shrink-0">
                  <span className="text-xs text-muted-foreground">
                    {(selectedFile.size / 1024).toFixed(1)} KB
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0"
                    onClick={() => setSelectedFile(null)}
                    aria-label="Remove file"
                    disabled={isLoading}
                  >
                    <X className="size-4" />
                  </Button>
                </span>
              </div>
              <Button
                className="w-full sm:w-auto gap-2"
                disabled={!selectedFile || isLoading}
                onClick={handleUpload}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  'Upload to vault'
                )}
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
