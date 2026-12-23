import { useEffect, useState } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { SystemBadge } from './SystemBadge';

const hasIndexedDb =
  typeof window !== 'undefined' && typeof window.indexedDB !== 'undefined';

export function SystemStatusIndicator({
  compact = false,
}: {
  compact?: boolean;
}) {
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );

  const {
    offlineReady: [offlineReady],
  } = useRegisterSW();

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (!isOnline) {
    return (
      <SystemBadge variant="primary" dot>
        {compact ? 'OFFLINE' : 'OFFLINE MODE // DEXIE'}
      </SystemBadge>
    );
  }

  if (offlineReady) {
    return (
      <SystemBadge variant="success" dot>
        {compact ? 'PWA READY' : 'OFFLINE CACHE // READY'}
      </SystemBadge>
    );
  }

  return (
    <SystemBadge variant="neutral" dot>
      {compact
        ? 'IDB'
        : hasIndexedDb
          ? 'INDEXEDDB // ONLINE'
          : 'STORAGE // RESTRICTED'}
    </SystemBadge>
  );
}
