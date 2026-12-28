'use client';

import { useState } from 'react';
import { Loader2, Upload, X } from 'lucide-react';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface CreateSourceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: {
    title: string;
    authors?: string[];
    publication?: string;
    year?: number;
    externalUrl?: string;
    sourceType?: string;
    abstract?: string;
    keywords?: string[];
    file?: File;
  }) => void;
  isLoading?: boolean;
  mode?: 'file' | 'external';
}

export function CreateSourceDialog({
  open,
  onOpenChange,
  onSubmit,
  isLoading,
  mode = 'external',
}: CreateSourceDialogProps) {
  const [title, setTitle] = useState('');
  const [authors, setAuthors] = useState('');
  const [publication, setPublication] = useState('');
  const [year, setYear] = useState('');
  const [externalUrl, setExternalUrl] = useState('');
  const [sourceType, setSourceType] = useState(mode === 'file' ? 'PDF' : 'WEB_ARTICLE');
  const [abstract, setAbstract] = useState('');
  const [keywords, setKeywords] = useState('');
  const [file, setFile] = useState<File | null>(null);

  const handleReset = () => {
    setTitle('');
    setAuthors('');
    setPublication('');
    setYear('');
    setExternalUrl('');
    setSourceType(mode === 'file' ? 'PDF' : 'WEB_ARTICLE');
    setAbstract('');
    setKeywords('');
    setFile(null);
  };

  const handleSubmit = () => {
    if (!title.trim()) return;

    const authorsArray = authors
      .split(',')
      .map((a) => a.trim())
      .filter(Boolean);
    const keywordsArray = keywords
      .split(',')
      .map((k) => k.trim())
      .filter(Boolean);

    onSubmit({
      title: title.trim(),
      authors: authorsArray.length > 0 ? authorsArray : undefined,
      publication: publication.trim() || undefined,
      year: year ? parseInt(year) : undefined,
      externalUrl: externalUrl.trim() || undefined,
      sourceType: sourceType || undefined,
      abstract: abstract.trim() || undefined,
      keywords: keywordsArray.length > 0 ? keywordsArray : undefined,
      file: file || undefined,
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      if (!title) {
        setTitle(selectedFile.name.replace(/\.[^/.]+$/, ''));
      }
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
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{mode === 'file' ? 'Upload File' : 'Add External Source'}</DialogTitle>
          <DialogDescription>
            {mode === 'file'
              ? 'Upload a document and add metadata'
              : 'Add a reference without uploading a file'}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          {mode === 'file' && (
            <div className="grid gap-2">
              <Label htmlFor="file">
                File <span className="text-destructive">*</span>
              </Label>
              <div className="flex items-center gap-2">
                <Input
                  id="file"
                  type="file"
                  accept=".pdf,.doc,.docx,image/*"
                  onChange={handleFileChange}
                  className="border-2"
                  disabled={isLoading}
                />
                {file && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => setFile(null)}
                    disabled={isLoading}
                  >
                    <X className="size-4" />
                  </Button>
                )}
              </div>
              {file && (
                <p className="text-xs text-muted-foreground">
                  {file.name} ({(file.size / 1024).toFixed(1)} KB)
                </p>
              )}
            </div>
          )}

          <div className="grid gap-2">
            <Label htmlFor="title">
              Title <span className="text-destructive">*</span>
            </Label>
            <Input
              id="title"
              placeholder="e.g., Attention Is All You Need"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="border-2"
              disabled={isLoading}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="authors">Authors</Label>
            <Input
              id="authors"
              placeholder="Comma-separated, e.g., John Doe, Jane Smith"
              value={authors}
              onChange={(e) => setAuthors(e.target.value)}
              className="border-2"
              disabled={isLoading}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="publication">Publication</Label>
              <Input
                id="publication"
                placeholder="e.g., NeurIPS"
                value={publication}
                onChange={(e) => setPublication(e.target.value)}
                className="border-2"
                disabled={isLoading}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="year">Year</Label>
              <Input
                id="year"
                type="number"
                min="1900"
                max={new Date().getFullYear()}
                placeholder="e.g., 2017"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="border-2"
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="sourceType">Source Type</Label>
            <Select value={sourceType} onValueChange={setSourceType} disabled={isLoading}>
              <SelectTrigger id="sourceType" className="border-2">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {mode === 'file' && <SelectItem value="PDF">PDF</SelectItem>}
                <SelectItem value="WEB_ARTICLE">Web Article</SelectItem>
                <SelectItem value="BOOK">Book</SelectItem>
                <SelectItem value="DATASET">Dataset</SelectItem>
                <SelectItem value="VIDEO">Video</SelectItem>
                <SelectItem value="OTHER">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="externalUrl">External URL</Label>
            <Input
              id="externalUrl"
              type="url"
              placeholder="https://example.com/paper"
              value={externalUrl}
              onChange={(e) => setExternalUrl(e.target.value)}
              className="border-2"
              disabled={isLoading}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="abstract">Abstract</Label>
            <Textarea
              id="abstract"
              placeholder="Brief summary of the source..."
              value={abstract}
              onChange={(e) => setAbstract(e.target.value)}
              className="min-h-[80px] border-2 resize-none"
              disabled={isLoading}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="keywords">Keywords</Label>
            <Input
              id="keywords"
              placeholder="Comma-separated, e.g., machine learning, AI"
              value={keywords}
              onChange={(e) => setKeywords(e.target.value)}
              className="border-2"
              disabled={isLoading}
            />
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={
              !title.trim() || (mode === 'file' && !file) || isLoading
            }
            className="gap-2"
          >
            {isLoading && <Loader2 className="size-4 animate-spin" />}
            {mode === 'file' ? 'Upload' : 'Add Source'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
