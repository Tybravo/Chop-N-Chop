"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { customerApiClient } from "@/lib/api/customerApiClient";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "https://drive-thru-afia.onrender.com";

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

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider = ({ children }: { children: ReactNode }) => {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // Helper to get auth token
  const getToken = () => typeof window !== "undefined" ? localStorage.getItem("chopnchop_token") : null;

  // --- Initial Fetch (deferred to idle time so it doesn't block cold start) ---
  useEffect(() => {
    if (!getToken()) return;

    const fetchNotifications = async () => {
      try {
        // Fetch all chronological notifications
        setNotifications((await customerApiClient.get("/api/v1/notifications")).data);

        // Fetch unread count badge
        setUnreadCount((await customerApiClient.get("/api/v1/notifications/unread-count")).data.unreadCount);
      } catch (error) {
        console.error("Failed to fetch notifications:", error);
      }
    };

    // Defer non-critical network work so the UI renders first
    if (typeof window !== "undefined" && "requestIdleCallback" in window) {
      (window as Window & typeof globalThis).requestIdleCallback(() => fetchNotifications(), { timeout: 3000 });
    } else {
      setTimeout(fetchNotifications, 1500);
    }
  }, []);

  // --- Real-Time SSE Subscription (deferred, only for authenticated users) ---
  useEffect(() => {
    const token = getToken();
    if (!token) return;

    let eventSource: EventSource | null = null;
    let mounted = true;

    const connectSSE = () => {
      if (!mounted) return;
      eventSource = new EventSource(`${API_BASE_URL}/api/v1/notifications/stream?token=${token}&brand=CHOP_N_CHOP`);

      eventSource.onmessage = (event) => {
        try {
          const newNotification: AppNotification = JSON.parse(event.data);
          setNotifications((prev) => [newNotification, ...prev]);
          setUnreadCount((prev) => prev + 1);
        } catch (err) {
          console.error("Error parsing real-time notification:", err);
        }
      };

      eventSource.onerror = (err) => {
        console.error("SSE Connection Error:", err);
        eventSource?.close();
      };
    };

    // Start SSE after a short delay so it doesn't contend with initial render
    const timer = setTimeout(connectSSE, 2000);

    return () => {
      mounted = false;
      clearTimeout(timer);
      eventSource?.close();
    };
  }, []);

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