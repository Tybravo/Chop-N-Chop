"use client";

import React, { createContext, useCallback, useContext, useState, useEffect, ReactNode } from "react";
import { useRefresh } from "@/hooks/useRefresh";
import { customerApiClient } from "@/lib/api/customerApiClient";

export type AppNotification = {
  id: string;
  title: string;
  message: string;
  type: string;
  category: string;
  isRead: boolean;
  createdAt: string;
};

interface NotificationContextType {
  notifications: AppNotification[];
  unreadCount: number;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  registerDeviceToken: (token: string) => Promise<void>;
}

const getToken = () => typeof window !== "undefined" ? localStorage.getItem("chopnchop_token") : null;

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider = ({ children }: { children: ReactNode }) => {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const refresh = useCallback(async () => {
    if (!getToken()) return;
    const latest: AppNotification[] = (await customerApiClient.get("/api/v1/notifications")).data;
    const unread: number = (await customerApiClient.get("/api/v1/notifications/unread-count")).data.unreadCount;
    setNotifications(latest);
    setUnreadCount(unread);
  }, []);

  // After the page itself, so this doesn't slow it down
  useEffect(() => {
    const timer = setTimeout(() => refresh().catch((error) => console.warn("Couldn't load the notifications", error)), 1500);
    return () => clearTimeout(timer);
  }, [refresh]);
  useRefresh(refresh);

  // --- Actions ---

  const markAsRead = async (id: string) => {
    // Optimistic UI update
    setNotifications((prev) => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
    setUnreadCount((prev) => Math.max(0, prev - 1));

    if (!getToken()) return;

    try {
      // Flag specific notification as read by UUID
      await customerApiClient.patch(`/api/v1/notifications/${id}/read`);
    } catch (error) {
      console.error("Failed to mark notification as read:", error);
      // Revert optimistic update here if necessary
    }
  };

  const markAllAsRead = async () => {
    // Optimistic UI update
    setNotifications((prev) => prev.map(n => ({ ...n, isRead: true })));
    setUnreadCount(0);

    if (!getToken()) return;

    try {
      // Clears all unread notification badges
      await customerApiClient.patch("/api/v1/notifications/read-all");
    } catch (error) {
      console.error("Failed to mark all as read:", error);
    }
  };

  const registerDeviceToken = async (fcmToken: string) => {
    if (!getToken()) return;

    try {
      // Register a mobile device token for push notifications
      await customerApiClient.post("/api/v1/notifications/devices", { token: fcmToken });
    } catch (error) {
      console.error("Failed to register device token:", error);
    }
  };

  return (
    <NotificationContext.Provider value={{ notifications, unreadCount, markAsRead, markAllAsRead, registerDeviceToken }}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error("useNotifications must be used within a NotificationProvider");
  }
  return context;
};