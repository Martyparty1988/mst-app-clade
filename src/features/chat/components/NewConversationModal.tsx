/**
 * Chat - NewConversationModal Component
 *
 * Modal pro vytvoření nové konverzace.
 */

import React, { useEffect, useState } from 'react';
import {
  BottomSheet,
  BottomSheetHeader,
  BottomSheetContent,
  BottomSheetFooter,
  Button,
  TextButton,
  LoadingScreen,
  ErrorState,
  EmptyState,
} from '../../../shared';
import { useNewConversation } from '../../../application/hooks/useChat';

/**
 * Props
 */
export interface NewConversationModalProps {
  /** Je modal otevřený */
  isOpen: boolean;
  /** Callback pro zavření */
  onClose: () => void;
  /** Callback po vytvoření - vrací ID konverzace */
  onConversationCreated?: (conversationId: string) => void;
}

/**
 * NewConversationModal Component
 */
export function NewConversationModal({
  isOpen,
  onClose,
  onConversationCreated,
}: NewConversationModalProps) {
  const {
    users,
    selectedUsers,
    isCreating,
    loadUsers,
    toggleUser,
    createConversation,
    clearSelection,
  } = useNewConversation();

  const [searchQuery, setSearchQuery] = useState('');

  // Load users when modal opens
  useEffect(() => {
    if (isOpen) {
      loadUsers();
      setSearchQuery('');
    }
  }, [isOpen, loadUsers]);

  // Clear selection when modal closes
  useEffect(() => {
    if (!isOpen) {
      clearSelection();
    }
  }, [isOpen, clearSelection]);

  // Handle create
  const handleCreate = async () => {
    const conversationId = await createConversation();
    if (conversationId) {
      onConversationCreated?.(conversationId);
      onClose();
    }
  };

  // Filter users by search
  const filteredUsers = searchQuery
    ? users.data?.filter((u) =>
        u.name.toLowerCase().includes(searchQuery.toLowerCase())
      ) ?? []
    : users.data ?? [];

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} height="full">
      <BottomSheetHeader
        title="Nová konverzace"
        leftAction={
          <TextButton onClick={onClose}>
            Zrušit
          </TextButton>
        }
        rightAction={
          <TextButton
            onClick={handleCreate}
            disabled={selectedUsers.length === 0 || isCreating}
          >
            {isCreating ? 'Vytvářím...' : 'Hotovo'}
          </TextButton>
        }
      />

      {/* Search */}
      <div className="px-4 py-3 border-b border-ios-gray-4">
        <div className="relative">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-ios-gray" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Hledat"
            className="
              w-full pl-10 pr-4 py-2
              bg-ios-gray-5 rounded-ios-lg
              text-ios-body text-gray-900
              placeholder-ios-gray
              focus:outline-none focus:ring-2 focus:ring-ios-blue/20
            "
          />
        </div>
      </div>

      <BottomSheetContent className="!p-0">
        {/* Loading */}
        {users.status === 'loading' && (
          <div className="py-12">
            <LoadingScreen message="Načítám uživatele..." />
          </div>
        )}

        {/* Error */}
        {users.status === 'error' && (
          <div className="py-12">
            <ErrorState
              title="Nepodařilo se načíst"
              message="Zkuste to prosím znovu"
              onRetry={loadUsers}
            />
          </div>
        )}

        {/* Empty */}
        {users.status === 'success' && filteredUsers.length === 0 && (
          <div className="py-12">
            <EmptyState
              title={searchQuery ? 'Nic nenalezeno' : 'Žádní uživatelé'}
              message={
                searchQuery
                  ? 'Zkuste jiný hledaný výraz'
                  : 'Nejsou k dispozici žádní uživatelé'
              }
              icon={<UsersIcon />}
            />
          </div>
        )}

        {/* User list */}
        {users.status === 'success' && filteredUsers.length > 0 && (
          <div>
            {filteredUsers.map((user) => (
              <UserItem
                key={user.id}
                user={user}
                isSelected={selectedUsers.includes(user.id)}
                onToggle={() => toggleUser(user.id)}
              />
            ))}
          </div>
        )}
      </BottomSheetContent>
    </BottomSheet>
  );
}

/**
 * UserItem Component
 */
interface UserItemProps {
  user: {
    id: string;
    name: string;
    initials: string;
    avatarColor: string;
    role?: string;
    isOnline?: boolean;
    lastSeen?: string;
  };
  isSelected: boolean;
  onToggle: () => void;
}

function UserItem({ user, isSelected, onToggle }: UserItemProps) {
  return (
    <button
      onClick={onToggle}
      className="w-full flex items-center gap-3 px-4 py-3 touch-feedback"
    >
      {/* Avatar */}
      <div className="relative flex-shrink-0">
        <div
          className={`
            w-12 h-12 rounded-full
            flex items-center justify-center
            text-white font-semibold text-lg
            ${user.avatarColor}
          `}
        >
          {user.initials}
        </div>

        {/* Online indicator */}
        {user.isOnline && (
          <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-ios-green rounded-full border-2 border-white" />
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0 text-left">
        <h3 className="text-ios-body font-medium text-gray-900 truncate">
          {user.name}
        </h3>
        <p className="text-ios-caption1 text-ios-gray">
          {user.isOnline ? 'Online' : user.lastSeen ? `Naposledy ${user.lastSeen}` : 'Offline'}
        </p>
      </div>

      {/* Checkbox */}
      <div
        className={`
          w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0
          ${isSelected
            ? 'bg-ios-blue border-ios-blue'
            : 'border-ios-gray-3'
          }
        `}
      >
        {isSelected && (
          <CheckIcon className="w-4 h-4 text-white" />
        )}
      </div>
    </button>
  );
}

/**
 * Icons
 */
function SearchIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
  );
}

function UsersIcon() {
  return (
    <svg className="w-16 h-16 text-ios-gray-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
    </svg>
  );
}

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
  );
}
