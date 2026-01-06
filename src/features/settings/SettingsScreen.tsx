/**
 * Settings Feature - SettingsScreen
 * 
 * Nastavení aplikace.
 */

import React, { useEffect } from 'react';
import {
  Screen,
  ScreenHeader,
  ScreenContent,
  List,
  ListItem,
  ListSection,
  ListItemIcon,
  ListItemValue,
  ListSeparator,
  Toggle,
} from '../../shared';
import { useSettings } from '../../application';

/**
 * Props
 */
export interface SettingsScreenProps {
  /** App verze */
  appVersion?: string;
}

/**
 * SettingsScreen Component
 */
export function SettingsScreen({ appVersion = '0.1.0' }: SettingsScreenProps) {
  const { settings, loadSettings, setWorkerName, setSyncEnabled } = useSettings();

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const settingsData = settings.data;

  return (
    <Screen
      header={
        <ScreenHeader
          title="Nastavení"
          largeTitle
        />
      }
    >
      <ScreenContent>
        {/* Account section */}
        <ListSection title="Účet">
          <ListItem
            title="Jméno pracovníka"
            right={
              <ListItemValue>
                {settingsData?.workerName ?? 'Nenastaveno'}
              </ListItemValue>
            }
            showChevron
            isFirst
            isLast
          />
        </ListSection>

        <ListSeparator />

        {/* App section */}
        <ListSection title="Aplikace">
          <ListItem
            title="Tmavý režim"
            left={
              <ListItemIcon
                icon={<MoonIcon />}
                bgColor="bg-indigo-500"
              />
            }
            right={
              <ListItemValue>
                {settingsData?.theme === 'dark' ? 'Zapnuto' : 'Systém'}
              </ListItemValue>
            }
            showChevron
            isFirst
          />
          <ListItem
            title="Synchronizace"
            subtitle="Zálohovat data do cloudu"
            left={
              <ListItemIcon
                icon={<CloudIcon />}
                bgColor="bg-ios-blue"
              />
            }
            right={
              <Toggle
                checked={settingsData?.syncEnabled ?? false}
                onChange={(e) => setSyncEnabled(e.target.checked)}
              />
            }
            isLast
          />
        </ListSection>

        <ListSeparator />

        {/* About section */}
        <ListSection title="O aplikaci">
          <ListItem
            title="Verze"
            right={<ListItemValue>{appVersion}</ListItemValue>}
            isFirst
          />
          <ListItem
            title="MST - Marty Solar Tracker"
            subtitle="Offline-first PWA aplikace"
            isLast
          />
        </ListSection>

        <ListSeparator />

        {/* Danger zone */}
        <ListSection
          title="Data"
          footer="Smazání dat nelze vrátit zpět"
        >
          <ListItem
            title="Vymazat všechna data"
            destructive
            showChevron
            isFirst
            isLast
          />
        </ListSection>
      </ScreenContent>
    </Screen>
  );
}

/**
 * Icons
 */
function MoonIcon() {
  return (
    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
      <path d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z" />
    </svg>
  );
}

function CloudIcon() {
  return (
    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
      <path fillRule="evenodd" d="M4.5 9.75a6 6 0 0111.573-2.226 3.75 3.75 0 014.133 4.303A4.5 4.5 0 0118 20.25H6.75a5.25 5.25 0 01-2.23-10.004 6.072 6.072 0 01-.02-.496z" clipRule="evenodd" />
    </svg>
  );
}

export default SettingsScreen;
