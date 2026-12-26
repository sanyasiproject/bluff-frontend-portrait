import { useCallback, useEffect, useState } from 'react';
import { ADMIN_QUERIES_EVENT, type AdminQueriesResponse } from '../types';
import { ApiError, api, errorText } from './api';
import { socket } from './socket';

// Admin → 📨 Queries: everything players write to the admins, one inbox shared by every admin (GET /api/admin/queries).
// The panel reads the newest page once for the tab's red count and the list; the server says when to read again

/** runs `again` when a player writes or an admin answers, and when this phone is back online */
export function useQueriesEvent(again: () => void): void {
  useEffect(() => {
    socket.on(ADMIN_QUERIES_EVENT, again);
    socket.on('connect', again);
    return () => {
      socket.off(ADMIN_QUERIES_EVENT, again);
      socket.off('connect', again);
    };
  }, [again]);
}

export interface QueriesInbox {
  /** the newest page (null while loading) */
  first: AdminQueriesResponse | null;
  /** the server has no Queries yet (404) */
  old: boolean;
  error: string;
  reload: () => void;
}

/** the newest page of the inbox, kept fresh by the server's event */
export function useQueriesInbox(token: string | null): QueriesInbox {
  const [first, setFirst] = useState<AdminQueriesResponse | null>(null);
  const [old, setOld] = useState(false);
  const [error, setError] = useState('');
  const reload = useCallback(() => {
    if (!token) return;
    api<AdminQueriesResponse>('/admin/queries', { token })
      .then((res) => {
        setFirst(res);
        setError('');
      })
      .catch((err) => {
        if (err instanceof ApiError && err.status === 404) setOld(true);
        else setError(errorText(err));
      });
  }, [token]);
  useEffect(() => reload(), [reload]);
  useQueriesEvent(reload);
  return { first, old, error, reload };
}
