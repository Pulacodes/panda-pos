export enum Roles {
  ADMIN = 'ADMIN',
  BARTENDER = 'BARTENDER',
  WAITER = 'WAITER'
}

export interface MenuItem {
  icon: React.ReactNode;
  label: string;
  id: string;
}

export interface SidebarProps {
  role: Roles;
  onNavigate: (section: string) => void;
  activeSection: string;
} 