'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Plus, Loader2, FileText, Quote, X } from 'lucide-react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { getVault } from '@/API/vault.api';
import { getSources, type Source } from '@/API/source.api';
import {
  getAnnotations,
  createAnnotation,
  updateAnnotation,
  deleteAnnotation,
  type Annotation,
} from '@/API/annotation.api';
import { AnnotationCard } from '@/components/annotation/annotation-card';
import { CitationDialog } from '@/components/source/citation-dialog';

const MDEditor = dynamic(() => import('@uiw/react-md-editor'), { ssr: false });

export default function SourceDetailPage() {
  const params = useParams();
  const router = useRouter();
  const vaultId = params.id as string;
  const sourceId = params.sourceId as string;
  const queryClient = useQueryClient();

  const [citationDialogOpen, setCitationDialogOpen] = useState(false);
  const [showAnnotationForm, setShowAnnotationForm] = useState(false);
  const [editingAnnotation, setEditingAnnotation] = useState<Annotation | null>(null);
  
  // Form state
  const [contentMarkdown, setContentMarkdown] = useState('');
  const [pageReference, setPageReference] = useState('');
  const [sectionReference, setSectionReference] = useState('');

  const { data: vault } = useQuery({
    queryKey: ['vault', vaultId],
    queryFn: async () => {
      const res = await getVault(vaultId);
      if (!res.success) throw new Error(res.response as string);
      return res.response;
    },
    enabled: !!vaultId,
  });

  const { data: sourcesData } = useQuery({
    queryKey: ['sources', vaultId],
    queryFn: async () => {
      const res = await getSources(vaultId);
      if (!res.success) throw new Error(res.response as string);
      return res.response;
    },
    enabled: !!vaultId,
  });

  const source = sourcesData?.sources.find((s: Source) => s.id === sourceId);

  const { data: annotationsData, isLoading: annotationsLoading } = useQuery({
    queryKey: ['annotations', vaultId, sourceId],
    queryFn: async () => {
      const res = await getAnnotations(vaultId, sourceId);
      if (!res.success) throw new Error(res.response as string);
      return res.response;
    },
    enabled: !!vaultId && !!sourceId,
  });

  const annotations = annotationsData?.annotations ?? [];

  const createMutation = useMutation({
    mutationFn: (data: {
      contentMarkdown: string;
      pageReference?: number;
      sectionReference?: string;
    }) => createAnnotation(vaultId, sourceId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['annotations', vaultId, sourceId] });
      handleResetForm();
      toast.success('Annotation added');
    },
    onError: (err: Error) => toast.error(err.message || 'Failed to add annotation'),
  });

  const updateMutation = useMutation({
    mutationFn: ({
      annotationId,
      data,
    }: {
      annotationId: string;
      data: {
        contentMarkdown?: string;
        pageReference?: number;
        sectionReference?: string;
      };
    }) => updateAnnotation(vaultId, sourceId, annotationId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['annotations', vaultId, sourceId] });
      handleResetForm();
      toast.success('Annotation updated');
    },
    onError: (err: Error) => toast.error(err.message || 'Failed to update annotation'),
  });

  const deleteMutation = useMutation({
    mutationFn: (annotationId: string) => deleteAnnotation(vaultId, sourceId, annotationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['annotations', vaultId, sourceId] });
      toast.success('Annotation deleted');
    },
    onError: (err: Error) => toast.error(err.message || 'Failed to delete annotation'),
  });

  const handleResetForm = () => {
    setContentMarkdown('');
    setPageReference('');
    setSectionReference('');
    setShowAnnotationForm(false);
    setEditingAnnotation(null);
  };

  const handleSubmitAnnotation = () => {
    if (!contentMarkdown.trim()) {
      toast.error('Please enter annotation content');
      return;
    }

    const data = {
      contentMarkdown: contentMarkdown.trim(),
      pageReference: pageReference ? parseInt(pageReference) : undefined,
      sectionReference: sectionReference.trim() || undefined,
    };

    if (editingAnnotation) {
      updateMutation.mutate({ annotationId: editingAnnotation.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEditAnnotation = (annotation: Annotation) => {
    router.push(`/dashboard/vaults/${vaultId}/annotations/${annotation.id}`);
  };

  const handleDeleteAnnotation = (annotationId: string) => {
    if (confirm('Are you sure you want to delete this annotation?')) {
      deleteMutation.mutate(annotationId);
    }
  };

  if (!source) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const canEdit = vault?.myRole === 'OWNER' || vault?.myRole === 'CONTRIBUTOR';

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href={`/dashboard/vaults/${vaultId}`}>
            <ArrowLeft className="size-4" />
          </Link>
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold tracking-tight">{source.title}</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {source.sourceType} {source.publication && `· ${source.publication}`}
            {source.year && ` · ${source.year}`}
          </p>
        </div>
        <Button variant="outline" className="gap-2" onClick={() => setCitationDialogOpen(true)}>
          <Quote className="size-4" />
          Cite
        </Button>
      </div>

      {/* Document Section */}
      <Card className="border-2 border-border">
        <CardHeader>
          <CardTitle className="text-base">Document</CardTitle>
        </CardHeader>
        <CardContent>
          {source.file?.fileUrl ? (
            <div className="space-y-4">
              <div className="aspect-[3/4] w-full rounded-lg border-2 border-border overflow-hidden bg-muted">
                <iframe
                  src={source.file.fileUrl}
                  className="w-full h-full"
                  title={source.title}
                />
              </div>
              <Button
                variant="outline"
                className="w-full gap-2"
                onClick={() => window.open(source.file!.fileUrl, '_blank')}
              >
                <FileText className="size-4" />
                Open in new tab
              </Button>
            </div>
          ) : (
            <EmptyState
              icon={<FileText className="size-6" />}
              title="No file attached"
              description="This source doesn't have an attached file"
            />
          )}
        </CardContent>
      </Card>

      {/* Annotations Section */}
      <Card className="border-2 border-border">
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle className="text-base">Annotations</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              {annotations.length} note{annotations.length !== 1 ? 's' : ''}
            </p>
          </div>
          {canEdit && !showAnnotationForm && (
            <Button
              size="sm"
              className="gap-2"
              onClick={() => setShowAnnotationForm(true)}
            >
              <Plus className="size-4" />
              Add
            </Button>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Annotation Form */}
          {showAnnotationForm && canEdit && (
            <Card className="border-2 border-primary/20 bg-accent/30">
              <CardContent className="pt-6 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="content">
                    Content <span className="text-xs text-muted-foreground">(Markdown supported)</span>
                  </Label>
                  <div data-color-mode="light">
                    <MDEditor
                      value={contentMarkdown}
                      onChange={(val) => setContentMarkdown(val || '')}
                      preview="edit"
                      height={200}
                      visibleDragbar={false}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="page">Page Reference</Label>
                    <Input
                      id="page"
                      type="number"
                      min="1"
                      placeholder="e.g., 42"
                      value={pageReference}
                      onChange={(e) => setPageReference(e.target.value)}
                      className="border-2"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="section">Section Reference</Label>
                    <Input
                      id="section"
                      placeholder="e.g., Chapter 3"
                      value={sectionReference}
                      onChange={(e) => setSectionReference(e.target.value)}
                      className="border-2"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    onClick={handleSubmitAnnotation}
                    disabled={!contentMarkdown.trim() || createMutation.isPending || updateMutation.isPending}
                    className="gap-2"
                  >
                    {(createMutation.isPending || updateMutation.isPending) && (
                      <Loader2 className="size-4 animate-spin" />
                    )}
                    {editingAnnotation ? 'Update' : 'Add'} Annotation
                  </Button>
                  <Button
                    variant="outline"
                    onClick={handleResetForm}
                  >
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Annotations List */}
          {annotationsLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : annotations.length === 0 && !showAnnotationForm ? (
            <EmptyState
              icon={<FileText className="size-6" />}
              title="No annotations yet"
              description="Add notes and highlights to this source"
            />
          ) : (
            <div className="space-y-3">
              {annotations.map((annotation: Annotation) => (
                <AnnotationCard
                  key={annotation.id}
                  annotation={annotation}
                  onEdit={canEdit ? handleEditAnnotation : undefined}
                  onDelete={canEdit ? handleDeleteAnnotation : undefined}
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <CitationDialog
        open={citationDialogOpen}
        onOpenChange={setCitationDialogOpen}
        source={source}
        vaultId={vaultId}
      />
    </div>
  );
}
