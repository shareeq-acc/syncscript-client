'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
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
  Activity,
  BarChart3,
  TrendingUp,
  FileText,
  ChevronLeft,
} from 'lucide-react';
import { toast } from 'sonner';
import { getVault, addVaultMember, type VaultMemberRole, type VaultMemberWithUser } from '@/API/vault.api';
import { getSources, createSource, type Source } from '@/API/source.api';
import { getAllUsers } from '@/API/user.api';
import { getAnnotations, type Annotation } from '@/API/annotation.api';
import { getAuditLogs, getVaultStats, type AuditLog, type UserStats } from '@/API/audit.api';
import { AnnotationCard } from '@/components/annotation/annotation-card';
import { CreateSourceDialog } from '@/components/source/create-source-dialog';
import { SourceTypeSelector } from '@/components/source/source-type-selector';
import { UploadFileDialog } from '@/components/source/upload-file-dialog';
import type { UserSchema } from '@/schema/user.schema';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

function ContributionGraph({ vaultId }: { vaultId: string }) {
  const { data: auditLogsData } = useQuery({
    queryKey: ['audit-logs-graph', vaultId],
    queryFn: async () => {
      const res = await getAuditLogs(vaultId, { limit: 1000 });
      if (!res.success) throw new Error(res.response as string);
      return res.response as AuditLog[];
    },
    enabled: !!vaultId,
  });

  const logs = auditLogsData || [];

  // Generate last 12 weeks of dates
  const weeks = 12;
  const daysPerWeek = 7;
  const today = new Date();
  const startDate = new Date(today);
  startDate.setDate(today.getDate() - (weeks * daysPerWeek - 1));

  // Create a map of date -> count
  const activityMap = new Map<string, number>();
  logs.forEach(log => {
    const date = new Date(log.createdAt).toISOString().split('T')[0];
    activityMap.set(date, (activityMap.get(date) || 0) + 1);
  });

  // Generate grid data
  const gridData: { date: Date; count: number }[][] = [];
  for (let week = 0; week < weeks; week++) {
    const weekData: { date: Date; count: number }[] = [];
    for (let day = 0; day < daysPerWeek; day++) {
      const currentDate = new Date(startDate);
      currentDate.setDate(startDate.getDate() + (week * daysPerWeek + day));
      const dateStr = currentDate.toISOString().split('T')[0];
      const count = activityMap.get(dateStr) || 0;
      weekData.push({ date: currentDate, count });
    }
    gridData.push(weekData);
  }

  const getColor = (count: number) => {
    if (count === 0) return 'bg-muted/80';
    if (count <= 2) return 'bg-primary/20';
    if (count <= 5) return 'bg-primary/40';
    if (count <= 10) return 'bg-primary/60';
    return 'bg-primary';
  };

  const maxCount = Math.max(...Array.from(activityMap.values()), 0);

  return (
    <div className="space-y-3">
      <div className="flex justify-center">
        <div className="inline-flex gap-1">
          {gridData.map((week, weekIndex) => (
            <div key={weekIndex} className="flex flex-col gap-1">
              {week.map((day, dayIndex) => (
                <div
                  key={dayIndex}
                  className={`size-3 rounded-[3px] ${getColor(day.count)} cursor-default`}
                  title={`${day.date.toLocaleDateString()}: ${day.count}`}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="flex items-center justify-center gap-4 text-[11px] text-muted-foreground">
        <span>Less</span>
        <div className="flex gap-0.5">
          <div className="size-3 rounded-[3px] bg-muted/80" />
          <div className="size-3 rounded-[3px] bg-primary/20" />
          <div className="size-3 rounded-[3px] bg-primary/50" />
          <div className="size-3 rounded-[3px] bg-primary" />
        </div>
        <span>More</span>
      </div>
      {maxCount > 0 && (
        <p className="text-center text-[11px] text-muted-foreground">
          Peak: {maxCount} on one day
        </p>
      )}
    </div>
  );
}

function StatsTab({ vaultId }: { vaultId: string }) {
  const { data: statsData, isLoading } = useQuery({
    queryKey: ['vault-stats', vaultId],
    queryFn: async () => {
      const res = await getVaultStats(vaultId);
      if (!res.success) throw new Error(res.response as string);
      return res.response as UserStats[];
    },
    enabled: !!vaultId,
  });

  const stats = statsData || [];

  const formatActionName = (action: string) => {
    return action
      .split('_')
      .map(word => word.charAt(0) + word.slice(1).toLowerCase())
      .join(' ');
  };

  const getActionIcon = (action: string) => {
    if (action.includes('SOURCE')) return <BookMarked className="size-3" />;
    if (action.includes('ANNOTATION')) return <MessageSquare className="size-3" />;
    if (action.includes('MEMBER')) return <Users className="size-3" />;
    if (action.includes('FILE')) return <FileText className="size-3" />;
    return <Activity className="size-3" />;
  };

  const totalActions = stats.reduce((sum, user) => sum + user.totalCount, 0);
  const mostActiveUser = stats.length > 0 ? stats.reduce((prev, current) => 
    (prev.totalCount > current.totalCount) ? prev : current
  ) : null;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <div className="rounded-lg border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Total activity</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">{totalActions}</p>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Contributors</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">{stats.length}</p>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Most active</p>
          <p className="mt-1 truncate text-sm font-medium">{mostActiveUser ? mostActiveUser.user.name : '—'}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="border border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Contribution activity</CardTitle>
            <p className="text-xs text-muted-foreground">Last 12 weeks</p>
          </CardHeader>
          <CardContent>
            <ContributionGraph vaultId={vaultId} />
          </CardContent>
        </Card>

        <Card className="border border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">By member</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center py-10">
                <Loader2 className="size-6 animate-spin text-muted-foreground" />
              </div>
            ) : stats.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">No data yet.</p>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={stats} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis 
                    dataKey="user.name" 
                    tick={{ fontSize: 11 }}
                    className="text-muted-foreground"
                    angle={-45}
                    textAnchor="end"
                    height={80}
                  />
                  <YAxis 
                    tick={{ fontSize: 11 }}
                    className="text-muted-foreground"
                    allowDecimals={false}
                    label={{ value: 'Contributions', angle: -90, position: 'insideLeft', style: { fontSize: 11 } }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--background))',
                      border: '2px solid hsl(var(--border))',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                    labelStyle={{ color: 'hsl(var(--foreground))', fontWeight: 'bold' }}
                    formatter={(value: any) => [`${value} contributions`, 'Total']}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="totalCount" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={3}
                    dot={{ fill: 'hsl(var(--primary))', r: 5 }}
                    activeDot={{ r: 7 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="border border-border">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">Breakdown by member</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="size-6 animate-spin text-muted-foreground" />
            </div>
          ) : stats.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">No activity yet.</p>
          ) : (
            <div className="space-y-3">
              {stats.map((userStat) => (
                <div key={userStat.user.id} className="flex items-start gap-3 rounded-md border border-border/60 p-3">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium">
                    {userStat.user.avatar ? (
                      <img src={userStat.user.avatar} alt="" className="size-10 rounded-full" />
                    ) : (
                      userStat.user.name.charAt(0).toUpperCase()
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="font-medium text-sm">{userStat.user.name}</p>
                      <span className="text-sm font-medium tabular-nums text-primary">{userStat.totalCount}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">{userStat.user.email}</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {Object.entries(userStat.actionCounts).map(([action, count]) => (
                        <span key={action} className="inline-flex items-center gap-1 rounded bg-muted/70 px-1.5 py-0.5 text-xs">
                          {getActionIcon(action)}
                          <span>{formatActionName(action)}</span>
                          <span className="text-muted-foreground">{count}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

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

  const handleViewAnnotation = (annotation: Annotation) => {
    window.location.href = `/dashboard/vaults/${vaultId}/annotations/${annotation.id}`;
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          {annotations.length} note{annotations.length !== 1 ? 's' : ''}
        </p>
        {sources.length > 1 && (
          <Select value={selectedSourceId} onValueChange={setSelectedSourceId}>
            <SelectTrigger className="w-full sm:w-48">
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
      {isLoading ? (
        <div className="flex justify-center py-10">
          <Loader2 className="size-6 animate-spin text-muted-foreground" />
        </div>
      ) : filteredAnnotations.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border py-12 text-center">
          <MessageSquare className="mx-auto size-8 text-muted-foreground" />
          <p className="mt-2 text-sm font-medium text-foreground">No notes yet</p>
          <p className="mt-0.5 text-xs text-muted-foreground">Annotate sources to see them here.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredAnnotations.map((annotation) => (
            <div key={annotation.id}>
              <Link
                href={`/dashboard/vaults/${vaultId}/sources/${annotation.sourceId}`}
                className="mb-1 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
              >
                <BookMarked className="size-3" />
                {annotation.sourceName}
              </Link>
              <AnnotationCard
                annotation={annotation}
                onEdit={handleViewAnnotation}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function AuditTab({ vaultId }: { vaultId: string }) {
  const [page, setPage] = useState(1);
  const limit = 20;

  const { data: auditLogsData, isLoading } = useQuery({
    queryKey: ['audit-logs', vaultId, page],
    queryFn: async () => {
      const offset = (page - 1) * limit;
      const res = await getAuditLogs(vaultId, { limit, offset });
      if (!res.success) throw new Error(res.response as string);
      return res.response as AuditLog[];
    },
    enabled: !!vaultId,
  });

  const auditLogs = auditLogsData || [];
  const hasMore = auditLogs.length === limit;

  const getActionIcon = (action: string) => {
    if (action.includes('ADDED') || action.includes('CREATED')) return <Plus className="size-4" />;
    if (action.includes('DELETED') || action.includes('REMOVED')) return <X className="size-4" />;
    if (action.includes('UPDATED') || action.includes('CHANGED')) return <Activity className="size-4" />;
    return <Activity className="size-4" />;
  };

  const getActionColor = (action: string) => {
    if (action.includes('ADDED') || action.includes('CREATED')) return 'text-green-600 bg-green-600/10';
    if (action.includes('DELETED') || action.includes('REMOVED')) return 'text-red-600 bg-red-600/10';
    if (action.includes('UPDATED') || action.includes('CHANGED')) return 'text-blue-600 bg-blue-600/10';
    return 'text-muted-foreground bg-muted';
  };

  const formatAction = (action: string) => {
    return action
      .split('_')
      .map(word => word.charAt(0) + word.slice(1).toLowerCase())
      .join(' ');
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">{auditLogs.length} event{auditLogs.length !== 1 ? 's' : ''}</p>
      {isLoading ? (
        <div className="flex justify-center py-10">
          <Loader2 className="size-6 animate-spin text-muted-foreground" />
        </div>
      ) : auditLogs.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border py-12 text-center">
          <Activity className="mx-auto size-8 text-muted-foreground" />
          <p className="mt-2 text-sm font-medium text-foreground">No activity yet</p>
        </div>
      ) : (
        <>
          <ul className="space-y-1">
            {auditLogs.map((log) => (
              <li key={log.id} className="flex gap-3 rounded-md border border-transparent px-2 py-2.5 hover:bg-muted/40 hover:border-border/60">
                <div className={`flex size-8 shrink-0 items-center justify-center rounded-md ${getActionColor(log.action)}`}>
                  {getActionIcon(log.action)}
                </div>
                <div className="min-w-0 flex-1 text-sm">
                  <span className="font-medium">{log.user.name}</span>
                  <span className="text-muted-foreground"> {formatAction(log.action)}</span>
                  <span className="text-muted-foreground"> · {new Date(log.createdAt).toLocaleString()}</span>
                  {log.entityType && (
                    <span className="text-muted-foreground"> · {log.entityType}</span>
                  )}
                  {log.details && Object.keys(log.details).length > 0 && (
                    <div className="mt-1 text-xs text-muted-foreground">
                      {log.details.role && <span>Role: {log.details.role} </span>}
                      {log.details.sourceId && <span>Source {log.details.sourceId.slice(0, 8)}… </span>}
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
          {hasMore || page > 1 ? (
            <div className="flex items-center justify-between border-t border-border pt-4">
              <span className="text-xs text-muted-foreground">Page {page}</span>
              <div className="flex gap-1">
                <Button variant="outline" size="sm" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>
                  Previous
                </Button>
                <Button variant="outline" size="sm" onClick={() => setPage((p) => p + 1)} disabled={!hasMore}>
                  Next
                </Button>
              </div>
            </div>
          ) : null}
        </>
      )}
    </div>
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
      <div className="space-y-6">
        <div className="h-6 w-48 animate-pulse rounded bg-muted/50" />
        <div className="h-10 w-full max-w-2xl animate-pulse rounded-lg bg-muted/30" />
        <div className="h-64 animate-pulse rounded-lg bg-muted/20" />
      </div>
    );
  }

  if (!vault) {
    return (
      <div className="py-16 text-center">
        <p className="text-muted-foreground">This vault doesn’t exist or you don’t have access.</p>
        <Button asChild variant="outline" size="sm" className="mt-4">
          <Link href="/dashboard/vaults">
            <ChevronLeft className="mr-1 size-4" />
            Back to vaults
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-2">
        <Link
          href="/dashboard/vaults"
          className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground w-fit"
        >
          <ChevronLeft className="mr-0.5 size-4" />
          Vaults
        </Link>
        <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">{vault.name}</h1>
        {vault.description && (
          <p className="text-sm text-muted-foreground max-w-2xl">{vault.description}</p>
        )}
      </div>

      <Tabs defaultValue="sources" className="w-full">
        <TabsList className="inline-flex h-9 w-full max-w-2xl items-center justify-start rounded-none border-b border-border bg-transparent p-0 gap-0">
          <TabsTrigger
            value="stats"
            className="rounded-none border-b-2 border-transparent bg-transparent px-4 py-2 text-muted-foreground shadow-none data-[state=active]:border-primary data-[state=active]:text-foreground data-[state=active]:shadow-none"
          >
            <BarChart3 className="mr-1.5 size-4" />
            Stats
          </TabsTrigger>
          <TabsTrigger
            value="sources"
            className="rounded-none border-b-2 border-transparent bg-transparent px-4 py-2 text-muted-foreground shadow-none data-[state=active]:border-primary data-[state=active]:text-foreground data-[state=active]:shadow-none"
          >
            <BookMarked className="mr-1.5 size-4" />
            Sources
          </TabsTrigger>
          <TabsTrigger
            value="annotations"
            className="rounded-none border-b-2 border-transparent bg-transparent px-4 py-2 text-muted-foreground shadow-none data-[state=active]:border-primary data-[state=active]:text-foreground data-[state=active]:shadow-none"
          >
            <MessageSquare className="mr-1.5 size-4" />
            Annotations
          </TabsTrigger>
          <TabsTrigger
            value="members"
            className="rounded-none border-b-2 border-transparent bg-transparent px-4 py-2 text-muted-foreground shadow-none data-[state=active]:border-primary data-[state=active]:text-foreground data-[state=active]:shadow-none"
          >
            <Users className="mr-1.5 size-4" />
            Members
          </TabsTrigger>
          <TabsTrigger
            value="audit"
            className="rounded-none border-b-2 border-transparent bg-transparent px-4 py-2 text-muted-foreground shadow-none data-[state=active]:border-primary data-[state=active]:text-foreground data-[state=active]:shadow-none"
          >
            <Activity className="mr-1.5 size-4" />
            Audit
          </TabsTrigger>
        </TabsList>

        <TabsContent value="stats" className="mt-6">
          <StatsTab vaultId={id} />
        </TabsContent>

        <TabsContent value="sources" className="mt-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">{sources.length} source{sources.length !== 1 ? 's' : ''}</p>
            {(vault.myRole === 'OWNER' || vault.myRole === 'CONTRIBUTOR') && (
              <Button size="sm" variant="outline" className="w-fit gap-1.5" onClick={() => setSourceTypeSelectorOpen(true)}>
                <Plus className="size-4" />
                Add source
              </Button>
            )}
          </div>
          {sources.length === 0 ? (
            <div className="mt-8 flex flex-col items-center rounded-lg border border-dashed border-border bg-muted/20 py-12 text-center">
              <BookMarked className="size-8 text-muted-foreground" />
              <p className="mt-3 font-medium text-foreground">No sources</p>
              <p className="mt-1 text-sm text-muted-foreground">Add a PDF or link to get started.</p>
              {(vault.myRole === 'OWNER' || vault.myRole === 'CONTRIBUTOR') && (
                <Button size="sm" className="mt-4" onClick={() => setSourceTypeSelectorOpen(true)}>
                  <Plus className="mr-1.5 size-4" />
                  Add source
                </Button>
              )}
            </div>
          ) : (
            <ul className="mt-4 space-y-1">
              {sources.map((source: Source) => (
                <li key={source.id}>
                  <Link
                    href={`/dashboard/vaults/${id}/sources/${source.id}`}
                    className="flex items-center gap-3 rounded-md border border-transparent px-3 py-2.5 text-left hover:bg-muted/50 hover:border-border"
                  >
                    <BookMarked className="size-4 shrink-0 text-muted-foreground" />
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-sm truncate">{source.title}</p>
                      <p className="text-xs text-muted-foreground truncate">{source.externalUrl ?? source.sourceType}</p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </TabsContent>

        <TabsContent value="annotations" className="mt-6">
          <AnnotationsTab vaultId={id} sources={sources} canEdit={vault.myRole === 'OWNER' || vault.myRole === 'CONTRIBUTOR'} />
        </TabsContent>

        <TabsContent value="members" className="mt-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">{vault._count.members} member{vault._count.members !== 1 ? 's' : ''}</p>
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
                  <Button size="sm" variant="outline" className="w-fit gap-1.5">
                    <Plus className="size-4" />
                    Add member
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-sm">
                  <DialogHeader>
                    <DialogTitle>Add member</DialogTitle>
                    <DialogDescription>Pick a user and role. Contributors can edit; viewers are read-only.</DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-3 py-3">
                    <div className="grid gap-1.5">
                      <Label htmlFor="member-email">Search users</Label>
                      <div className="relative">
                        <Input
                          id="member-email"
                          type="text"
                          placeholder="Name or email"
                          value={selectedUser ? `${selectedUser.name} (${selectedUser.email})` : emailSearch}
                          onChange={(e) => setEmailSearch(e.target.value)}
                          readOnly={!!selectedUser}
                          className="pr-8"
                        />
                        {selectedUser && (
                          <button
                            type="button"
                            onClick={() => { setSelectedUserId(''); setEmailSearch(''); }}
                            className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:bg-muted"
                            aria-label="Clear"
                          >
                            <X className="size-4" />
                          </button>
                        )}
                        {recommendations.length > 0 && !selectedUser && (
                          <ul className="absolute z-10 mt-1 max-h-44 w-full overflow-auto rounded-md border border-border bg-popover py-1 shadow-md" role="listbox">
                            {recommendations.slice(0, 8).map((u: UserSchema) => (
                              <li key={u.id}>
                                <button
                                  type="button"
                                  role="option"
                                  className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm hover:bg-muted"
                                  onClick={() => { setSelectedUserId(u.id); setEmailSearch(''); }}
                                >
                                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium">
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
                          <p className="mt-1 text-xs text-muted-foreground">No users found.</p>
                        )}
                      </div>
                    </div>
                    <div className="grid gap-1.5">
                      <Label htmlFor="member-role">Role</Label>
                      <Select value={selectedRole} onValueChange={(v) => setSelectedRole(v as VaultMemberRole)}>
                        <SelectTrigger id="member-role">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="CONTRIBUTOR">Contributor</SelectItem>
                          <SelectItem value="VIEWER">Viewer</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <DialogFooter className="gap-2 sm:gap-0">
                    <Button variant="outline" size="sm" onClick={() => setAddMemberOpen(false)}>Cancel</Button>
                    <Button size="sm" onClick={handleAddMember} disabled={!selectedUserId || addMemberMutation.isPending}>
                      {addMemberMutation.isPending ? <><Loader2 className="mr-1.5 size-4 animate-spin" />Adding…</> : 'Add'}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            )}
          </div>
          <ul className="mt-4 space-y-1">
            {vault.members && vault.members.length > 0 ? (
              vault.members.map((member: VaultMemberWithUser) => (
                <li key={member.id} className="flex items-center justify-between gap-3 rounded-md px-3 py-2.5 hover:bg-muted/50">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium">
                      {member.user.name.charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-sm truncate">{member.user.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{member.user.email}</p>
                    </div>
                  </div>
                  <span className="text-xs text-muted-foreground capitalize">{member.role.toLowerCase()}</span>
                </li>
              ))
            ) : (
              <li className="flex items-center gap-3 rounded-md px-3 py-2.5">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium">
                  {vault.owner.name.charAt(0)}
                </div>
                <div>
                  <p className="font-medium text-sm">{vault.owner.name}</p>
                  <p className="text-xs text-muted-foreground">Owner</p>
                </div>
              </li>
            )}
          </ul>
        </TabsContent>

        <TabsContent value="audit" className="mt-6">
          <AuditTab vaultId={id} />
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
