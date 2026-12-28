'use client';

import { useState, useEffect } from 'react';
import { Copy, Check, Save, Trash2, Loader2, Edit2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { generateCitation, type CitationStyle } from '@/lib/citation';
import type { Source } from '@/API/source.api';
import {
  getCitations,
  createCitation,
  deleteCitation,
  type Citation,
  type CitationFormat,
} from '@/API/citation.api';
import { toast } from 'sonner';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

interface CitationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  source: Source;
  vaultId: string;
  canEdit?: boolean;
}

export function CitationDialog({ open, onOpenChange, source, vaultId, canEdit = true }: CitationDialogProps) {
  const [style, setStyle] = useState<CitationStyle>('APA');
  const [copied, setCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editedCitation, setEditedCitation] = useState('');
  const queryClient = useQueryClient();

  const generatedCitation = generateCitation(source, style);

  const { data: citationsData } = useQuery({
    queryKey: ['citations', vaultId, source.id],
    queryFn: async () => {
      const res = await getCitations(vaultId, source.id);
      if (!res.success) throw new Error(res.response as string);
      return res.response as Citation[];
    },
    enabled: open && !!vaultId && !!source.id,
  });

  const citations = citationsData || [];
  
  const formatMap: Record<CitationStyle, CitationFormat> = {
    'APA': 'APA',
    'MLA': 'MLA',
    'Chicago': 'CHICAGO',
    'Harvard': 'HARVARD',
  };
  
  const savedCitation = citations.find((c) => c.format === formatMap[style]);
  const citation = savedCitation?.citation || generatedCitation;

  // Update edited citation when style changes or citation loads
  useEffect(() => {
    setEditedCitation(citation);
    setIsEditing(false);
  }, [citation, style]);

  const createMutation = useMutation({
    mutationFn: (data: { format: CitationFormat; citation: string }) =>
      createCitation(vaultId, source.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['citations', vaultId, source.id] });
      toast.success('Citation saved');
    },
    onError: (err: Error) => toast.error(err.message || 'Failed to save citation'),
  });

  const deleteMutation = useMutation({
    mutationFn: (citationId: string) => deleteCitation(vaultId, source.id, citationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['citations', vaultId, source.id] });
      toast.success('Citation deleted');
    },
    onError: (err: Error) => toast.error(err.message || 'Failed to delete citation'),
  });

  const handleCopy = async () => {
    try {
      const textToCopy = isEditing ? editedCitation : citation;
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      toast.success('Citation copied to clipboard');
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast.error('Failed to copy citation');
    }
  };

  const handleSave = () => {
    const formatMap: Record<CitationStyle, CitationFormat> = {
      'APA': 'APA',
      'MLA': 'MLA',
      'Chicago': 'CHICAGO',
      'Harvard': 'HARVARD',
    };
    
    createMutation.mutate({
      format: formatMap[style],
      citation: isEditing ? editedCitation : generatedCitation,
    });
  };

  const handleDelete = () => {
    if (savedCitation && confirm('Are you sure you want to delete this saved citation?')) {
      deleteMutation.mutate(savedCitation.id);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Generate Citation</DialogTitle>
          <DialogDescription>
            Copy a formatted citation for this source in your preferred style
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="style">Citation Style</Label>
            <Select value={style} onValueChange={(v) => setStyle(v as CitationStyle)}>
              <SelectTrigger id="style" className="border-2">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="APA">APA (7th Edition)</SelectItem>
                <SelectItem value="MLA">MLA (9th Edition)</SelectItem>
                <SelectItem value="Chicago">Chicago (17th Edition)</SelectItem>
                <SelectItem value="Harvard">Harvard</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <div className="flex items-center justify-between">
              <Label>{isEditing ? 'Edit Citation' : 'Generated Citation'}</Label>
              <div className="flex items-center gap-2">
                {savedCitation && !isEditing && (
                  <span className="text-xs text-muted-foreground">
                    Saved {new Date(savedCitation.updatedAt).toLocaleDateString()}
                  </span>
                )}
                {canEdit && !isEditing ? (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setIsEditing(true)}
                    className="h-7 gap-1.5 text-xs"
                  >
                    <Edit2 className="size-3" />
                    Edit
                  </Button>
                ) : canEdit && isEditing ? (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setEditedCitation(citation);
                      setIsEditing(false);
                    }}
                    className="h-7 text-xs"
                  >
                    Cancel
                  </Button>
                ) : null}
              </div>
            </div>
            {isEditing ? (
              <Textarea
                value={editedCitation}
                onChange={(e) => setEditedCitation(e.target.value)}
                className="min-h-[120px] border-2 font-mono text-sm resize-none"
                placeholder="Edit your citation..."
              />
            ) : (
              <div className="relative">
                <div className="rounded-lg border-2 border-border bg-muted/30 p-4 pr-12 text-sm leading-relaxed">
                  {citation}
                </div>
                <Button
                  size="icon"
                  variant="ghost"
                  className="absolute right-2 top-2"
                  onClick={handleCopy}
                >
                  {copied ? <Check className="size-4 text-green-600" /> : <Copy className="size-4" />}
                </Button>
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-between items-center gap-2 mt-4">
          {canEdit && (
            <div className="flex gap-2">
              {!savedCitation ? (
                <Button
                  variant="outline"
                  onClick={handleSave}
                  disabled={createMutation.isPending || (isEditing && !editedCitation.trim())}
                  className="gap-2"
                >
                  {createMutation.isPending && <Loader2 className="size-4 animate-spin" />}
                  <Save className="size-4" />
                  Save Citation
                </Button>
              ) : (
                <Button
                  variant="outline"
                  onClick={handleDelete}
                  disabled={deleteMutation.isPending}
                  className="gap-2 text-destructive hover:text-destructive"
                >
                  {deleteMutation.isPending && <Loader2 className="size-4 animate-spin" />}
                  <Trash2 className="size-4" />
                  Delete Saved
                </Button>
              )}
            </div>
          )}
          <div className="flex gap-2 ml-auto">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Close
            </Button>
            <Button onClick={handleCopy} className="gap-2" disabled={isEditing && !editedCitation.trim()}>
              <Copy className="size-4" />
              Copy Citation
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
