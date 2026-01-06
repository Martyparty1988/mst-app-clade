/**
 * Projects Feature - ProjectsScreen
 * 
 * Seznam projektů.
 */

import React, { useEffect } from 'react';
import {
  Screen,
  ScreenHeader,
  ScreenContent,
  Card,
  CardHeader,
  Button,
  IconButton,
  LoadingScreen,
  ErrorState,
  EmptyState,
  ProgressBadge,
  Badge,
} from '../../shared';
import { useProjects, type ProjectListItemVM, PROJECT_STATUS_LABELS } from '../../application';

/**
 * Props
 */
export interface ProjectsScreenProps {
  /** Callback pro výběr projektu */
  onSelectProject?: (projectId: string) => void;
  /** Callback pro vytvoření projektu */
  onCreateProject?: () => void;
}

/**
 * ProjectsScreen Component
 */
export function ProjectsScreen({
  onSelectProject,
  onCreateProject,
}: ProjectsScreenProps) {
  const {
    projects,
    loadProjects,
    refresh,
  } = useProjects();

  // Load on mount
  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  // Loading
  if (projects.status === 'loading' && !projects.data) {
    return <LoadingScreen message="Načítám projekty..." />;
  }

  // Error
  if (projects.status === 'error' && !projects.data) {
    return (
      <Screen>
        <ErrorState
          title="Nepodařilo se načíst"
          message={projects.error ?? 'Zkuste to prosím znovu'}
          onRetry={refresh}
          className="h-full"
        />
      </Screen>
    );
  }

  const projectList = projects.data ?? [];

  return (
    <Screen
      header={
        <ScreenHeader
          title="Projekty"
          largeTitle
          rightAction={
            onCreateProject && (
              <IconButton
                icon={<PlusIcon />}
                label="Nový projekt"
                onClick={onCreateProject}
              />
            )
          }
        />
      }
    >
      <ScreenContent>
        {projectList.length === 0 ? (
          <EmptyState
            title="Žádné projekty"
            message="Vytvořte svůj první projekt pro sledování práce"
            action={
              onCreateProject
                ? { label: 'Vytvořit projekt', onClick: onCreateProject }
                : undefined
            }
            className="py-12"
          />
        ) : (
          <div className="space-y-3">
            {projectList.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onPress={() => onSelectProject?.(project.id)}
              />
            ))}
          </div>
        )}
      </ScreenContent>
    </Screen>
  );
}

/**
 * Project card
 */
function ProjectCard({
  project,
  onPress,
}: {
  project: ProjectListItemVM;
  onPress: () => void;
}) {
  return (
    <Card onPress={onPress}>
      <div className="flex items-start justify-between mb-2">
        <div className="flex-1 min-w-0">
          <h3 className="text-ios-headline text-gray-900 truncate">
            {project.name}
          </h3>
          {project.location && (
            <p className="text-ios-subhead text-ios-gray truncate">
              {project.location}
            </p>
          )}
        </div>
        <Badge
          variant={project.isActive ? 'primary' : 'default'}
          size="sm"
        >
          {project.statusLabel}
        </Badge>
      </div>

      <ProgressBadge
        value={project.completionPercentage}
        size="sm"
        className="mb-2"
      />

      <div className="flex items-center justify-between text-ios-caption1 text-ios-gray">
        <span>
          {project.completedTables}/{project.totalTables} stolů
        </span>
        <span>{project.totalKwp} kWp</span>
      </div>
    </Card>
  );
}

/**
 * Icons
 */
function PlusIcon() {
  return (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
    </svg>
  );
}

export default ProjectsScreen;
