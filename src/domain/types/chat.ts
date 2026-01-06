/**
 * MST Chat Domain Types
 * 
 * Typy pro firemní chat - WhatsApp styl.
 * Podporuje 1:1 konverzace i skupinové chaty podle projektů.
 */

/**
 * Uživatel chatu
 */
export interface ChatUser {
  readonly id: string;
  readonly name: string;
  readonly avatar?: string;
  readonly role: 'admin' | 'manager' | 'worker';
  readonly isOnline: boolean;
  readonly lastSeen?: Date;
}

/**
 * Typ konverzace
 */
export type ConversationType = 'direct' | 'group' | 'project';

/**
 * Konverzace (chat room)
 */
export interface Conversation {
  readonly id: string;
  readonly type: ConversationType;
  /** Pro direct - ID druhého uživatele */
  readonly participantIds: readonly string[];
  /** Pro group/project - název */
  readonly name?: string;
  /** Pro project - ID projektu */
  readonly projectId?: string;
  /** Avatar skupiny */
  readonly avatar?: string;
  /** Poslední zpráva */
  readonly lastMessage?: Message;
  /** Počet nepřečtených */
  readonly unreadCount: number;
  /** Kdy byla konverzace vytvořena */
  readonly createdAt: Date;
  /** Kdy byla poslední aktivita */
  readonly updatedAt: Date;
  /** Je ztlumená */
  readonly isMuted: boolean;
  /** Je připnutá */
  readonly isPinned: boolean;
}

/**
 * Typ zprávy
 */
export type MessageType = 'text' | 'image' | 'file' | 'location' | 'voice';

/**
 * Stav zprávy
 */
export type MessageStatus = 'sending' | 'sent' | 'delivered' | 'read' | 'failed';

/**
 * Zpráva
 */
export interface Message {
  readonly id: string;
  readonly conversationId: string;
  readonly senderId: string;
  readonly type: MessageType;
  /** Textový obsah */
  readonly text?: string;
  /** Pro media - URL */
  readonly mediaUrl?: string;
  /** Pro soubor - metadata */
  readonly fileMetadata?: FileMetadata;
  /** Pro lokaci */
  readonly location?: LocationData;
  /** Odpověď na zprávu */
  readonly replyTo?: string;
  /** Stav doručení */
  readonly status: MessageStatus;
  /** Kdy byla odeslána */
  readonly sentAt: Date;
  /** Kdy byla doručena */
  readonly deliveredAt?: Date;
  /** Kdo přečetl (pro skupiny) */
  readonly readBy: readonly string[];
  /** Je smazaná */
  readonly isDeleted: boolean;
  /** Je editovaná */
  readonly isEdited: boolean;
}

/**
 * Metadata souboru
 */
export interface FileMetadata {
  readonly name: string;
  readonly size: number;
  readonly mimeType: string;
}

/**
 * Data lokace
 */
export interface LocationData {
  readonly latitude: number;
  readonly longitude: number;
  readonly address?: string;
}

/**
 * Typing indikátor
 */
export interface TypingIndicator {
  readonly conversationId: string;
  readonly userId: string;
  readonly timestamp: Date;
}

/**
 * Reakce na zprávu (budoucí feature)
 */
export interface MessageReaction {
  readonly messageId: string;
  readonly emoji: string;
  readonly userId: string;
  readonly timestamp: Date;
}

/**
 * Nastavení notifikací konverzace
 */
export interface ConversationSettings {
  readonly conversationId: string;
  readonly isMuted: boolean;
  readonly muteUntil?: Date;
  readonly customNotificationSound?: string;
}
