import {
    collection,
    doc,
    setDoc,
    deleteDoc,
    onSnapshot,
    query,
    where,
    Timestamp,
    serverTimestamp,
    writeBatch
} from 'firebase/firestore';
import { firestore } from '../firebase/config';
import { getSyncQueueRepository } from '../repositories/sync-queue.repository';
import { getProjectRepository } from '../repositories/project.repository';
import { getDatabase, type SyncQueueItem, type SyncEntityType } from '../database';

/**
 * Service for handling synchronization between local Dexie DB and Firebase Firestore
 */
class SyncService {
    private isOnline: boolean = navigator.onLine;
    private syncQueueRepo = getSyncQueueRepository();
    private isSyncing: boolean = false;
    private unsubscribeListeners: (() => void)[] = [];

    constructor() {
        window.addEventListener('online', this.handleOnline);
        window.addEventListener('offline', this.handleOffline);

        // Initial sync if online
        if (this.isOnline) {
            this.syncPendingItems();
            this.startListeners();
        }
    }

    private handleOnline = () => {
        console.log('App is online. Starting sync...');
        this.isOnline = true;
        this.syncPendingItems();
        this.startListeners();
    }

    private handleOffline = () => {
        console.log('App is offline. Pausing sync...');
        this.isOnline = false;
        this.stopListeners();
    }

    /**
     * Process all pending items in the sync queue
     */
    public async syncPendingItems() {
        if (this.isSyncing || !this.isOnline) return;

        this.isSyncing = true;
        const pendingResult = await this.syncQueueRepo.getPending();

        if (!pendingResult.success) {
            console.error('Failed to get pending sync items:', pendingResult.error);
            this.isSyncing = false;
            return;
        }

        const items = pendingResult.data;
        console.log(`Found ${items.length} pending items to sync.`);

        for (const item of items) {
            if (!this.isOnline) break; // Stop if we go offline during sync

            try {
                await this.processQueueItem(item);
                if (item.id) {
                    await this.syncQueueRepo.markCompleted(item.id);
                }
            } catch (error) {
                console.error(`Failed to sync item ${item.id}:`, error);
                if (item.id) {
                    await this.syncQueueRepo.markFailed(item.id, String(error));
                }
            }
        }

        this.isSyncing = false;
    }

    /**
     * Process a single queue item
     */
    private async processQueueItem(item: SyncQueueItem) {
        const { entityType, entityId, operation, payload } = item;

        // Map entityType to Firestore collection name
        const collectionName = this.getCollectionName(entityType);
        if (!collectionName) {
            throw new Error(`Unknown collection for entity type: ${entityType}`);
        }

        const docRef = doc(firestore, collectionName, entityId);

        if (operation === 'delete') {
            await deleteDoc(docRef);
        } else {
            // For create/update, we merge the payload with server timestamp
            const data = payload as any;

            // Ensure we don't sync Dexie specific fields if they leak into payload
            // But typically payload should be clean UpdateDto or Entity

            await setDoc(docRef, {
                ...data,
                updatedAt: serverTimestamp(), // Use server timestamp for consistency
                _lastModifiedBy: 'client' // Marker to avoid echo loops if needed
            }, { merge: true });
        }
    }

    /**
     * Start real-time listeners for Firestore collections
     */
    public startListeners() {
        this.stopListeners(); // Ensure clean slate

        console.log('Starting Firestore listeners...');

        // 1. Projects Listener
        const projectsUnsub = onSnapshot(collection(firestore, 'projects'), async (snapshot) => {
            const repo = getProjectRepository();

            for (const change of snapshot.docChanges()) {
                const data = change.doc.data();
                const projectId = change.doc.id;

                // Simple logic: If remote changes, update local. 
                // In a real app, you might check timestamps to avoid overwriting newer local changes if race conditions exist.
                if (change.type === 'added' || change.type === 'modified') {
                    // We need to convert Firestore Timestamp to number for Dexie
                    // Assuming data structure matches domain Project type approximately
                    // Ideally use a Mapper here.

                    // @ts-ignore - simplistic mapping for now
                    await getDatabase().projects.put({ ...data, id: projectId });
                } else if (change.type === 'removed') {
                    await getDatabase().projects.delete(projectId);
                }
            }
        });
        this.unsubscribeListeners.push(projectsUnsub);

        // 2. Conversations Listener
        const conversationsUnsub = onSnapshot(collection(firestore, 'conversations'), async (snapshot) => {
            for (const change of snapshot.docChanges()) {
                const data = change.doc.data();
                const id = change.doc.id;

                if (change.type === 'added' || change.type === 'modified') {
                    // @ts-ignore
                    await getDatabase().conversations.put({ ...data, id });
                } else if (change.type === 'removed') {
                    await getDatabase().conversations.delete(id);
                }
            }
        });
        this.unsubscribeListeners.push(conversationsUnsub);

        // 3. Messages Listener
        const messagesUnsub = onSnapshot(collection(firestore, 'messages'), async (snapshot) => {
            for (const change of snapshot.docChanges()) {
                const data = change.doc.data();
                const id = change.doc.id;

                if (change.type === 'added' || change.type === 'modified') {
                    // @ts-ignore
                    await getDatabase().messages.put({ ...data, id });
                } else if (change.type === 'removed') {
                    await getDatabase().messages.delete(id);
                }
            }
        });
        this.unsubscribeListeners.push(messagesUnsub);
    }

    public stopListeners() {
        this.unsubscribeListeners.forEach(unsub => unsub());
        this.unsubscribeListeners = [];
    }

    private getCollectionName(entityType: SyncEntityType): string | null {
        switch (entityType) {
            case 'project': return 'projects';
            case 'table': return 'tables';
            case 'tableWorkState': return 'tableWorkStates';
            case 'workRecord': return 'workRecords';
            case 'conversation': return 'conversations';
            case 'message': return 'messages';
            default: return null;
        }
    }
}

// Singleton instance
let instance: SyncService | null = null;

export function getSyncService(): SyncService {
    if (!instance) {
        instance = new SyncService();
    }
    return instance;
}
