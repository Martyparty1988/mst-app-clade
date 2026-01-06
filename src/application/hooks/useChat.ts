/**
 * MST useChat Hook
 * 
 * Hook pro správu chatu - seznam konverzací, zprávy, odesílání.
 * Používá seed data pro development.
 */

import { useState, useCallback, useEffect, useRef } from 'react';
import type {
  ConversationListItemVM,
  ConversationDetailVM,
  MessageVM,
  ChatInputVM,
  TypingIndicatorVM,
} from '../view-models/chat-vm';
import {
  ChatUserVM,
} from '../view-models/chat-vm';
import { chatRepository } from '../../data/repositories/chat-repository';
import { CURRENT_USER } from '../../data/seed'; // Keep CURRENT_USER for now or replace with AuthContext later
import { useAuth } from './useAuth'; // Use real auth user

/**
 * Async state helper
 */
interface AsyncState<T> {
  data: T | null;
  status: 'idle' | 'loading' | 'success' | 'error';
  error: string | null;
}

// ============ HELPERS ============

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

function getAvatarColor(id: string): string {
  const colors = [
    'bg-ios-blue',
    'bg-ios-green',
    'bg-ios-orange',
    'bg-ios-purple',
    'bg-ios-red',
    'bg-ios-teal',
  ];
  const hash = id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return colors[hash % colors.length];
}

function getRelativeTime(date: Date): string {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return 'právě teď';
  if (minutes < 60) return `před ${minutes}m`;
  if (hours < 24) return `před ${hours}h`;
  if (days === 1) return 'včera';
  if (days < 7) return ['Ne', 'Po', 'Út', 'St', 'Čt', 'Pá', 'So'][date.getDay()];
  return date.toLocaleDateString('cs-CZ');
}

function formatMessageTime(date: Date): string {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const days = Math.floor(diff / 86400000);

  if (days === 0) {
    return date.toLocaleTimeString('cs-CZ', { hour: '2-digit', minute: '2-digit' });
  }
  if (days === 1) return 'včera';
  if (days < 7) return ['Ne', 'Po', 'Út', 'St', 'Čt', 'Pá', 'So'][date.getDay()];
  return date.toLocaleDateString('cs-CZ');
}

function formatDate(date: Date): string {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today.getTime() - 86400000);
  const msgDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());

  if (msgDate.getTime() === today.getTime()) return 'Dnes';
  if (msgDate.getTime() === yesterday.getTime()) return 'Včera';
  return date.toLocaleDateString('cs-CZ', { day: 'numeric', month: 'long' });
}

function getStatusIcon(status: string, isMine: boolean): MessageVM['statusIcon'] {
  if (!isMine) return 'check';
  switch (status) {
    case 'sending': return 'clock';
    case 'sent': return 'check';
    case 'delivered': return 'check-double';
    case 'read': return 'check-double-blue';
    case 'failed': return 'error';
    default: return 'check';
  }
}

/**
 * useConversations - seznam konverzací
 */
export function useConversations() {
  const [conversations, setConversations] = useState<AsyncState<ConversationListItemVM[]>>({
    data: null,
    status: 'idle',
    error: null,
  });

  const { user } = useAuth();
  const currentUserId = user?.uid || CURRENT_USER.id; // Fallback to seed if not logged in (or handle properly)

  const loadConversations = useCallback(async () => {
    setConversations((prev) => ({ ...prev, status: 'loading' }));

    try {
      const dbConversations = await chatRepository.getConversations();

      const mapped: ConversationListItemVM[] = await Promise.all(dbConversations.map(async (conv) => {
        let title = conv.name ?? '';
        let initials = '';
        let avatarColor = 'bg-ios-gray';
        let isOnline = false;

        if (conv.type === 'direct') {
          // Direct logic: find other user
          // For now, simpler logic or fetch user
          // This assumes ID contains user ID or we have to fetch participants.
          // Let's assum conversation name is set for direct for now OR implementation needed.
          // Fallback: title is conv.name
          title = conv.name || 'Chat';
        } else {
          initials = getInitials(title);
          avatarColor = conv.type === 'project' ? 'bg-ios-blue' : 'bg-ios-orange';
        }

        // TODO: Better mapping with user fetching.
        // For MVP/Verify, simple mapping.

        return {
          id: conv.id,
          type: conv.type,
          title,
          initials: getInitials(title),
          avatarColor,
          lastMessagePreview: conv.lastMessageText?.slice(0, 50),
          lastMessageTime: conv.lastMessageAt ? formatMessageTime(new Date(conv.lastMessageAt)) : undefined,
          lastMessageTimeRelative: conv.lastMessageAt ? getRelativeTime(new Date(conv.lastMessageAt)) : undefined,
          unreadCount: conv.unreadCount,
          isOnline: undefined, // Need user status
          isMuted: conv.isMuted,
          isPinned: conv.isPinned,
        };
      }));

      setConversations({
        data: mapped,
        status: 'success',
        error: null,
      });
    } catch (error) {
      setConversations({
        data: null,
        status: 'error',
        error: error instanceof Error ? error.message : 'Chyba při načítání',
      });
    }
  }, [currentUserId]);

  const refresh = useCallback(() => {
    loadConversations();
  }, [loadConversations]);

  const markAsRead = useCallback(async (conversationId: string) => {
    await chatRepository.markConversationAsRead(conversationId);
    // Optimistic update
    setConversations((prev) => ({
      ...prev,
      data: prev.data?.map((c) =>
        c.id === conversationId ? { ...c, unreadCount: 0 } : c
      ) ?? null,
    }));
  }, []);

  const togglePin = useCallback(async (conversationId: string) => {
    await chatRepository.togglePinConversation(conversationId);
    setConversations((prev) => ({
      ...prev,
      data: prev.data?.map((c) =>
        c.id === conversationId ? { ...c, isPinned: !c.isPinned } : c
      ) ?? null,
    }));
  }, []);

  const toggleMute = useCallback(async (conversationId: string) => {
    await chatRepository.toggleMuteConversation(conversationId);
    setConversations((prev) => ({
      ...prev,
      data: prev.data?.map((c) =>
        c.id === conversationId ? { ...c, isMuted: !c.isMuted } : c
      ) ?? null,
    }));
  }, []);

  return {
    conversations,
    loadConversations,
    refresh,
    markAsRead,
    togglePin,
    toggleMute,
  };
}

