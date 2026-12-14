import { create } from 'zustand';
import type { Toast } from '@/shared/types/common.types';

interface UIState {
  toasts: Toast[];
  
  isModalOpen: boolean;
  modalContent: React.ReactNode | null;
  modalTitle?: string;
  
  isMobileMenuOpen: boolean;
  
  isSearchOpen: boolean;
  searchQuery: string;
  
  isCartSidebarOpen: boolean;
  
  isGlobalLoading: boolean;
  loadingMessage?: string;
}

interface UIActions {
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;
  clearToasts: () => void;
  
  openModal: (content: React.ReactNode, title?: string) => void;
  closeModal: () => void;
  
  toggleMobileMenu: () => void;
  closeMobileMenu: () => void;
  
  openSearch: () => void;
  closeSearch: () => void;
  setSearchQuery: (query: string) => void;
  
  openCartSidebar: () => void;
  closeCartSidebar: () => void;
  toggleCartSidebar: () => void;
  
  setGlobalLoading: (loading: boolean, message?: string) => void;
}

const initialState: UIState = {
  toasts: [],
  isModalOpen: false,
  modalContent: null,
  modalTitle: undefined,
  isMobileMenuOpen: false,
  isSearchOpen: false,
  searchQuery: '',
  isCartSidebarOpen: false,
  isGlobalLoading: false,
  loadingMessage: undefined,
};

export const useUIStore = create<UIState & UIActions>()((set, get) => ({
  ...initialState,

  addToast: (toast) => {
    const id = crypto.randomUUID();
    const newToast: Toast = { ...toast, id };
    
    set((state) => ({
      toasts: [...state.toasts, newToast],
    }));

    const duration = toast.duration ?? 5000;
    if (duration > 0) {
      setTimeout(() => {
        get().removeToast(id);
      }, duration);
    }
  },

  removeToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((toast) => toast.id !== id),
    }));
  },

  clearToasts: () => {
    set({ toasts: [] });
  },

  openModal: (content, title) => {
    set({
      isModalOpen: true,
      modalContent: content,
      modalTitle: title,
    });
  },

  closeModal: () => {
    set({
      isModalOpen: false,
      modalContent: null,
      modalTitle: undefined,
    });
  },

  toggleMobileMenu: () => {
    set((state) => ({ isMobileMenuOpen: !state.isMobileMenuOpen }));
  },

  closeMobileMenu: () => {
    set({ isMobileMenuOpen: false });
  },

  openSearch: () => {
    set({ isSearchOpen: true });
  },

  closeSearch: () => {
    set({ isSearchOpen: false, searchQuery: '' });
  },

  setSearchQuery: (query) => {
    set({ searchQuery: query });
  },

  openCartSidebar: () => {
    set({ isCartSidebarOpen: true });
  },

  closeCartSidebar: () => {
    set({ isCartSidebarOpen: false });
  },

  toggleCartSidebar: () => {
    set((state) => ({ isCartSidebarOpen: !state.isCartSidebarOpen }));
  },

  setGlobalLoading: (loading, message) => {
    set({
      isGlobalLoading: loading,
      loadingMessage: loading ? message : undefined,
    });
  },
}));

export const toast = {
  success: (message: string, duration?: number) => 
    useUIStore.getState().addToast({ type: 'success', message, duration }),
  
  error: (message: string, duration?: number) => 
    useUIStore.getState().addToast({ type: 'error', message, duration }),
  
  warning: (message: string, duration?: number) => 
    useUIStore.getState().addToast({ type: 'warning', message, duration }),
  
  info: (message: string, duration?: number) => 
    useUIStore.getState().addToast({ type: 'info', message, duration }),
};
