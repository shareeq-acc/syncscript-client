'use client';

import { useEffect, useRef } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { getCurrentUser } from '@/API/user.api';

/** On mount: if we have a token but no user (e.g. after reload), fetch current user so we stay logged in. */
export function AuthRehydrate() {
  const ran = useRef(false);
  const { token, user, setUser, logout } = useAuthStore();

  useEffect(() => {
    if (ran.current || !token || user) return;
    ran.current = true;
    getCurrentUser().then((res) => {
      if (res.success) setUser(res.response);
      else logout();
    });
  }, [token, user, setUser, logout]);

  return null;
}
