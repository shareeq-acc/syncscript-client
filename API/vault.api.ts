import api from './middleware';
import { AxiosError } from 'axios';

export interface VaultMemberWithUser {
  id: string;
  role: string;
  user: { id: string; name: string; email: string; avatar: string | null };
}

export interface Vault {
  id: string;
  name: string;
  description: string | null;
  privacy: string;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
  owner: { id: string; name: string; email: string; avatar: string | null };
  _count: { members: number; files: number; sources: number };
  myRole?: string;
  /** Present when fetching single vault (GET /vault/:id) */
  members?: VaultMemberWithUser[];
}

export type VaultMemberRole = 'CONTRIBUTOR' | 'VIEWER';

export const addVaultMember = async (
  vaultId: string,
  payload: { userId: string; role: VaultMemberRole }
) => {
  try {
    const { data } = await api.post(`/vault/${vaultId}/members`, payload, {
      withCredentials: true,
    });
    if (data?.success) {
      return { success: true, response: data.data as { vaultId: string; userId: string; role: string } };
    }
    return { success: false, response: data?.message || 'Failed to add member' };
  } catch (error) {
    if (error instanceof AxiosError) {
      return {
        success: false,
        response: error.response?.data?.message || 'Failed to add member',
      };
    }
    return { success: false, response: 'Failed to add member' };
  }
};

export const getVaults = async () => {
  try {
    const { data } = await api.get('/vault', { withCredentials: true });
    if (data?.success) {
      return { success: true, response: data.data as Vault[] };
    }
    return { success: false, response: data?.message || 'Failed to get vaults' };
  } catch (error) {
    if (error instanceof AxiosError) {
      return {
        success: false,
        response: error.response?.data?.message || 'Failed to get vaults',
      };
    }
    return { success: false, response: 'Failed to get vaults' };
  }
};

export const getVault = async (id: string) => {
  try {
    const { data } = await api.get(`/vault/${id}`, { withCredentials: true });
    if (data?.success) {
      return { success: true, response: data.data as Vault };
    }
    return { success: false, response: data?.message || 'Failed to get vault' };
  } catch (error) {
    if (error instanceof AxiosError) {
      return {
        success: false,
        response: error.response?.data?.message || 'Failed to get vault',
      };
    }
    return { success: false, response: 'Failed to get vault' };
  }
};

export const createVault = async (payload: { name: string; description?: string; privacy?: string }) => {
  try {
    const { data } = await api.post('/vault', payload, { withCredentials: true });
    if (data?.success) {
      return { success: true, response: data.data as Vault };
    }
    return { success: false, response: data?.message || 'Failed to create vault' };
  } catch (error) {
    if (error instanceof AxiosError) {
      return {
        success: false,
        response: error.response?.data?.message || 'Failed to create vault',
      };
    }
    return { success: false, response: 'Failed to create vault' };
  }
};
