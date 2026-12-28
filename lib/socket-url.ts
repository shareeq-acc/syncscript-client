/** Base URL for Socket.IO (server origin, no path). */
export function getSocketBaseUrl(): string {
  const api = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';
  try {
    return new URL(api).origin;
  } catch {
    return 'http://localhost:8000';
  }
}

export const COLLABORATION_NAMESPACE = '/collaboration';
