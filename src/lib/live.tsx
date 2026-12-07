"use client";

import { Client, type IMessage } from "@stomp/stompjs";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { API_URL, api, getToken } from "./api";
import { useAuth } from "./auth";
import type { ChatMessage, Notification } from "./types";

type Events = {
  message: ChatMessage;
  notification: Notification;
  read: { applicationId: number };
};
type Listener<K extends keyof Events> = (payload: Events[K]) => void;

interface Live {
  connected: boolean;
  unreadNotifications: number;
  unreadMessages: number;
  refreshCounts: () => void;
  on: <K extends keyof Events>(event: K, fn: Listener<K>) => () => void;
}

const LiveContext = createContext<Live | null>(null);

/** Keeps one WebSocket (STOMP) connection for the signed-in user. */
export function LiveProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [connected, setConnected] = useState(false);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [unreadMessages, setUnreadMessages] = useState(0);
  const listeners = useRef<{ [K in keyof Events]: Set<Listener<K>> }>({
    message: new Set(),
    notification: new Set(),
    read: new Set(),
  });

  const refreshCounts = useCallback(() => {
    if (!user) return;
    api.get<{ count: number }>("/api/notifications/unread-count").then((r) => setUnreadNotifications(r.count)).catch(() => {});
    if (user.role === "STUDENT" || user.role === "COMPANY") {
      api.get<{ count: number }>("/api/messages/unread-count").then((r) => setUnreadMessages(r.count)).catch(() => {});
    }
  }, [user]);

  useEffect(() => {
    if (!user) {
      setUnreadNotifications(0);
      setUnreadMessages(0);
      return;
    }
    refreshCounts();
    const token = getToken();
    if (!token) return;
    const emit = <K extends keyof Events>(event: K, payload: Events[K]) =>
      listeners.current[event].forEach((fn) => (fn as Listener<K>)(payload));
    const parse = (m: IMessage) => {
      try {
        return JSON.parse(m.body);
      } catch {
        return null;
      }
    };
    const client = new Client({
      brokerURL: API_URL.replace(/^http/, "ws") + "/ws",
      connectHeaders: { Authorization: `Bearer ${token}` },
      reconnectDelay: 5000,
      heartbeatIncoming: 20000,
      heartbeatOutgoing: 20000,
      onConnect: () => {
        setConnected(true);
        client.subscribe("/user/queue/notifications", (m) => {
          const n = parse(m) as Notification | null;
          if (!n) return;
          setUnreadNotifications((c) => c + 1);
          emit("notification", n);
        });
        client.subscribe("/user/queue/messages", (m) => {
          const msg = parse(m) as ChatMessage | null;
          if (!msg) return;
          if (msg.senderId !== user.id) setUnreadMessages((c) => c + 1);
          emit("message", msg);
        });
        client.subscribe("/user/queue/read", (m) => {
          const r = parse(m) as { applicationId: number } | null;
          if (r) emit("read", r);
        });
      },
      onWebSocketClose: () => setConnected(false),
      onStompError: () => setConnected(false),
    });
    client.activate();
    return () => {
      setConnected(false);
      void client.deactivate();
    };
  }, [user, refreshCounts]);

  const on = useCallback(<K extends keyof Events>(event: K, fn: Listener<K>) => {
    const set = listeners.current[event] as Set<Listener<K>>;
    set.add(fn);
    return () => {
      set.delete(fn);
    };
  }, []);

  const value = useMemo(
    () => ({ connected, unreadNotifications, unreadMessages, refreshCounts, on }),
    [connected, unreadNotifications, unreadMessages, refreshCounts, on],
  );
  return <LiveContext.Provider value={value}>{children}</LiveContext.Provider>;
}

export function useLive() {
  const ctx = useContext(LiveContext);
  if (!ctx) throw new Error("useLive must be used inside LiveProvider");
  return ctx;
}
