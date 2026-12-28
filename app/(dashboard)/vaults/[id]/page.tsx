'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  BookMarked,
  MessageSquare,
  Users,
  Loader2,
  Plus,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { getVault, addVaultMember, type VaultMemberRole, type VaultMemberWithUser } from '@/API/vault.api';
import { getSources, createSource, type Source } from '@/API/source.api';
import { getAllUsers } from '@/API/user.api';
import { getAnnotations, type Annotation } from '@/API/annotation.api';
import { AnnotationCard } from '@/components/annotation/annotation-card';
import { CreateSourceDialog } from '@/components/source/create-source-dialog';
import { SourceTypeSelector } from '@/components/source/source-type-selector';
import { UploadFileDialog } from '@/components/source/upload-file-dialog';
import type { UserSchema } from '@/schema/user.schema';

function AnnotationsTab({ vaultId, sources, canEdit }: { vaultId: string; sources: Source[]; canEdit: boolean }) {
  const [selectedSourceId, setSelectedSourceId] = useState<string>('all');

  const { data: allAnnotationsData, isLoading } = useQuery({
    queryKey: ['vault-annotations', vaultId],
    queryFn: async () => {
      const results = await Promise.all(
        sources.map((source) => getAnnotations(vaultId, source.id))
      );
      const allAnnotations: (Annotation & { sourceName: string })[] = [];
      results.forEach((res, idx) => {
        if (res.success) {
          res.response.annotations.forEach((ann: Annotation) => {
            allAnnotations.push({ ...ann, sourceName: sources[idx].title });
          });
        }
      });
      return allAnnotations.sort(
        (a: Annotation & { sourceName: string }, b: Annotation & { sourceName: string }) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    },
    enabled: sources.length > 0,
  });

  const annotations = allAnnotationsData ?? [];
  const filteredAnnotations =
    selectedSourceId === 'all'
      ? annotations
      : annotations.filter((a) => a.sourceId === selectedSourceId);

  const handleEditAnnotation = (annotation: Annotation) => {
    window.location.href = `/dashboard/vaults/${vaultId}/annotations/${annotation.id}`;
  };

  return (
    <Card className="border-2 border-border">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-base">Annotations</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              {annotations.length} note{annotations.length !== 1 ? 's' : ''} across all sources
            </p>
          </div>
          {sources.length > 1 && (
            <Select value={selectedSourceId} onValueChange={setSelectedSourceId}>
              <SelectTrigger className="w-[200px] border-2">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All sources</SelectItem>
                {sources.map((source) => (
                  <SelectItem key={source.id} value={source.id}>
                    {source.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : filteredAnnotations.length === 0 ? (
          <EmptyState
            icon={<MessageSquare className="size-6" />}
            title="No annotations yet"
            description="Add annotations to sources as you research"
          />
        ) : (
          <div className="space-y-3">
            {filteredAnnotations.map((annotation) => (
              <AnnotationCard
                key={annotation.id}
                annotation={annotation}
                onEdit={canEdit ? handleEditAnnotation : undefined}
              />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function VaultDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const queryClient = useQueryClient();
  const [addMemberOpen, setAddMemberOpen] = useState(false);
  const [sourceTypeSelectorOpen, setSourceTypeSelectorOpen] = useState(false);
  const [uploadFileOpen, setUploadFileOpen] = useState(false);
  const [createSourceOpen, setCreateSourceOpen] = useState(false);
  const [emailSearch, setEmailSearch] = useState('');
  const [selectedUserId, setSelectedUserId] = useState<string>('');
  const [selectedRole, setSelectedRole] = useState<VaultMemberRole>('CONTRIBUTOR');

  const uploadFileMutation = useMutation({
    mutationFn: async (file: File) => {
      const res = await createSource(id, {
        title: file.name.replace(/\.pdf$/i, '') || file.name,
        sourceType: 'PDF',
        file,
      });
      if (!res.success) throw new Error(res.response as string);
      return res.response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vault', id] });
      queryClient.invalidateQueries({ queryKey: ['sources', id] });
      setUploadFileOpen(false);
      toast.success('File uploaded successfully');
    },
    onError: (err: Error) => toast.error(err.message || 'Failed to upload file'),
  });

  const createSourceMutation = useMutation({
    mutationFn: async (data: {
      title: string;
      authors?: string[];
      publication?: string;
      year?: number;
      externalUrl?: string;
      sourceType?: string;
      abstract?: string;
      keywords?: string[];
      file?: File;
    }) => {
      const res = await createSource(id, data);
      if (!res.success) throw new Error(res.response as string);
      return res.response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vault', id] });
      queryClient.invalidateQueries({ queryKey: ['sources', id] });
      setCreateSourceOpen(false);
      toast.success('Source added successfully');
    },
    onError: (err: Error) => toast.error(err.message || 'Failed to add source'),
  });

  const { data: vault, isLoading } = useQuery({
    queryKey: ['vault', id],
    queryFn: async () => {
      const res = await getVault(id);
      if (!res.success) throw new Error(res.response as string);
      return res.response;
    },
    enabled: !!id,
  });

  const { data: sourcesData } = useQuery({
    queryKey: ['sources', id],
    queryFn: async () => {
      const res = await getSources(id);
      if (!res.success) throw new Error(res.response as string);
      return res.response;
    },
    enabled: !!id && !!vault,
  });

  const sources = sourcesData?.sources ?? [];

  const { data: usersData } = useQuery({
    queryKey: ['users', { page: 1, limit: 100 }],
    queryFn: async () => {
      const res = await getAllUsers({ page: 1, limit: 100 });
      if (!res.success) throw new Error(res.response as string);
      return res.response;
    },
    enabled: addMemberOpen && !!vault,
  });

  const users = usersData?.users ?? [];
  const usersExcludingOwner = vault ? users.filter((u: UserSchema) => u.id !== vault.ownerId) : [];

  const searchLower = emailSearch.trim().toLowerCase();
  const recommendations =
    searchLower.length >= 1
      ? usersExcludingOwner.filter(
          (u: UserSchema) =>
            u.email.toLowerCase().includes(searchLower) ||
            u.name.toLowerCase().includes(searchLower)
        )
      : [];

  const selectedUser = selectedUserId
    ? usersExcludingOwner.find((u: UserSchema) => u.id === selectedUserId)
    : null;

  const addMemberMutation = useMutation({
    mutationFn: (payload: { userId: string; role: VaultMemberRole }) =>
      addVaultMember(id, payload),
    onSuccess: (res) => {
      if (res.success) {
        queryClient.invalidateQueries({ queryKey: ['vault', id] });
        setAddMemberOpen(false);
        setEmailSearch('');
        setSelectedUserId('');
        setSelectedRole('CONTRIBUTOR');
        toast.success('Member added to vault');
      } else {
        toast.error((res.response as string) || 'Failed to add member');
      }
    },
    onError: () => toast.error('Failed to add member'),
  });

  const handleAddMember = () => {
    if (!selectedUserId) {
      toast.error('Please select a user');
      return;
    }
    addMemberMutation.mutate({ userId: selectedUserId, role: selectedRole });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!vault) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Vault not found</p>
        <Button asChild className="mt-4">
          <a href="/dashboard/vaults">Back to vaults</a>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{vault.name}</h1>
        {vault.description && (
          <p className="text-muted-foreground text-sm mt-1">{vault.description}</p>
        )}
      </div>

      <Tabs defaultValue="sources" className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-3 border-2 border-border">
          <TabsTrigger value="sources" className="gap-2">
            <BookMarked className="size-4" />
            Sources
          </TabsTrigger>
          <TabsTrigger value="annotations" className="gap-2">
            <MessageSquare className="size-4" />
            Annotations
          </TabsTrigger>
          <TabsTrigger value="members" className="gap-2">
            <Users className="size-4" />
            Members
          </TabsTrigger>
        </TabsList>

        <TabsContent value="sources" className="mt-6">
          <Card className="border-2 border-border">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle className="text-base">Sources</CardTitle>
                <p className="text-sm text-muted-foreground">
                  References and citations for this research
                </p>
              </div>
              {(vault.myRole === 'OWNER' || vault.myRole === 'CONTRIBUTOR') && (
                <Button
                  size="sm"
                  className="gap-2"
                  onClick={() => setSourceTypeSelectorOpen(true)}
                >
                  <Plus className="size-4" />
                  Add Source
                </Button>
              )}
            </CardHeader>
            <CardContent>
              {sources.length === 0 ? (
                <EmptyState
                  icon={<BookMarked className="size-6" />}
                  title="No sources yet"
                  description="Add references to keep your research organized"
                  action={
                    (vault.myRole === 'OWNER' || vault.myRole === 'CONTRIBUTOR') && (
                      <Button onClick={() => setSourceTypeSelectorOpen(true)} className="gap-2">
                        <Plus className="size-4" />
                        Add Source
                      </Button>
                    )
                  }
                />
              ) : (
                <div className="space-y-2">
                  {sources.map((source: Source) => (
                    <Link
                      key={source.id}
                      href={`/dashboard/vaults/${id}/sources/${source.id}`}
                      className="flex w-full items-center justify-between rounded-lg border-2 border-border p-3 text-left hover:bg-accent/30 hover:border-primary/30 transition-all duration-200 cursor-pointer group"
                    >
                      <div className="flex items-start gap-3 min-w-0 flex-1">
                        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary group-hover:bg-primary/20 transition-colors">
                          <BookMarked className="size-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-sm">{source.title}</p>
                          <p className="text-xs text-muted-foreground">{source.externalUrl ?? source.sourceType}</p>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="annotations" className="mt-6">
          <AnnotationsTab vaultId={id} sources={sources} canEdit={vault.myRole === 'OWNER' || vault.myRole === 'CONTRIBUTOR'} />
        </TabsContent>

        <TabsContent value="members" className="mt-6">
          <Card className="border-2 border-border">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle className="text-base">Team members</CardTitle>
                <p className="text-sm text-muted-foreground">
                  {vault._count.members} member{vault._count.members !== 1 ? 's' : ''}
                </p>
              </div>
              {vault.myRole === 'OWNER' && (
                <Dialog
                  open={addMemberOpen}
                  onOpenChange={(open) => {
                    setAddMemberOpen(open);
                    if (!open) {
                      setEmailSearch('');
                      setSelectedUserId('');
                    }
                  }}
                >
                  <DialogTrigger asChild>
                    <Button size="sm" className="gap-2">
                      <Plus className="size-4" />
                      Add member
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Add member</DialogTitle>
                      <DialogDescription>
                        Invite a user to this vault. Choose their role (Contributor can add and edit; Viewer is read-only).
                      </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="grid gap-2">
                        <Label htmlFor="email">Email or name</Label>
                        <div className="relative">
                          <Input
                            id="email"
                            type="text"
                            placeholder="Search by email or name..."
                            value={selectedUser ? `${selectedUser.name} (${selectedUser.email})` : emailSearch}
                            onChange={(e) => setEmailSearch(e.target.value)}
                            readOnly={!!selectedUser}
                            className="border-2 pr-8"
                          />
                          {selectedUser && (
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedUserId('');
                                setEmailSearch('');
                              }}
                              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                              aria-label="Clear selection"
                            >
                              <X className="size-4" />
                            </button>
                          )}
                          {recommendations.length > 0 && !selectedUser && (
                            <ul
                              className="absolute z-10 mt-1 max-h-48 w-full overflow-auto rounded-md border-2 border-border bg-background py-1 shadow-md"
                              role="listbox"
                            >
                              {recommendations.slice(0, 8).map((u: UserSchema) => (
                                <li key={u.id}>
                                  <button
                                    type="button"
                                    role="option"
                                    className="flex w-full items-center gap-3 px-3 py-2 text-left text-sm hover:bg-muted focus:bg-muted focus:outline-none"
                                    onClick={() => {
                                      setSelectedUserId(u.id);
                                      setEmailSearch('');
                                    }}
                                  >
                                    <span className="flex size-8 items-center justify-center rounded-full bg-muted text-xs font-medium">
                                      {u.name.charAt(0)}
                                    </span>
                                    <div className="min-w-0 flex-1">
                                      <p className="font-medium truncate">{u.name}</p>
                                      <p className="text-xs text-muted-foreground truncate">{u.email}</p>
                                    </div>
                                  </button>
                                </li>
                              ))}
                            </ul>
                          )}
                          {searchLower.length >= 1 && recommendations.length === 0 && !selectedUser && (
                            <p className="absolute left-0 top-full mt-1 text-xs text-muted-foreground">
                              No users found. Try a different email or name.
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="role">Role</Label>
                        <Select
                          value={selectedRole}
                          onValueChange={(v) => setSelectedRole(v as VaultMemberRole)}
                        >
                          <SelectTrigger id="role" className="w-full border-2">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="CONTRIBUTOR">Contributor (can add and edit)</SelectItem>
                            <SelectItem value="VIEWER">Viewer (read-only)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button
                        variant="outline"
                        onClick={() => setAddMemberOpen(false)}
                      >
                        Cancel
                      </Button>
                      <Button
                        onClick={handleAddMember}
                        disabled={!selectedUserId || addMemberMutation.isPending}
                      >
                        {addMemberMutation.isPending ? (
                          <>
                            <Loader2 className="size-4 animate-spin" />
                            Adding...
                          </>
                        ) : (
                          'Add member'
                        )}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              )}
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {vault.members && vault.members.length > 0 ? (
                  vault.members.map((member: VaultMemberWithUser) => (
                    <div
                      key={member.id}
                      className="flex items-center justify-between gap-3 rounded-lg border-2 border-border p-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted font-medium text-sm">
                          {member.user.name.charAt(0)}
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-sm truncate">{member.user.name}</p>
                          <p className="text-xs text-muted-foreground truncate">{member.user.email}</p>
                        </div>
                      </div>
                      <span className="shrink-0 text-xs font-medium capitalize text-muted-foreground">
                        {member.role.toLowerCase()}
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="flex items-center gap-3 rounded-lg border-2 border-border p-3">
                    <div className="flex size-9 items-center justify-center rounded-full bg-muted font-medium">
                      {vault.owner.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-medium text-sm">{vault.owner.name}</p>
                      <p className="text-xs text-muted-foreground">Owner</p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <SourceTypeSelector
        open={sourceTypeSelectorOpen}
        onOpenChange={setSourceTypeSelectorOpen}
        onSelectFile={() => {
          setUploadFileOpen(true);
        }}
        onSelectExternal={() => {
          setCreateSourceOpen(true);
        }}
      />

      <UploadFileDialog
        open={uploadFileOpen}
        onOpenChange={setUploadFileOpen}
        onUpload={(file) => uploadFileMutation.mutate(file)}
        isLoading={uploadFileMutation.isPending}
      />

      <CreateSourceDialog
        open={createSourceOpen}
        onOpenChange={setCreateSourceOpen}
        onSubmit={(data) => createSourceMutation.mutate(data)}
        isLoading={createSourceMutation.isPending}
        mode="external"
      />
    </div>
  );
}