/**
 * useConversationDetail - detail konverzace a zprávy
 */
export function useConversationDetail(conversationId: string) {
  const [detail, setDetail] = useState<AsyncState<ConversationDetailVM>>({
    data: null,
    status: 'idle',
    error: null,
  });

  const [messages, setMessages] = useState<AsyncState<MessageVM[]>>({
    data: null,
    status: 'idle',
    error: null,
  });

  const [input, setInput] = useState<ChatInputVM>({
    text: '',
    replyTo: undefined,
    isRecording: false,
    canSend: false,
  });

  const [typing, setTyping] = useState<TypingIndicatorVM>({
    isTyping: false,
    text: '',
  });

  // Load detail
  const loadDetail = useCallback(async () => {
    setDetail((prev) => ({ ...prev, status: 'loading' }));

    try {
      const conv = await chatRepository.getConversationById(conversationId);
      if (!conv) {
        setDetail({ data: null, status: 'error', error: 'Konverzace nenalezena' });
        return;
      }

      let title = conv.name ?? '';
      let subtitle = '';
      let initials = getInitials(title);
      let avatarColor = 'bg-ios-gray';

      // Basic mapping
      if (conv.type === 'direct') {
        title = conv.name || 'Chat'; // Fallback
        // TODO: Fetch other user name
      } else {
        avatarColor = conv.type === 'project' ? 'bg-ios-blue' : 'bg-ios-orange';
        subtitle = `${conv.participantIds?.length || 0} členů`;
      }

      setDetail({
        data: {
          id: conv.id,
          type: conv.type,
          title,
          subtitle,
          initials,
          avatarColor,
          isOnline: undefined,
          participantCount: conv.participantIds?.length || 0,
          isMuted: conv.isMuted,
          isPinned: conv.isPinned,
        },
        status: 'success',
        error: null,
      });
    } catch (error) {
      setDetail({
        data: null,
        status: 'error',
        error: error instanceof Error ? error.message : 'Chyba',
      });
    }
  }, [conversationId]);

  // Load messages
  const loadMessages = useCallback(async () => {
    setMessages((prev) => ({ ...prev, status: 'loading' }));

    try {
      const dbMessages = await chatRepository.getMessages(conversationId);
      let lastDate = '';

      const mapped: MessageVM[] = dbMessages.map((msg, index) => {
        // TODO: improved sender info fetching
        const isMine = msg.senderId === CURRENT_USER.id; // Or actual user
        const sentAt = new Date(msg.sentAt);
        const msgDate = sentAt.toLocaleDateString('cs-CZ');
        const showDate = msgDate !== lastDate;
        lastDate = msgDate;

        const prevMsg = dbMessages[index - 1]; // Note: dbMessages is reversed (old to new) or new to old? 
        // Repo returns DESCENDING (newest first) usually? 
        // Wait, repo.getMessages returns [ ... ].reverse() -> Oldest first. 
        // So index-1 is OLDER message. Correct.

        const showAvatar = !isMine && prevMsg?.senderId !== msg.senderId;

        return {
          id: msg.id,
          type: msg.type,
          isMine,
          sender: {
            id: msg.senderId,
            name: 'User ' + msg.senderId.slice(0, 4), // Placeholder
            initials: '?',
            avatarColor: getAvatarColor(msg.senderId),
          },
          text: msg.text,
          time: sentAt.toLocaleTimeString('cs-CZ', { hour: '2-digit', minute: '2-digit' }),
          status: msg.status,
          statusIcon: getStatusIcon(msg.status, isMine),
          isDeleted: msg.isDeleted,
          isEdited: msg.isEdited,
          showAvatar,
          showName: showAvatar,
          showDate,
          date: showDate ? formatDate(sentAt) : undefined,
        };
      });

      setMessages({
        data: mapped,
        status: 'success',
        error: null,
      });
    } catch (error) {
      setMessages({
        data: null,
        status: 'error',
        error: error instanceof Error ? error.message : 'Chyba',
      });
    }
  }, [conversationId]);

  // Send message
  const sendMessage = useCallback(async () => {
    if (!input.text.trim()) return;

    // We update UI optimistically OR wait for repo. 
    // Repo is async but local DB is fast.

    const tempId = `msg-${Date.now()}`;
    // Optimistic UI update could happen here but let's just wait for repo for simplicity 
    // and rely on re-fetch or return value.

    try {
      const sent = await chatRepository.sendMessage({
        id: tempId, // Repo might overwrite or use this ID
        conversationId,
        senderId: CURRENT_USER.id, // Use real user
        type: 'text',
        text: input.text,
      });

      // Add to list
      const newMessageVM: MessageVM = {
        id: sent.id,
        type: 'text',
        isMine: true,
        sender: {
          id: CURRENT_USER.id,
          name: CURRENT_USER.name,
          initials: getInitials(CURRENT_USER.name),
          avatarColor: getAvatarColor(CURRENT_USER.id),
        },
        text: sent.text,
        time: new Date(sent.sentAt).toLocaleTimeString('cs-CZ', { hour: '2-digit', minute: '2-digit' }),
        status: 'sending',
        statusIcon: 'clock',
        isDeleted: false,
        isEdited: false,
        showAvatar: false, // logic needed
        showName: false,
        showDate: false,
        replyTo: input.replyTo,
      };

      setMessages((prev) => ({
        ...prev,
        data: [...(prev.data ?? []), newMessageVM],
      }));

      setInput({
        text: '',
        replyTo: undefined,
        isRecording: false,
        canSend: false,
      });

    } catch (err) {
      console.error("Failed to send", err);
    }
  }, [input, conversationId]);

  // Update input text
  const setInputText = useCallback((text: string) => {
    setInput((prev) => ({
      ...prev,
      text,
      canSend: text.trim().length > 0,
    }));
  }, []);

  // Set reply
  const setReplyTo = useCallback((message: MessageVM | null) => {
    setInput((prev) => ({
      ...prev,
      replyTo: message
        ? {
          id: message.id,
          senderName: message.sender.name,
          preview: message.text?.slice(0, 50) ?? '',
        }
        : undefined,
    }));
  }, []);

  // Clear reply
  const clearReply = useCallback(() => {
    setInput((prev) => ({ ...prev, replyTo: undefined }));
  }, []);

  // Load more messages
  const loadMore = useCallback(async () => {
    // TODO: Implementovat pagination
  }, []);

  return {
    detail,
    messages,
    input,
    typing,
    loadDetail,
    loadMessages,
    sendMessage,
    setInputText,
    setReplyTo,
    clearReply,
    loadMore,
  };
}

