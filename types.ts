export interface Book {
  id: string;
  title: string;
  fileData: Blob; // Stored in IndexedDB
  coverImage?: string; // Base64 placeholder or first page preview
  pageCount: number;
  createdAt: number;
  settings: BookSettings;
}

export interface BookSettings {
  direction: 'ltr' | 'rtl';
  startPage: number;
  endPage?: number; // Optional limit
  showShadows: boolean;
  theme: 'light' | 'dark' | 'sepia';
}

export type ViewState = 'library' | 'upload' | 'read';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}