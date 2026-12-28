import api from './middleware';
import { AxiosError } from 'axios';

export interface Source {
  id: string;
  vaultId: string;
  title: string;
  authors?: string[];
  publication?: string | null;
  year?: number | null;
  externalUrl?: string | null;
  sourceType?: string;
  fileId?: string | null;
  file?: { fileName: string; fileUrl: string; fileSize: number } | null;
  createdAt: string;
  updatedAt: string;
}

export const getSources = async (vaultId: string, params?: { page?: number; limit?: number }) => {
  try {
    const { data } = await api.get(`/vault/${vaultId}/source`, {
      params,
      withCredentials: true,
    });
    if (data?.success) {
      return {
        success: true,
        response: data.data as { sources: Source[]; total: number; page: number; limit: number },
      };
    }
    return { success: false, response: data?.message || 'Failed to get sources' };
  } catch (error) {
    if (error instanceof AxiosError) {
      return {
        success: false,
        response: error.response?.data?.message || 'Failed to get sources',
      };
    }
    return { success: false, response: 'Failed to get sources' };
  }
};

export const createSource = async (
  vaultId: string,
  payload: {
    title: string;
    authors?: string[];
    publication?: string;
    year?: number;
    externalUrl?: string;
    sourceType?: string;
    file?: File;
  }
) => {
  try {
    const formData = new FormData();
    formData.append('title', payload.title);
    if (payload.authors?.length) formData.append('authors', JSON.stringify(payload.authors));
    if (payload.publication) formData.append('publication', payload.publication);
    if (payload.year) formData.append('year', String(payload.year));
    if (payload.externalUrl) formData.append('externalUrl', payload.externalUrl);
    if (payload.sourceType) formData.append('sourceType', payload.sourceType);
    if (payload.file) formData.append('file', payload.file);

    const { data } = await api.post(`/vault/${vaultId}/source`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      withCredentials: true,
    });
    if (data?.success) {
      return { success: true, response: data.data as Source };
    }
    return { success: false, response: data?.message || 'Failed to create source' };
  } catch (error) {
    if (error instanceof AxiosError) {
      return {
        success: false,
        response: error.response?.data?.message || 'Failed to create source',
      };
    }
    return { success: false, response: 'Failed to create source' };
  }
};
