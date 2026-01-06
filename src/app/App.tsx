/**
 * MST App Component
 * 
 * Hlavní komponenta aplikace s tab navigací a PWA podporou.
 */

import React, { useState, useCallback } from 'react';
import { TabBar, DEFAULT_TAB_ITEMS } from '../shared';
import {
  HomeScreen,
  ProjectsScreen,
  FieldMapScreen,
  ChatScreen,
  SettingsScreen,
} from '../features';
import {
  usePWA,
  OfflineBanner,
  UpdatePrompt,
  InstallPrompt,
} from '../pwa';

/**
 * Tab IDs
 */
type TabId = 'home' | 'projects' | 'work' | 'chat' | 'settings';

/**
 * App state
 */
interface AppState {
  activeTab: TabId;
  selectedProjectId: string | null;
}

import { LoginPage } from '../features/auth/LoginPage';
import { useAuth } from '../application/hooks/useAuth';

/**
 * App Component
 */
import { getSyncService } from '../data/sync/SyncService';

/**
 * App Component
 */
export function App() {
  const { user, loading } = useAuth();

  // Initialize Sync Service when user is logged in
  React.useEffect(() => {
    if (user) {
      // Start sync service
      getSyncService();
    }
  }, [user]);

  const [state, setState] = useState<AppState>({
    activeTab: 'home',
    selectedProjectId: null,
  });

  if (loading) {
    return <div className="h-screen flex items-center justify-center">Načítání...</div>;
  }

  if (!user) {
    return <LoginPage />;
  }

  // PWA state
  const { state: pwaState, install, update } = usePWA();
  const [updateDismissed, setUpdateDismissed] = useState(false);

  // Tab change handler
  const handleTabChange = useCallback((tabId: string) => {
    setState((prev) => ({
      ...prev,
      activeTab: tabId as TabId,
    }));
  }, []);

  // Navigation handlers
  const handleSelectProject = useCallback((projectId: string) => {
    setState({
      activeTab: 'work',
      selectedProjectId: projectId,
    });
  }, []);

  const handleNavigateToProjects = useCallback(() => {
    setState((prev) => ({
      ...prev,
      activeTab: 'projects',
    }));
  }, []);

  const handleNavigateToWork = useCallback(() => {
    setState((prev) => ({
      ...prev,
      activeTab: 'work',
    }));
  }, []);

  const handleBackFromWork = useCallback(() => {
    setState((prev) => ({
      ...prev,
      activeTab: 'projects',
      selectedProjectId: null,
    }));
  }, []);

  // Render current screen
  const renderScreen = () => {
    switch (state.activeTab) {
      case 'home':
        return (
          <HomeScreen
            onNavigateToProjects={handleNavigateToProjects}
            onNavigateToWork={handleNavigateToWork}
          />
        );

      case 'projects':
        return (
          <ProjectsScreen
            onSelectProject={handleSelectProject}
          />
        );

      case 'work':
        // Pokud není vybraný projekt, zobrazíme projekty
        if (!state.selectedProjectId) {
          return (
            <ProjectsScreen
              onSelectProject={handleSelectProject}
            />
          );
        }
        return (
          <FieldMapScreen
            projectId={state.selectedProjectId}
            onBack={handleBackFromWork}
          />
        );

      case 'chat':
        return <ChatScreen />;

      case 'settings':
        return <SettingsScreen appVersion="0.1.0" />;

      default:
        return <HomeScreen />;
    }
  };

  return (
    <div className="h-full flex flex-col">
      {/* Offline banner */}
      <OfflineBanner isOnline={pwaState.isOnline} />

      {/* Main content */}
      <div className="flex-1 min-h-0">
        {renderScreen()}
      </div>

      {/* Tab bar */}
      <TabBar
        items={DEFAULT_TAB_ITEMS}
        activeId={state.activeTab}
        onChange={handleTabChange}
        className="safe-area-bottom"
      />

      {/* PWA Install prompt */}
      <InstallPrompt
        canInstall={pwaState.canInstall}
        isInstalled={pwaState.isInstalled || pwaState.isStandalone}
        onInstall={install}
      />

      {/* PWA Update prompt */}
      {!updateDismissed && (
        <UpdatePrompt
          isUpdateAvailable={pwaState.isUpdateAvailable}
          onUpdate={update}
          onDismiss={() => setUpdateDismissed(true)}
        />
      )}
    </div>
  );
}

export default App;
