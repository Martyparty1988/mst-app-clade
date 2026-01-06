/**
 * MST Chat Repository
 * 
 * Přístup k chat datům přes Dexie.
 * Offline-first - všechna data nejdřív lokálně.
 */

import { getDatabase } from '../database';
import Dexie from 'dexie';
import type {
  ConversationRecord,
  MessageRecord,
  ChatUserRecord,
  DraftRecord,
} from '../database/chat-schema';
import { getSyncQueueRepository } from './sync-queue.repository';
import { getSyncService } from '../sync/SyncService';

/**
 * Chat Repository
 */
export const chatRepository = {
  // ============ CONVERSATIONS ============

  /**
   * Získat všechny konverzace seřazené podle poslední aktivity
   */
  async getConversations(): Promise<ConversationRecord[]> {
    const db = getDatabase();
    // Dexie orderBy sorts ascending, so we reverse for descending (newest first)
    const conversations = await db.conversations.orderBy('updatedAt').reverse().toArray();

    // Sort pinned to top manually if needed, or rely on another index. 
    // Let's do in-memory sort for pinned since it's small list usually
    return conversations.sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      return 0; // Already sorted by updatedBy
    });
  },

  /**
   * Získat konverzaci podle ID
   */
  async getConversationById(id: string): Promise<ConversationRecord | undefined> {
    return getDatabase().conversations.get(id);
  },

  /**
   * Získat konverzace pro projekt
   */
  async getConversationsByProjectId(projectId: string): Promise<ConversationRecord[]> {
    return getDatabase().conversations.where('projectId').equals(projectId).toArray();
  },

  /**
   * Získat direct konverzaci mezi dvěma uživateli
   * Toto je složitější v NoSQL/Dexie bez JOINu.
   * Pro zjednodušení assume ID konverzace je deterministické např. "direct_minId_maxId"
   * Nebo musíme projít participants.
   */
  async getDirectConversation(
    userId1: string,
    userId2: string
  ): Promise<ConversationRecord | undefined> {
    const db = getDatabase();
    // Zkusíme najít podle type 'direct' a pak filtrovat
    // V reálu by bylo lepší mít ID konverzace jako `direct_${uid1}_${uid2}` (sorted)
    const [u1, u2] = [userId1, userId2].sort();
    const potentialId = `direct_${u1}_${u2}`;

    const conv = await db.conversations.get(potentialId);
    if (conv) return conv;

    // Fallback: search all direct
    const directs = await db.conversations.where('type').equals('direct').toArray();
    // Check participants logic here if needed... skipping for now assuming ID convention or participants check
    return undefined;
  },

  /**
   * Vytvořit konverzaci
   */
  async createConversation(
    conversation: Omit<ConversationRecord, 'createdAt' | 'updatedAt' | 'unreadCount'>
  ): Promise<ConversationRecord> {
    const now = Date.now();
    const newConversation: ConversationRecord = {
      ...conversation,
      unreadCount: 0,
      createdAt: now,
      updatedAt: now,
    };

    await getDatabase().conversations.put(newConversation);

    // Queue for sync
    await getSyncQueueRepository().enqueue(
      'conversation',
      newConversation.id,
      'create',
      newConversation
    );
    getSyncService().syncPendingItems();

    return newConversation;
  },

  /**
   * Aktualizovat konverzaci
   */
  async updateConversation(
    id: string,
    updates: Partial<ConversationRecord>
  ): Promise<ConversationRecord | undefined> {
    const db = getDatabase();
    await db.conversations.update(id, { ...updates, updatedAt: Date.now() });

    const updated = await db.conversations.get(id);

    if (updated) {
      await getSyncQueueRepository().enqueue(
        'conversation',
        id,
        'update',
        updates
      );
      getSyncService().syncPendingItems();
    }

    return updated;
  },

  /**
   * Označit konverzaci jako přečtenou
   */
  async markConversationAsRead(id: string): Promise<void> {
    await getDatabase().conversations.update(id, { unreadCount: 0 });
    // Local only update usually? Or sync read status?
    // Sync read status is better.
    // TODO: Implement read receipts sync if needed.
  },

  /**
   * Připnout/odepnout konverzaci
   */
  async togglePinConversation(id: string): Promise<void> {
    const conv = await getDatabase().conversations.get(id);
    if (conv) {
      await this.updateConversation(id, { isPinned: !conv.isPinned });
    }
  },

  /**
   * Ztlumit/odtlumit konverzaci
   */
  async toggleMuteConversation(id: string): Promise<void> {
    const conv = await getDatabase().conversations.get(id);
    if (conv) {
      await this.updateConversation(id, { isMuted: !conv.isMuted });
    }
  },

  // ============ MESSAGES ============

  /**
   * Získat zprávy konverzace
   */
  async getMessages(
    conversationId: string,
    options: { limit?: number; before?: number } = {}
  ): Promise<MessageRecord[]> {
    const { limit = 50, before } = options;
    const db = getDatabase();

    let collection = db.messages
      .where('[conversationId+sentAt]')
      .between(
        [conversationId, Dexie.minKey],
        [conversationId, before || Dexie.maxKey],
        true, // include lower
        false // exclude upper (if before is set)
      )
      .reverse(); // Newest first

    if (limit) {
      collection = collection.limit(limit);
    }

    const messages = await collection.toArray();
    // Reverse back to oldest first for display if needed, but UI usually expects array
    // Let's return as is (descending) or reverse? Hook expects array.
    // Usually messages are list from top to bottom (old to new).
    return messages.reverse();
  },

  /**
   * Získat zprávu podle ID
   */
  async getMessageById(id: string): Promise<MessageRecord | undefined> {
    return getDatabase().messages.get(id);
  },

  /**
   * Odeslat zprávu
   */
  async sendMessage(
    message: Omit<MessageRecord, 'sentAt' | 'status' | 'readBy' | 'isDeleted' | 'isEdited'>
  ): Promise<MessageRecord> {
    const db = getDatabase();
    const now = Date.now();

    const newMessage: MessageRecord = {
      ...message,
      status: 'sending',
      sentAt: now,
      readBy: [],
      isDeleted: false,
      isEdited: false,
    };

    await db.transaction('rw', [db.messages, db.conversations, db.syncQueue], async () => {
      // 1. Save message
      await db.messages.add(newMessage);

      // 2. Update conversation info
      await db.conversations.update(message.conversationId, {
        lastMessageId: newMessage.id,
        lastMessageText: newMessage.text || (newMessage.type === 'image' ? 'Obrázek' : 'Soubor'),
        lastMessageSenderId: newMessage.senderId,
        lastMessageAt: now,
        updatedAt: now
      });

      // 3. Queue sync
      await getSyncQueueRepository().enqueue(
        'message',
        newMessage.id,
        'create',
        newMessage
      );
    });

    getSyncService().syncPendingItems();
    return newMessage;
  },

  /**
   * Aktualizovat stav zprávy
   */
  async updateMessageStatus(
    id: string,
    status: MessageRecord['status']
  ): Promise<void> {
    const updates: any = { status };
    if (status === 'delivered') updates.deliveredAt = Date.now();

    await getDatabase().messages.update(id, updates);
  },

  /**
   * Označit zprávy jako přečtené
   */
  async markMessagesAsRead(conversationId: string, userId: string): Promise<void> {
    // This is complex in Dexie/NoSQL. 
    // We need to find messages where readBy does NOT include userId.
    // Filter in memory for now or careful query.
    // Optimisation: Only check last N messages.

    const db = getDatabase();
    const unreadMessages = await db.messages
      .where('conversationId')
      .equals(conversationId)
      .filter(m => !m.readBy.includes(userId))
      .toArray();

    if (unreadMessages.length === 0) return;

    await db.transaction('rw', db.messages, async () => {
      for (const msg of unreadMessages) {
        // Need unique array
        const newReadBy = [...msg.readBy, userId];
        await db.messages.update(msg.id, {
          readBy: newReadBy,
          status: 'read'
        });

        // Queue sync for EACH message? Expensive.
        // Maybe just one sync item for "Read up to X"?
        // For now, simpler: do nothing here strictly for sync or rely on remote side to emit 'read'. 
        // If we want to sync 'read' status:
        // await getSyncQueueRepository().enqueue(...)
      }
    });
  },

  /**
   * Smazat zprávu (soft delete)
   */
  async deleteMessage(id: string): Promise<void> {
    await getDatabase().messages.update(id, {
      isDeleted: true,
      text: undefined,
      mediaUrl: undefined
    });
  },

  /**
   * Editovat zprávu
   */
  async editMessage(id: string, newText: string): Promise<void> {
    await getDatabase().messages.update(id, {
      text: newText,
      isEdited: true
    });
  },

  // ============ USERS ============

  /**
   * Získat uživatele
   */
  async getUsers(): Promise<ChatUserRecord[]> {
    return getDatabase().chatUsers.toArray();
  },

  /**
   * Získat uživatele podle ID
   */
  async getUserById(id: string): Promise<ChatUserRecord | undefined> {
    return getDatabase().chatUsers.get(id);
  },

  /**
   * Získat uživatele podle IDs
   */
  async getUsersByIds(ids: readonly string[]): Promise<ChatUserRecord[]> {
    return getDatabase().chatUsers.where('id').anyOf([...ids]).toArray();
  },

  /**
   * Uložit/aktualizovat uživatele
   */
  async saveUser(user: ChatUserRecord): Promise<void> {
    await getDatabase().chatUsers.put(user);
  },

  // ============ DRAFTS ============

  /**
   * Získat draft pro konverzaci
   */
  async getDraft(conversationId: string): Promise<DraftRecord | undefined> {
    return getDatabase().messageDrafts.get(conversationId);
  },

  /**
   * Uložit draft
   */
  async saveDraft(draft: DraftRecord): Promise<void> {
    await getDatabase().messageDrafts.put({
      ...draft,
      updatedAt: Date.now(),
    });
  },

  /**
   * Smazat draft
   */
  async deleteDraft(conversationId: string): Promise<void> {
    await getDatabase().messageDrafts.delete(conversationId);
  },

  // ============ HELPERS ============

  /**
   * Počet nepřečtených celkem
   */
  async getTotalUnreadCount(): Promise<number> {
    // TODO: Improve performance with index or separate count table
    const convs = await this.getConversations();
    return convs
      .filter((c) => !c.isMuted)
      .reduce((sum, c) => sum + c.unreadCount, 0);
  },

  /**
   * Vyhledat zprávy
   */
  async searchMessages(query: string): Promise<MessageRecord[]> {
    if (!query) return [];

    // Dexie filter is slow for full scanning but functional for small datasets on client
    const lowerQuery = query.toLowerCase();

    return getDatabase().messages
      .filter(m =>
        (m.text && m.text.toLowerCase().includes(lowerQuery)) || false
      )
      .toArray();
  },
};

export type ChatRepository = typeof chatRepository;
