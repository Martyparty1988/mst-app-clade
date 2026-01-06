/**
 * MST Shared UI - Public API
 * 
 * Hloupé, znovupoužitelné UI komponenty.
 * BEZ business logiky, BEZ přístupu k datům.
 */

// Layout
export { Screen, ScreenHeader, ScreenContent } from './Screen';

// Buttons
export {
  Button,
  IconButton,
  TextButton,
  type ButtonProps,
  type ButtonVariant,
  type ButtonSize,
} from './Button';

// Loading & Spinners
export {
  Spinner,
  LoadingScreen,
  LoadingOverlay,
  Skeleton,
  SkeletonCard,
  SkeletonList,
  type SpinnerSize,
} from './Loading';

// Error & Empty States
export {
  ErrorState,
  EmptyState,
  ErrorBanner,
  SuccessBanner,
  type ErrorStateProps,
  type EmptyStateProps,
} from './ErrorState';

// Bottom Sheet
export {
  BottomSheet,
  BottomSheetHeader,
  BottomSheetContent,
  BottomSheetFooter,
  type BottomSheetProps,
} from './BottomSheet';

// Grid
export {
  Grid,
  GridCell,
  ScrollableGrid,
  GridOverlay,
  GridLegend,
  DEFAULT_GRID_LEGEND,
  type GridProps,
  type GridCellProps,
  type CellStatus,
} from './Grid';

// Cards
export {
  Card,
  CardHeader,
  CardContent,
  CardFooter,
  StatCard,
  CardGroup,
  CardGroupItem,
  type CardProps,
  type StatCardProps,
} from './Card';

// Inputs
export {
  TextInput,
  TextArea,
  Select,
  Checkbox,
  Toggle,
  type TextInputProps,
  type SelectOption,
} from './Input';

// Badges & Chips
export {
  Badge,
  StatusBadge,
  Chip,
  ChipGroup,
  ProgressBadge,
  CountBadge,
  type BadgeVariant,
  type WorkStatusType,
  type ChipOption,
} from './Badge';

// Tab Bar
export {
  TabBar,
  HomeIcon,
  ProjectsIcon,
  WorkIcon,
  ChatIcon,
  SettingsIcon,
  DEFAULT_TAB_ITEMS,
  type TabBarProps,
  type TabItem,
} from './TabBar';

// Lists
export {
  List,
  ListItem,
  ListSection,
  ListItemIcon,
  ListItemValue,
  ListSeparator,
  type ListItemProps,
} from './List';
