'use client';

import * as React from 'react';
import { Upload } from 'lucide-react';
import { cn } from '@/lib/utils';

export type RejectedFile = { file: File; reason: string };

interface FileDropzoneProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onDrop'> {
  onFilesSelected?: (files: File[]) => void;
  onRejected?: (rejected: RejectedFile[]) => void;
  accept?: string;
  maxSize?: number;
  /** When false, only one file is allowed (single selection). Default true. */
  multiple?: boolean;
  disabled?: boolean;
  isDragging?: boolean;
}

function fileMatchesAccept(file: File, accept: string): boolean {
  const parts = accept.split(',').map((s) => s.trim().toLowerCase());
  return parts.some((part) => {
    if (part.startsWith('.')) return file.name.toLowerCase().endsWith(part);
    return file.type.toLowerCase() === part;
  });
}

function FileDropzone({
  onFilesSelected,
  onRejected,
  accept,
  maxSize,
  multiple = true,
  disabled = false,
  className,
  children,
  ...props
}: FileDropzoneProps) {
  const [isDragging, setIsDragging] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const handleDragOver = React.useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (!disabled) setIsDragging(true);
    },
    [disabled]
  );

  const handleDragLeave = React.useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);
    },
    []
  );

  const processFiles = React.useCallback(
    (files: FileList | null) => {
      if (!files || files.length === 0) return;
      const fileArray = Array.from(files);
      const accepted: File[] = [];
      const rejected: RejectedFile[] = [];

      for (let i = 0; i < fileArray.length; i++) {
        const file = fileArray[i];
        if (!multiple && i >= 1) {
          rejected.push({ file, reason: 'Only one file is allowed.' });
          continue;
        }
        if (accept && !fileMatchesAccept(file, accept)) {
          if (accept.includes('pdf')) {
            rejected.push({ file, reason: 'Only PDF files are allowed.' });
          } else {
            rejected.push({ file, reason: 'File type not allowed.' });
          }
          continue;
        }
        if (maxSize != null && file.size > maxSize) {
          rejected.push({
            file,
            reason: `File exceeds maximum size (${(maxSize / 1024 / 1024).toFixed(1)}MB).`,
          });
          continue;
        }
        accepted.push(file);
      }

      if (multiple && accepted.length > 1) {
        onFilesSelected?.(accepted);
      } else if (accepted.length > 0) {
        onFilesSelected?.([accepted[0]]);
      }
      if (rejected.length > 0) onRejected?.(rejected);
    },
    [onFilesSelected, onRejected, maxSize, accept, multiple]
  );

  const handleDrop = React.useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);
      if (!disabled) processFiles(e.dataTransfer.files);
    },
    [disabled, processFiles]
  );

  const handleInputChange = React.useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      processFiles(e.target.files);
      e.target.value = '';
    },
    [processFiles]
  );

  const triggerInput = () => {
    if (!disabled && inputRef.current) inputRef.current.click();
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={triggerInput}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          triggerInput();
        }
      }}
      className={cn(
        'relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-muted/20 py-10 px-6 transition-colors cursor-pointer',
        'hover:border-primary/50 hover:bg-muted/30',
        isDragging && 'border-primary bg-primary/5',
        disabled && 'pointer-events-none opacity-50',
        className
      )}
      {...props}
    >
      <input
        ref={inputRef}
        type="file"
        className="sr-only"
        accept={accept}
        multiple={multiple}
        onChange={handleInputChange}
        disabled={disabled}
      />
      {children ?? (
        <>
          <div className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground mb-4">
            <Upload className="size-6" />
          </div>
          <p className="text-sm font-medium text-foreground">
            {isDragging ? 'Drop files here' : 'Drag and drop files here'}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            or click to browse{accept?.includes('pdf') ? ' (PDF only)' : ''}
            {!multiple ? ' — one file only' : ''}
          </p>
          {maxSize != null && (
            <p className="mt-2 text-xs text-muted-foreground">
              Max file size: {(maxSize / 1024 / 1024).toFixed(1)}MB
            </p>
          )}
        </>
      )}
    </div>
  );
}

export { FileDropzone };
