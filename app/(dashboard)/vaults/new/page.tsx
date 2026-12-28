'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowLeft } from 'lucide-react';
import { createVault } from '@/API/vault.api';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

export default function NewVaultPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const { mutate: createVaultMutate, isPending } = useMutation({
    mutationFn: () => createVault({ name, description: description || undefined }),
    onSuccess: (res) => {
      if (res.success && res.response?.id) {
        const vault = res.response;
        queryClient.setQueryData(['vault', vault.id], vault);
        queryClient.invalidateQueries({ queryKey: ['vaults'] });
        toast.success('Vault created successfully');
        router.push(`/dashboard/vaults/${vault.id}`);
      } else {
        toast.error((res.response as string) || 'Failed to create vault');
      }
    },
    onError: () => toast.error('Failed to create vault'),
  });

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <Link
          href="/dashboard/vaults"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-4"
        >
          <ArrowLeft className="size-4" />
          Back to vaults
        </Link>
        <h1 className="text-2xl font-bold tracking-tight">Create new vault</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Create a vault to organize your research files and sources
        </p>
      </div>

      <Card className="border-2 border-border">
        <CardHeader>
          <CardTitle className="text-base">Vault details</CardTitle>
          <CardDescription>
            Give your vault a name and optional description
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              placeholder="e.g. Research Project Alpha"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="border-2"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="description">Description (optional)</Label>
            <Input
              id="description"
              placeholder="Brief description of this vault"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="border-2"
            />
          </div>
          <div className="flex gap-2 pt-2">
            <Button
              onClick={() => createVaultMutate()}
              disabled={!name.trim() || isPending}
              className="bg-primary text-primary-foreground border-2 border-foreground/20 shadow-[3px_3px_0_0_rgba(0,0,0,0.1)]"
            >
              {isPending ? 'Creating...' : 'Create vault'}
            </Button>
            <Button variant="outline" asChild className="border-2">
              <Link href="/dashboard/vaults">Cancel</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
