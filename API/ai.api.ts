import api from './middleware';
import { AxiosError } from 'axios';

export const enhanceAnnotation = async (
  vaultId: string,
  sourceId: string,
  contentMarkdown: string
) => {
  try {
    const { data } = await api.post(
      `/vault/${vaultId}/source/${sourceId}/annotation/enhance`,
      { contentMarkdown },
      { withCredentials: true }
    );
    if (data?.success) {
      return { success: true, response: data.data.enhancedMarkdown as string };
    }
    return { success: false, response: data?.message || 'Failed to enhance annotation' };
  } catch (error) {
    if (error instanceof AxiosError) {
      return {
        success: false,
        response: error.response?.data?.message || 'Failed to enhance annotation',
      };
    }
    return { success: false, response: 'Failed to enhance annotation' };
  }
};
