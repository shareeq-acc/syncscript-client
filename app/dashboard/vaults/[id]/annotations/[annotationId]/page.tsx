'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Loader2, Save, Edit2, Eye, Users, Check, Cloud } from 'lucide-react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { toast } from 'sonner';
import { getVault } from '@/API/vault.api';
import { getSources } from '@/API/source.api';
import {
  getAnnotations,
  updateAnnotation,
  type Annotation,
} from '@/API/annotation.api';
import { useAuthStore } from '@/store/auth.store';
import { useCollaboration } from '@/context/collaboration.context';

const MDEditor = dynamic(() => import('@uiw/react-md-editor'), { ssr: false });
const MarkdownPreview = dynamic(
  () => import('@uiw/react-markdown-preview'),
  { ssr: false }
);

type SaveStatus = 'idle' | 'saving' | 'saved' | 'updated';

export default function AnnotationDetailPage() {
  const params = useParams();
  const router = useRouter();
  const vaultId = params.id as string;
  const annotationId = params.annotationId as string;
  const queryClient = useQueryClient();
  const { user: currentUser } = useAuthStore();
  const {
    socket,
    isConnected,
    joinVault,
    leaveVault,
    startEditing,
    stopEditing,
    emitAnnotationDraft,
  } = useCollaboration();

  const [isEditing, setIsEditing] = useState(false);
  const [contentMarkdown, setContentMarkdown] = useState('');
  const [pageReference, setPageReference] = useState('');
  const [sectionReference, setSectionReference] = useState('');
  const [otherEditors, setOtherEditors] = useState<{ userId: string; name: string }[]>([]);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');
  const [lastSavedBy, setLastSavedBy] = useState<string | null>(null);
  const [liveUpdateFrom, setLiveUpdateFrom] = useState<string | null>(null);
  const saveStatusTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const draftDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const liveUpdateTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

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

  const { data: annotation, isLoading } = useQuery({
    queryKey: ['annotation', vaultId, annotationId],
    queryFn: async () => {
      if (!sourcesData?.sources) return null;
      
      for (const source of sourcesData.sources) {
        const res = await getAnnotations(vaultId, source.id);
        if (res.success) {
          const found = res.response.annotations.find((a: Annotation) => a.id === annotationId);
          if (found) {
            return { ...found, sourceName: source.title, sourceId: source.id };
          }
        }
      }
      return null;
    },
    enabled: !!vaultId && !!annotationId && !!sourcesData?.sources,
  });

  useEffect(() => {
    if (annotation) {
      setContentMarkdown(annotation.contentMarkdown);
      setPageReference(annotation.pageReference?.toString() || '');
      setSectionReference(annotation.sectionReference || '');
    }
  }, [annotation]);

  useEffect(() => {
    if (!vaultId || !isConnected) return;
    joinVault(vaultId);
    return () => {
      stopEditing(vaultId, annotationId);
      leaveVault(vaultId);
    };
  }, [vaultId, annotationId, isConnected, joinVault, leaveVault, stopEditing]);

  useEffect(() => {
    if (!vaultId || !annotationId || !isConnected) return;
    if (isEditing) startEditing(vaultId, annotationId);
    else stopEditing(vaultId, annotationId);
    return () => stopEditing(vaultId, annotationId);
  }, [vaultId, annotationId, isEditing, isConnected, startEditing, stopEditing]);

  useEffect(() => {
    if (!socket || !annotationId) return;
    const onEditing = (payload: { annotationId: string; editors: { userId: string; name: string }[] }) => {
      if (payload.annotationId !== annotationId) return;
      const myId = currentUser?.id;
      setOtherEditors((payload.editors || []).filter((e) => e.userId !== myId));
    };
    const onDraft = (payload: {
      annotationId: string;
      contentMarkdown?: string;
      pageReference?: number | null;
      sectionReference?: string | null;
      userId: string;
      userName: string;
    }) => {
      if (payload.annotationId !== annotationId || payload.userId === currentUser?.id) return;
      if (payload.contentMarkdown !== undefined) setContentMarkdown(payload.contentMarkdown);
      if (payload.pageReference !== undefined) setPageReference(String(payload.pageReference ?? ''));
      if (payload.sectionReference !== undefined) setSectionReference(payload.sectionReference ?? '');
      setLiveUpdateFrom(payload.userName);
      if (liveUpdateTimeoutRef.current) clearTimeout(liveUpdateTimeoutRef.current);
      liveUpdateTimeoutRef.current = setTimeout(() => setLiveUpdateFrom(null), 2000);
    };
    const onUpdated = (payload: { annotation?: Annotation }) => {
      const ann = payload?.annotation;
      if (!ann || ann.id !== annotationId) return;
      setContentMarkdown(ann.contentMarkdown);
      setPageReference(ann.pageReference?.toString() || '');
      setSectionReference(ann.sectionReference || '');
      setLastSavedBy(ann.author?.name ?? 'Someone');
      setSaveStatus('updated');
      queryClient.invalidateQueries({ queryKey: ['annotation', vaultId, annotationId] });
      if (saveStatusTimeoutRef.current) clearTimeout(saveStatusTimeoutRef.current);
      saveStatusTimeoutRef.current = setTimeout(() => {
        setSaveStatus('idle');
        setLastSavedBy(null);
      }, 4000);
    };
    const onDeleted = (payload: { annotationId?: string }) => {
      if (payload.annotationId !== annotationId) return;
      toast.error('This annotation was deleted by another user.');
      router.push(`/dashboard/vaults/${vaultId}`);
    };
    socket.on('annotation:editing', onEditing);
    socket.on('annotation:draft', onDraft);
    socket.on('annotation:updated', onUpdated);
    socket.on('annotation:deleted', onDeleted);
    return () => {
      socket.off('annotation:editing', onEditing);
      socket.off('annotation:draft', onDraft);
      socket.off('annotation:updated', onUpdated);
      socket.off('annotation:deleted', onDeleted);
      if (saveStatusTimeoutRef.current) clearTimeout(saveStatusTimeoutRef.current);
      if (liveUpdateTimeoutRef.current) clearTimeout(liveUpdateTimeoutRef.current);
    };
  }, [socket, annotationId, vaultId, currentUser?.id, queryClient, router]);

  // Debounced emit of live draft so other users see changes in real time
  useEffect(() => {
    if (!isEditing || !isConnected || !vaultId || !annotationId) return;
    if (draftDebounceRef.current) clearTimeout(draftDebounceRef.current);
    draftDebounceRef.current = setTimeout(() => {
      emitAnnotationDraft(vaultId, annotationId, {
        contentMarkdown,
        pageReference: pageReference ? parseInt(pageReference, 10) : null,
        sectionReference: sectionReference.trim() || null,
      });
    }, 180);
    return () => {
      if (draftDebounceRef.current) clearTimeout(draftDebounceRef.current);
    };
  }, [isEditing, isConnected, vaultId, annotationId, contentMarkdown, pageReference, sectionReference, emitAnnotationDraft]);

  const updateMutation = useMutation({
    mutationFn: (data: {
      contentMarkdown?: string;
      pageReference?: number;
      sectionReference?: string;
    }) => updateAnnotation(vaultId, annotation!.sourceId, annotationId, data),
    onMutate: () => setSaveStatus('saving'),
    onSuccess: () => {
      setSaveStatus('saved');
      queryClient.invalidateQueries({ queryKey: ['annotation', vaultId, annotationId] });
      queryClient.invalidateQueries({ queryKey: ['annotations', vaultId] });
      queryClient.invalidateQueries({ queryKey: ['vault-annotations', vaultId] });
      if (saveStatusTimeoutRef.current) clearTimeout(saveStatusTimeoutRef.current);
      saveStatusTimeoutRef.current = setTimeout(() => setSaveStatus('idle'), 3000);
      toast.success('Annotation saved');
      setIsEditing(false);
    },
    onError: (err: Error) => {
      setSaveStatus('idle');
      toast.error(err.message || 'Failed to update annotation');
    },
  });

  const handleSave = () => {
    if (!contentMarkdown.trim()) {
      toast.error('Please enter annotation content');
      return;
    }

    updateMutation.mutate({
      contentMarkdown: contentMarkdown.trim(),
      pageReference: pageReference ? parseInt(pageReference) : undefined,
      sectionReference: sectionReference.trim() || undefined,
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!annotation) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Annotation not found</p>
        <Button asChild className="mt-4">
          <Link href={`/dashboard/vaults/${vaultId}`}>Back to vault</Link>
        </Button>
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
          <h1 className="text-2xl font-bold tracking-tight">
            {annotation.contentMarkdown.split('\n')[0] || 'Annotation'}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            From: {annotation.sourceName}
          </p>
        </div>
        {canEdit && (
          <Button
            variant={isEditing ? 'outline' : 'default'}
            className="gap-2"
            onClick={() => setIsEditing(!isEditing)}
          >
            {isEditing ? (
              <>
                <Eye className="size-4" />
                View Mode
              </>
            ) : (
              <>
                <Edit2 className="size-4" />
                Edit
              </>
            )}
          </Button>
        )}
      </div>

      {currentUser && (
        <Card className="border-2 border-border bg-accent/30">
          <CardContent className="py-3">
            <div className="flex items-center gap-3">
              <Avatar className="size-8 border-2 border-border">
                <AvatarImage src={currentUser.avatar || undefined} alt={currentUser.name} />
                <AvatarFallback className="bg-primary/10 text-primary text-xs">
                  {currentUser.name.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex items-center gap-2 flex-1">
                <span className="text-sm font-medium">{currentUser.name}</span>
                <Badge variant={isEditing ? 'default' : 'secondary'} className="text-xs">
                  {isEditing ? (
                    <>
                      <Edit2 className="size-3 mr-1" />
                      Editing
                    </>
                  ) : (
                    <>
                      <Eye className="size-3 mr-1" />
                      Viewing
                    </>
                  )}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex flex-wrap items-center gap-3 text-sm">
        {isConnected ? (
          <span className="flex items-center gap-1.5 text-green-600">
            <span className="size-2 rounded-full bg-green-500 animate-pulse" />
            Live
          </span>
        ) : (
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <span className="size-2 rounded-full bg-muted-foreground" />
            Connecting…
          </span>
        )}
        {otherEditors.length > 0 && (
          <span className="flex items-center gap-1.5 text-amber-600 bg-amber-50 dark:bg-amber-950/30 px-2 py-1 rounded-md">
            <Users className="size-3.5" />
            Also editing: {otherEditors.map((e) => e.name).join(', ')}
          </span>
        )}
        {saveStatus === 'saving' && (
          <span className="flex items-center gap-1.5 text-blue-600">
            <Loader2 className="size-3.5 animate-spin" />
            Saving…
          </span>
        )}
        {saveStatus === 'saved' && (
          <span className="flex items-center gap-1.5 text-green-600">
            <Check className="size-3.5" />
            Saved
          </span>
        )}
        {saveStatus === 'updated' && lastSavedBy && (
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <Cloud className="size-3.5" />
            Updated by {lastSavedBy} — merged
          </span>
        )}
        {liveUpdateFrom && (
          <span className="flex items-center gap-1.5 text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30 px-2 py-1 rounded-md animate-pulse">
            Live from {liveUpdateFrom}
          </span>
        )}
      </div>

      <Card className="border-2 border-border">
        <CardHeader>
          <CardTitle className="text-base">
            {isEditing ? 'Edit Annotation' : 'Annotation Details'}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {isEditing ? (
            <>
              <div className="space-y-2">
                <Label htmlFor="content">
                  Content <span className="text-xs text-muted-foreground">(Markdown supported)</span>
                </Label>
                <div data-color-mode="light">
                  <MDEditor
                    value={contentMarkdown}
                    onChange={(val) => setContentMarkdown(val || '')}
                    preview="edit"
                    height={400}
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

              <div className="flex items-center gap-2 pt-4">
                <Button
                  onClick={handleSave}
                  disabled={!contentMarkdown.trim() || updateMutation.isPending}
                  className="gap-2"
                >
                  {updateMutation.isPending && <Loader2 className="size-4 animate-spin" />}
                  <Save className="size-4" />
                  Save Changes
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setContentMarkdown(annotation.contentMarkdown);
                    setPageReference(annotation.pageReference?.toString() || '');
                    setSectionReference(annotation.sectionReference || '');
                    setIsEditing(false);
                  }}
                >
                  Cancel
                </Button>
              </div>
            </>
          ) : (
            <>
              <div className="space-y-2">
                <Label>Content</Label>
                <div
                  className="rounded-lg border-2 border-border bg-muted/20 p-4"
                  data-color-mode="light"
                >
                  <MarkdownPreview
                    source={annotation.contentMarkdown}
                    style={{ background: 'transparent', color: 'inherit' }}
                  />
                </div>
              </div>

              {(annotation.pageReference || annotation.sectionReference) && (
                <div className="grid grid-cols-2 gap-4">
                  {annotation.pageReference && (
                    <div className="space-y-2">
                      <Label>Page Reference</Label>
                      <p className="text-sm text-muted-foreground">Page {annotation.pageReference}</p>
                    </div>
                  )}
                  {annotation.sectionReference && (
                    <div className="space-y-2">
                      <Label>Section Reference</Label>
                      <p className="text-sm text-muted-foreground">{annotation.sectionReference}</p>
                    </div>
                  )}
                </div>
              )}

              <div className="pt-4 border-t border-border">
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  <span>Created by {annotation.author.name}</span>
                  <span>Version {annotation.version}</span>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
