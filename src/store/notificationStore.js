import { create } from 'zustand';
import adminService from '../services/adminService';
import chefService from '../services/chefService';

export const useNotificationStore = create((set, get) => ({
  unreadCount: 0,
  notifications: [],
  loading: false,

  fetchUnreadCount: async (userId, role) => {
    try {
      let data = [];
      if (role === 'ADMIN') {
        data = await adminService.getNotifications();
      } else {
        data = await chefService.getNotifications(userId);
      }
      const unread = data.filter(n => !n.lu).length;
      set({ unreadCount: unread, notifications: data });
    } catch (error) {
      console.error("Failed to fetch notifications:", error);
    }
  },

  setUnreadCount: (count) => set({ unreadCount: count }),
  
  markAsRead: (id) => {
    const { notifications, unreadCount } = get();
    const updated = notifications.map(n => n.id === id ? { ...n, lu: true } : n);
    set({ 
      notifications: updated, 
      unreadCount: Math.max(0, unreadCount - 1) 
    });
  }
}));
