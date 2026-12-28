import api from './middleware';
import { AxiosError } from 'axios';

export interface Annotation {
  id: string;
  sourceId: string;
  vaultId: string;
  userId: string;
  contentMarkdown: string;
  contentHtml: string;
  pageReference: number | null;
  sectionReference: string | null;
  version: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  author: {
    id: string;
    name: string;
    email: string;
    avatar: string | null;
  };
  source: {
    id: string;
    title: string;
    sourceType: string;
  };
}

export const getAnnotations = async (
  vaultId: string,
  sourceId: string,
  params?: { page?: number; limit?: number }
) => {
  try {
    const { data } = await api.get(`/vault/${vaultId}/source/${sourceId}/annotation`, {
      params,
      withCredentials: true,
    });
    if (data?.success) {
      return {
        success: true,
        response: data.data as {
          annotations: Annotation[];
          total: number;
          page: number;
          limit: number;
        },
      };
    }
    return { success: false, response: data?.message || 'Failed to get annotations' };
  } catch (error) {
    if (error instanceof AxiosError) {
      return {
        success: false,
        response: error.response?.data?.message || 'Failed to get annotations',
      };
    }
    return { success: false, response: 'Failed to get annotations' };
  }
};

export const createAnnotation = async (
  vaultId: string,
  sourceId: string,
  payload: {
    contentMarkdown: string;
    contentHtml?: string;
    pageReference?: number;
    sectionReference?: string;
  }
) => {
  try {
    const { data } = await api.post(
      `/vault/${vaultId}/source/${sourceId}/annotation`,
      payload,
      { withCredentials: true }
    );
    if (data?.success) {
      return { success: true, response: data.data as Annotation };
    }
    return { success: false, response: data?.message || 'Failed to create annotation' };
  } catch (error) {
    if (error instanceof AxiosError) {
      return {
        success: false,
        response: error.response?.data?.message || 'Failed to create annotation',
      };
    }
    return { success: false, response: 'Failed to create annotation' };
  }
};

export const updateAnnotation = async (
  vaultId: string,
  sourceId: string,
  annotationId: string,
  payload: {
    contentMarkdown?: string;
    contentHtml?: string;
    pageReference?: number;
    sectionReference?: string;
  }
) => {
  try {
    const { data } = await api.put(
      `/vault/${vaultId}/source/${sourceId}/annotation/${annotationId}`,
      payload,
      { withCredentials: true }
    );
    if (data?.success) {
      return { success: true, response: data.data as Annotation };
    }
    return { success: false, response: data?.message || 'Failed to update annotation' };
  } catch (error) {
    if (error instanceof AxiosError) {
      return {
        success: false,
        response: error.response?.data?.message || 'Failed to update annotation',
      };
    }
    return { success: false, response: 'Failed to update annotation' };
  }
};

export const deleteAnnotation = async (
  vaultId: string,
  sourceId: string,
  annotationId: string
) => {
  try {
    const { data } = await api.delete(
      `/vault/${vaultId}/source/${sourceId}/annotation/${annotationId}`,
      { withCredentials: true }
    );
    if (data?.success) {
      return { success: true, response: data.data as { id: string } };
    }
    return { success: false, response: data?.message || 'Failed to delete annotation' };
  } catch (error) {
    if (error instanceof AxiosError) {
      return {
        success: false,
        response: error.response?.data?.message || 'Failed to delete annotation',
      };
    }
    return { success: false, response: 'Failed to delete annotation' };
  }
};
