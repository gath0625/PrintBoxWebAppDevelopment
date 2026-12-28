export type NavTab = 'home' | 'folders' | 'schedule' | 'settings';

export type PrintStatus = 'pending' | 'submitted' | 'overdue';

export interface Folder {
  id: string;
  name: string;
  icon?: string;
  color?: string;
}

export interface Print {
  id: string;
  folderId: string;
  title: string;
  subject: string;
  imageUrls: string[];
  dueDate?: string;
  dueTime?: string;
  notificationEnabled?: boolean;
  notificationTime?: string;
  notificationDaysBefore?: number;
  memo?: string;
  status: PrintStatus;
  isFavorite: boolean;
  tags: string[];
  createdAt: string;
}

export interface AppNotification {
  id: string;
  title: string;
  body?: string;
  read?: boolean;
  isRead?: boolean;
  createdAt?: string;
  printId?: string;
}

export type Route =
  | { name: 'home' }
  | { name: 'folders' }
  | { name: 'folder-detail'; folderId: string }
  | { name: 'print-detail'; printId: string }
  | { name: 'schedule' }
  | { name: 'notifications' }
  | { name: 'search' }
  | { name: 'settings' }
  | { name: 'capture' }
  | { name: 'create' }
  | { name: 'favorites' }
  | { name: 'pending' }
  | { name: 'completed' };