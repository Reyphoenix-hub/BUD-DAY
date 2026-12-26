import {
  Archive,
  Bell,
  Cake,
  CalendarDays,
  Clock,
  Database,
  Gift,
  Settings,
  Sparkles,
  User,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { NavigationRoute } from '@/src/types';

export interface DrawerNavItem {
  route: NavigationRoute;
  label: string;
  icon: LucideIcon;
}

/**
 * Exact agreed navigation drawer items (names + icons only inside the drawer).
 */
export const DRAWER_NAV_ITEMS: DrawerNavItem[] = [
  { route: 'my-profile', label: 'My Profile', icon: User },
  { route: 'my-bud-day', label: 'My BUD-DAY', icon: Cake },
  { route: 'achievements', label: 'Achievements', icon: Sparkles },
  { route: 'gift-finder', label: 'Gift Finder', icon: Gift },
  { route: 'birthday-calendar', label: 'Birthday Calendar', icon: CalendarDays },
  { route: 'notifications', label: 'Notifications', icon: Bell },
  { route: 'bud-stash', label: 'BUD-STASH', icon: Archive },
  { route: 'reminders', label: 'Reminders', icon: Clock },
  { route: 'settings', label: 'Settings', icon: Settings },
  { route: 'data-backup', label: 'Data & Backup', icon: Database },
];
