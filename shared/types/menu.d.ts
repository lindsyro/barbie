export interface MenuItem {
  id?: string;
  label: string;
  href: string;
  badge?: string;
  description?: string;
  children?: MenuItem[];
  target?: string;
  isDynamic?: boolean;
}

export interface DbMenuItem {
  id: number;
  title: string;
  url: string;
  displayOrder: number;
  target: string;
  isVisible: boolean;
  isDynamic: boolean;
  createdAt?: string;
  updatedAt?: string;
}
