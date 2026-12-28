'use client';

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { TOKEN_KEY } from '@/lib/constants';
import { getSocketBaseUrl, COLLABORATION_NAMESPACE } from '@/lib/socket-url';

export type AnnotationDraftPayload = {
  contentMarkdown?: string;
  pageReference?: number | null;
  sectionReference?: string | null;
};

export type VaultAddedNotification = {
  id: string;
  vaultId: string;
  vaultName: string;
  addedByName: string;
  at: number;
};

const NOTIFICATION_VAULT_ADDED = 'notification:vault_added';

type CollaborationContextValue = {
  socket: Socket | null;
  isConnected: boolean;
  joinVault: (vaultId: string) => void;
  leaveVault: (vaultId: string) => void;
  startEditing: (vaultId: string, annotationId: string) => void;
  stopEditing: (vaultId: string, annotationId: string) => void;
  /** Emit live draft so other users see content changes in real time */
  emitAnnotationDraft: (
    vaultId: string,
    annotationId: string,
    draft: AnnotationDraftPayload,
  ) => void;
  currentVaultId: string | null;
  /** Push notifications (e.g. added to vault) */
  notifications: VaultAddedNotification[];
  dismissNotification: (id: string) => void;
};

export const CollaborationContext = createContext<CollaborationContextValue | null>(null);

export function CollaborationProvider({ children }: { children: React.ReactNode }) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [currentVaultId, setCurrentVaultId] = useState<string | null>(null);
  const [notifications, setNotifications] = useState<VaultAddedNotification[]>([]);
  const socketRef = useRef<Socket | null>(null);

  const dismissNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem(TOKEN_KEY) : null;
    if (!token) return;

    const baseUrl = getSocketBaseUrl();
    const s = io(baseUrl + COLLABORATION_NAMESPACE, {
      auth: { token },
      withCredentials: true,
      transports: ['websocket', 'polling'],
    });
    socketRef.current = s;
    setSocket(s);

    const onConnect = () => {
      setIsConnected(true);
      s.emit('joinUser', (res: { success?: boolean }) => {
        if (res?.success) {
          // Joined user room for push notifications
        }
      });
    };
    s.on('connect', onConnect);
    s.on('disconnect', () => setIsConnected(false));

    s.on(NOTIFICATION_VAULT_ADDED, (payload: { vaultId: string; vaultName: string; addedByName: string }) => {
      setNotifications((prev) => [
        {
          id: `${payload.vaultId}-${Date.now()}`,
          vaultId: payload.vaultId,
          vaultName: payload.vaultName,
          addedByName: payload.addedByName,
          at: Date.now(),
        },
        ...prev.slice(0, 49),
      ]);
    });

    if (s.connected) onConnect();

    return () => {
      s.off('connect', onConnect);
      s.off(NOTIFICATION_VAULT_ADDED);
      s.removeAllListeners();
      s.close();
      socketRef.current = null;
      setSocket(null);
      setIsConnected(false);
      setCurrentVaultId(null);
    };
  }, []);

  const joinVault = useCallback((vaultId: string) => {
    const s = socketRef.current;
    if (!s) return;
    s.emit('joinVault', { vaultId }, (res: { success?: boolean }) => {
      if (res?.success) setCurrentVaultId(vaultId);
    });
  }, []);

  const leaveVault = useCallback((vaultId: string) => {
    const s = socketRef.current;
    if (s) s.emit('leaveVault', { vaultId });
    setCurrentVaultId((id) => (id === vaultId ? null : id));
  }, []);

  const startEditing = useCallback((vaultId: string, annotationId: string) => {
    socketRef.current?.emit('startEditing', { vaultId, annotationId });
  }, []);

  const stopEditing = useCallback((vaultId: string, annotationId: string) => {
    socketRef.current?.emit('stopEditing', { vaultId, annotationId });
  }, []);

  const emitAnnotationDraft = useCallback(
    (vaultId: string, annotationId: string, draft: AnnotationDraftPayload) => {
      socketRef.current?.emit('annotation:draft', {
        vaultId,
        annotationId,
        contentMarkdown: draft.contentMarkdown,
        pageReference: draft.pageReference,
        sectionReference: draft.sectionReference,
      });
    },
    [],
  );

  const value: CollaborationContextValue = {
    socket,
    isConnected,
    joinVault,
    leaveVault,
    startEditing,
    stopEditing,
    emitAnnotationDraft,
    currentVaultId,
    notifications,
    dismissNotification,
  };

  return (
    <CollaborationContext.Provider value={value}>
      {children}
    </CollaborationContext.Provider>
  );
}

export function useCollaboration() {
  const ctx = useContext(CollaborationContext);
  if (!ctx) throw new Error('useCollaboration must be used within CollaborationProvider');
  return ctx;
}