/**
 * useNewConversation - vytvoření nové konverzace
 */
export function useNewConversation() {
  const [users, setUsers] = useState<AsyncState<ChatUserVM[]>>({
    data: null,
    status: 'idle',
    error: null,
  });

  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [isCreating, setIsCreating] = useState(false);

  const loadUsers = useCallback(async () => {
    setUsers((prev) => ({ ...prev, status: 'loading' }));
    try {
      const dbUsers = await chatRepository.getUsers();
      // fallback if empty?
      const mapped: ChatUserVM[] = dbUsers.map(u => ({
        id: u.id,
        name: u.name,
        initials: getInitials(u.name),
        avatarColor: getAvatarColor(u.id),
        role: u.role as any,
        isOnline: u.isOnline,
        lastSeen: u.lastSeen ? getRelativeTime(new Date(u.lastSeen)) : undefined
      }));

      setUsers({ data: mapped, status: 'success', error: null });
    } catch (e) {
      setUsers({ data: null, status: 'error', error: 'Chyba' });
    }
  }, []);

  const toggleUser = useCallback((userId: string) => {
    setSelectedUsers((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId]
    );
  }, []);

  const createConversation = useCallback(async (name?: string): Promise<string | null> => {
    if (selectedUsers.length === 0) return null;
    setIsCreating(true);
    try {
      const newConv = await chatRepository.createConversation({
        id: `conv-${Date.now()}`,
        type: 'direct', // or 'group'
        participantIds: [...selectedUsers, CURRENT_USER.id],
        name: name || undefined,
        isMuted: false,
        isPinned: false
      });
      return newConv.id;
    } catch {
      return null;
    } finally {
      setIsCreating(false);
    }
  }, [selectedUsers]);

  return {
    users,
    selectedUsers,
    isCreating,
    loadUsers,
    toggleUser,
    createConversation,
    clearSelection: () => setSelectedUsers([]),
  };
}

/**
 * useChatBadge - počet nepřečtených pro badge
 */
export function useChatBadge() {
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const fetch = async () => {
      const count = await chatRepository.getTotalUnreadCount();
      setUnreadCount(count);
    };
    fetch();
    // Poll or event listener?
    const interval = setInterval(fetch, 5000);
    return () => clearInterval(interval);
  }, []);

  return unreadCount;
}
