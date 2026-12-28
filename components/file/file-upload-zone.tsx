'use client';

import { FileDropzone } from '@/components/ui/file-dropzone';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface FileUploadZoneProps {
  onFilesSelected?: (files: File[]) => void;
  maxSize?: number;
  title?: string;
  description?: string;
}

export function FileUploadZone({
  onFilesSelected,
  maxSize = 10 * 1024 * 1024,
  title = 'Upload files',
  description = 'Drag and drop or click to select. Max 10MB per file.',
}: FileUploadZoneProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
        <p className="text-sm text-muted-foreground">{description}</p>
      </CardHeader>
      <CardContent>
        <FileDropzone
          onFilesSelected={onFilesSelected}
          maxSize={maxSize}
        />
      </CardContent>
    </Card>
  );
}
