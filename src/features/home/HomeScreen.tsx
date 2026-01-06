/**
 * Home Feature - HomeScreen
 * 
 * Domovská obrazovka aplikace.
 * TODO: Implementovat dashboard s rychlými akcemi.
 */

import React from 'react';
import {
  Screen,
  ScreenHeader,
  ScreenContent,
  Card,
  CardHeader,
  StatCard,
  EmptyState,
} from '../../shared';

/**
 * Props
 */
export interface HomeScreenProps {
  /** Callback pro navigaci na projekty */
  onNavigateToProjects?: () => void;
  /** Callback pro navigaci na práci */
  onNavigateToWork?: () => void;
}

/**
 * HomeScreen Component
 */
export function HomeScreen({
  onNavigateToProjects,
  onNavigateToWork,
}: HomeScreenProps) {
  return (
    <Screen
      header={
        <ScreenHeader
          title="MST"
          largeTitle
        />
      }
    >
      <ScreenContent>
        {/* Welcome card */}
        <Card className="mb-4">
          <CardHeader
            title="Vítejte v MST"
            subtitle="Marty Solar Tracker"
          />
          <p className="text-ios-subhead text-ios-gray mt-2">
            Aplikace pro sledování práce na solárních elektrárnách.
          </p>
        </Card>

        {/* Quick stats */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <StatCard
            label="Dnes"
            value="0"
            subtitle="stolů dokončeno"
            icon={<TodayIcon />}
          />
          <StatCard
            label="Tento týden"
            value="0"
            subtitle="stolů dokončeno"
            icon={<WeekIcon />}
          />
        </div>

        {/* Quick actions */}
        <h3 className="text-ios-footnote text-ios-gray uppercase mb-2 px-1">
          Rychlé akce
        </h3>
        <div className="space-y-2">
          <ActionCard
            title="Pokračovat v práci"
            subtitle="Otevřít poslední projekt"
            icon={<WorkIcon />}
            onClick={onNavigateToWork}
          />
          <ActionCard
            title="Projekty"
            subtitle="Zobrazit všechny projekty"
            icon={<ProjectsIcon />}
            onClick={onNavigateToProjects}
          />
        </div>
      </ScreenContent>
    </Screen>
  );
}

/**
 * Action card helper
 */
function ActionCard({
  title,
  subtitle,
  icon,
  onClick,
}: {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  onClick?: () => void;
}) {
  return (
    <Card onPress={onClick} padding="md">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-ios bg-ios-blue/10 flex items-center justify-center text-ios-blue">
          {icon}
        </div>
        <div>
          <p className="text-ios-body font-medium text-gray-900">{title}</p>
          <p className="text-ios-caption1 text-ios-gray">{subtitle}</p>
        </div>
        <svg className="w-5 h-5 text-ios-gray-3 ml-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </div>
    </Card>
  );
}

/**
 * Icons
 */
function TodayIcon() {
  return (
    <svg className="w-5 h-5 text-ios-blue" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" />
    </svg>
  );
}

function WeekIcon() {
  return (
    <svg className="w-5 h-5 text-ios-green" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
    </svg>
  );
}

function WorkIcon() {
  return (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
    </svg>
  );
}

function ProjectsIcon() {
  return (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12.75V12A2.25 2.25 0 014.5 9.75h15A2.25 2.25 0 0121.75 12v.75m-8.69-6.44l-2.12-2.12a1.5 1.5 0 00-1.061-.44H4.5A2.25 2.25 0 002.25 6v12a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9a2.25 2.25 0 00-2.25-2.25h-5.379a1.5 1.5 0 01-1.06-.44z" />
    </svg>
  );
}

export default HomeScreen;
