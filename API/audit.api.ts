import api from './middleware';
import { AxiosError } from 'axios';

export type AuditAction =
  | 'VAULT_CREATED'
  | 'VAULT_UPDATED'
  | 'VAULT_DELETED'
  | 'MEMBER_ADDED'
  | 'MEMBER_REMOVED'
  | 'MEMBER_ROLE_CHANGED'
  | 'FILE_UPLOADED'
  | 'FILE_DELETED'
  | 'SOURCE_ADDED'
  | 'SOURCE_UPDATED'
  | 'SOURCE_DELETED'
  | 'ANNOTATION_ADDED'
  | 'ANNOTATION_UPDATED'
  | 'ANNOTATION_DELETED'
  | 'RELATIONSHIP_CREATED'
  | 'RELATIONSHIP_DELETED';

export interface AuditLog {
  id: string;
  vaultId: string;
  userId: string;
  action: AuditAction;
  entityType: string;
  entityId: string;
  details: any;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: string;
  user: {
    id: string;
    name: string;
    email: string;
    avatar: string | null;
  };
}

export interface UserStats {
  user: {
    id: string;
    name: string;
    email: string;
    avatar: string | null;
  };
  actionCounts: Record<string, number>;
  totalCount: number;
}

export const getVaultStats = async (vaultId: string) => {
  try {
    const { data } = await api.get(`/vault/${vaultId}/stats`, {
      withCredentials: true,
    });
    if (data?.success) {
      return { success: true, response: data.data as UserStats[] };
    }
    return { success: false, response: data?.message || 'Failed to get vault stats' };
  } catch (error) {
    if (error instanceof AxiosError) {
      return {
        success: false,
        response: error.response?.data?.message || 'Failed to get vault stats',
      };
    }
    return { success: false, response: 'Failed to get vault stats' };
  }
};

export const getAuditLogs = async (
  vaultId: string,
  params?: { limit?: number; offset?: number; action?: string }
) => {
  try {
    const { data } = await api.get(`/vault/${vaultId}/audit`, {
      params,
      withCredentials: true,
    });
    if (data?.success) {
      return { success: true, response: data.data as AuditLog[] };
    }
    return { success: false, response: data?.message || 'Failed to get audit logs' };
  } catch (error) {
    if (error instanceof AxiosError) {
      return {
        success: false,
        response: error.response?.data?.message || 'Failed to get audit logs',
      };
    }
    return { success: false, response: 'Failed to get audit logs' };
  }
};
