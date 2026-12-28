import api from './middleware';
import { AxiosError } from 'axios';

export type CitationFormat = 'APA' | 'MLA' | 'CHICAGO' | 'HARVARD';

export interface Citation {
  id: string;
  sourceId: string;
  format: CitationFormat;
  citation: string;
  generatedAt: string;
  updatedAt: string;
  source: {
    id: string;
    title: string;
    sourceType: string;
  };
}

export const getCitations = async (vaultId: string, sourceId: string) => {
  try {
    const { data } = await api.get(`/vault/${vaultId}/source/${sourceId}/citation`, {
      withCredentials: true,
    });
    if (data?.success) {
      return { success: true, response: data.data as Citation[] };
    }
    return { success: false, response: data?.message || 'Failed to get citations' };
  } catch (error) {
    if (error instanceof AxiosError) {
      return {
        success: false,
        response: error.response?.data?.message || 'Failed to get citations',
      };
    }
    return { success: false, response: 'Failed to get citations' };
  }
};

export const createCitation = async (
  vaultId: string,
  sourceId: string,
  payload: {
    format: CitationFormat;
    citation: string;
  }
) => {
  try {
    const { data } = await api.post(
      `/vault/${vaultId}/source/${sourceId}/citation`,
      payload,
      { withCredentials: true }
    );
    if (data?.success) {
      return { success: true, response: data.data as Citation };
    }
    return { success: false, response: data?.message || 'Failed to create citation' };
  } catch (error) {
    if (error instanceof AxiosError) {
      return {
        success: false,
        response: error.response?.data?.message || 'Failed to create citation',
      };
    }
    return { success: false, response: 'Failed to create citation' };
  }
};

export const updateCitation = async (
  vaultId: string,
  sourceId: string,
  citationId: string,
  payload: {
    citation: string;
  }
) => {
  try {
    const { data } = await api.put(
      `/vault/${vaultId}/source/${sourceId}/citation/${citationId}`,
      payload,
      { withCredentials: true }
    );
    if (data?.success) {
      return { success: true, response: data.data as Citation };
    }
    return { success: false, response: data?.message || 'Failed to update citation' };
  } catch (error) {
    if (error instanceof AxiosError) {
      return {
        success: false,
        response: error.response?.data?.message || 'Failed to update citation',
      };
    }
    return { success: false, response: 'Failed to update citation' };
  }
};

export const deleteCitation = async (
  vaultId: string,
  sourceId: string,
  citationId: string
) => {
  try {
    const { data } = await api.delete(
      `/vault/${vaultId}/source/${sourceId}/citation/${citationId}`,
      { withCredentials: true }
    );
    if (data?.success) {
      return { success: true, response: data.data as { id: string } };
    }
    return { success: false, response: data?.message || 'Failed to delete citation' };
  } catch (error) {
    if (error instanceof AxiosError) {
      return {
        success: false,
        response: error.response?.data?.message || 'Failed to delete citation',
      };
    }
    return { success: false, response: 'Failed to delete citation' };
  }
};
