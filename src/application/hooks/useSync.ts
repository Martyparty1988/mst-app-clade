import { useState, useEffect } from 'react';
import { getSyncService } from '../../data/sync/SyncService';

/**
 * Hook pro přístup k informacím o synchronizaci
 */
export function useSync() {
    const [isOnline, setIsOnline] = useState(navigator.onLine);
    const syncService = getSyncService();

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

    const syncNow = async () => {
        if (isOnline) {
            await syncService.syncPendingItems();
        }
    };

    return {
        isOnline,
        syncNow
    };
}
