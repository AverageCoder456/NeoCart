'use client';

import React, { useState, useEffect } from 'react';
import { Bell, Check, Trash2, X } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useUI } from '@/context/UIContext';

interface Notification {
  id: string;
  message: string;
  type: 'order' | 'deal' | 'admin';
  read: boolean;
  createdAt: string;
}

interface NotificationPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function NotificationPanel({ isOpen, onClose }: NotificationPanelProps) {
  const { user } = useAuth();
  const { addToast } = useUI();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchNotifications = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await fetch('/api/notifications');
      if (res.ok) {
        const data = await res.json();
        setNotifications(data || []);
      }
    } catch (err) {
      console.error('Failed to fetch notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && user) {
      fetchNotifications();
    }
  }, [isOpen, user]);

  const handleMarkAsRead = async (id: string) => {
    try {
      const res = await fetch('/api/notifications', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      if (res.ok) {
        setNotifications(prev =>
          prev.map(n => (n.id === id ? { ...n, read: true } : n))
        );
        addToast('Alert cleared', 'info');
      }
    } catch (err) {
      console.error('Failed to mark notification read:', err);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="absolute right-10 top-16 w-80 max-h-96 glass-panel border border-slate-800 rounded-2xl shadow-2xl flex flex-col z-50 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800 bg-slate-950/40">
        <div className="flex items-center gap-2">
          <Bell className="h-4 w-4 text-cyan-400" />
          <h3 className="font-semibold text-sm text-white">System Alerts</h3>
        </div>
        <button onClick={onClose} className="p-1 rounded hover:bg-white/5 text-slate-400 hover:text-white">
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto min-h-[150px] p-2 flex flex-col gap-2">
        {!user ? (
          <div className="text-center text-xs text-slate-500 py-10">
            Please login to view notifications.
          </div>
        ) : loading ? (
          <div className="text-center text-xs text-slate-500 py-10">Loading updates...</div>
        ) : notifications.length === 0 ? (
          <div className="text-center text-xs text-slate-500 py-10">No new notifications.</div>
        ) : (
          notifications.map(notif => (
            <div
              key={notif.id}
              className={`p-2.5 rounded-lg border text-xs relative group transition-all duration-200 ${
                notif.read
                  ? 'bg-slate-900/40 border-slate-800/50 text-slate-400'
                  : 'bg-slate-900 border-purple-500/20 text-slate-200'
              }`}
            >
              <div className="flex justify-between gap-2 pr-6">
                <span>{notif.message}</span>
                {!notif.read && (
                  <button
                    onClick={() => handleMarkAsRead(notif.id)}
                    className="absolute top-2.5 right-2 p-1 bg-white/5 rounded text-cyan-400 hover:bg-cyan-900/35 hover:text-cyan-200 transition-colors"
                    title="Mark as read"
                  >
                    <Check className="h-3 w-3" />
                  </button>
                )}
              </div>
              <div className="mt-1 text-[10px] text-slate-500">
                {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
