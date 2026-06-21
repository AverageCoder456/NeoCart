'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface UIContextType {
  darkMode: boolean;
  toggleDarkMode: () => void;
  toasts: Toast[];
  addToast: (message: string, type?: Toast['type']) => void;
  removeToast: (id: string) => void;
}

const UIContext = createContext<UIContextType | undefined>(undefined);

export function UIProvider({ children }: { children: React.ReactNode }) {
  const [darkMode, setDarkMode] = useState(true);
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Initialize Dark Mode from localStorage or system preference
  useEffect(() => {
    const savedTheme = localStorage.getItem('neocart_theme');
    if (savedTheme === 'light') {
      setDarkMode(false);
      document.body.classList.add('light-theme');
    } else {
      setDarkMode(true);
      document.body.classList.remove('light-theme');
    }
  }, []);

  const toggleDarkMode = () => {
    if (darkMode) {
      setDarkMode(false);
      localStorage.setItem('neocart_theme', 'light');
      document.body.classList.add('light-theme');
    } else {
      setDarkMode(true);
      localStorage.setItem('neocart_theme', 'dark');
      document.body.classList.remove('light-theme');
    }
  };

  const addToast = (message: string, type: Toast['type'] = 'success') => {
    const id = 'toast_' + Math.random().toString(36).substr(2, 9);
    setToasts(prev => [...prev, { id, message, type }]);

    // Auto-remove toast after 4 seconds
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  return (
    <UIContext.Provider value={{ darkMode, toggleDarkMode, toasts, addToast, removeToast }}>
      {children}
      
      {/* Toast Notification Container Overlay */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-3 max-w-sm w-full">
        {toasts.map(toast => (
          <div
            key={toast.id}
            onClick={() => removeToast(toast.id)}
            className={`cursor-pointer px-4 py-3 rounded-lg shadow-lg border backdrop-blur-md flex items-center justify-between transition-all duration-300 transform translate-y-0 animate-fade-in ${
              toast.type === 'success'
                ? 'bg-purple-950/80 border-purple-500/50 text-purple-200'
                : toast.type === 'error'
                ? 'bg-red-950/80 border-red-500/50 text-red-200'
                : 'bg-cyan-950/80 border-cyan-500/50 text-cyan-200'
            }`}
          >
            <span className="text-sm font-medium">{toast.message}</span>
            <button className="ml-3 text-xs opacity-50 hover:opacity-100">&times;</button>
          </div>
        ))}
      </div>
    </UIContext.Provider>
  );
}

export function useUI() {
  const context = useContext(UIContext);
  if (context === undefined) {
    throw new Error('useUI must be used within a UIProvider');
  }
  return context;
}
