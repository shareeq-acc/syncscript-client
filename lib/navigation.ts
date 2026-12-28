import {
  LayoutDashboard,
  FolderKanban,
  FileText,
  BookMarked,
  Users,
  Settings,
  type LucideIcon,
} from 'lucide-react';
import { UserRole } from './enums';

export interface NavItem {
  title: string;
  url: string;
  icon: LucideIcon;
  badge?: string;
  role?: UserRole[];
}

export const sidebarNavItems: NavItem[] = [
  {
    title: 'Dashboard',
    url: '/dashboard',
    icon: LayoutDashboard,
    role: [UserRole.USER, UserRole.ADMIN],
  },
  {
    title: 'Vaults',
    url: '/dashboard/vaults',
    icon: FolderKanban,
    role: [UserRole.USER, UserRole.ADMIN],
  },
  {
    title: 'Sources',
    url: '/dashboard/sources',
    icon: BookMarked,
    role: [UserRole.USER, UserRole.ADMIN],
  },
  {
    title: 'Files',
    url: '/dashboard/files',
    icon: FileText,
    role: [UserRole.USER, UserRole.ADMIN],
  },
  {
    title: 'Members',
    url: '/dashboard/members',
    icon: Users,
    role: [UserRole.USER, UserRole.ADMIN],
  },
  {
    title: 'Settings',
    url: '/dashboard/settings',
    icon: Settings,
    role: [UserRole.USER, UserRole.ADMIN],
  },
];
