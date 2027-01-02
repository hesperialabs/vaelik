'use client';

import { useSyncExternalStore } from 'react';

function listen(change: () => void) {
  window.addEventListener('hashchange', change);
  window.addEventListener('popstate', change);
  return () => {
    window.removeEventListener('hashchange', change);
    window.removeEventListener('popstate', change);
  };
}
const server = () => '';
const href = () => window.location.href;
export function usePageUrl() {
  const raw = useSyncExternalStore(listen, href, server);
  return raw ? new URL(raw) : null;
}
