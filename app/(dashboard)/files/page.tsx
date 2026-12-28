'use client';

import { useState } from 'react';
import { FileText, Upload } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileDropzone } from '@/components/ui/file-dropzone';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';

export default function FilesPage() {
  const [uploads, setUploads] = useState<{ id: string; name: string; progress: number }[]>([]);

  const handleFilesSelected = (files: File[]) => {
    const newUploads = files.map((file, i) => ({
      id: `upload-${Date.now()}-${i}`,
      name: file.name,
      progress: 0,
    }));
    setUploads((prev) => [...prev, ...newUploads]);

    // Simulate progress
    newUploads.forEach((upload, i) => {
      const id = upload.id;
      let progress = 0;
      const interval = setInterval(() => {
        progress += Math.random() * 20 + 10;
        if (progress >= 100) {
          progress = 100;
          clearInterval(interval);
        }
        setUploads((prev) =>
          prev.map((u) => (u.id === id ? { ...u, progress } : u))
        );
      }, 200);
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Files</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Upload and manage research files across all vaults
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Upload files</CardTitle>
          <p className="text-sm text-muted-foreground">
            Drag and drop or click to select files. Max 10MB per file.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <FileDropzone
            onFilesSelected={handleFilesSelected}
            maxSize={10 * 1024 * 1024}
          />

          {uploads.length > 0 && (
            <div className="space-y-3 pt-4 border-t border-border">
              <p className="text-sm font-medium">Uploading</p>
              {uploads.map((upload) => (
                <div key={upload.id} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 truncate">
                      <FileText className="size-4 shrink-0 text-muted-foreground" />
                      {upload.name}
                    </span>
                    <span className="text-muted-foreground shrink-0">
                      {upload.progress}%
                    </span>
                  </div>
                  <Progress value={upload.progress} />
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Recent files</CardTitle>
          <p className="text-sm text-muted-foreground">
            Files you&apos;ve uploaded recently
          </p>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-12 text-center">
            <FileText className="size-12 text-muted-foreground/50 mb-4" />
            <p className="text-sm font-medium">No files yet</p>
            <p className="text-xs text-muted-foreground mt-1">
              Upload files above or add them from a vault
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
