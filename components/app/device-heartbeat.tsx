"use client";

import { useCallback, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

import { useCurrentUser } from "@/features/iam/providers/current-user-provider";

const HEARTBEAT_STORAGE_KEY = "device_heartbeat_at";
const HEARTBEAT_INTERVAL_MS = 12 * 60 * 60 * 1000;

export function DeviceHeartbeat() {
  const pathname = usePathname();
  const user = useCurrentUser();
  const lastAttemptRef = useRef(0);

  const sendHeartbeat = useCallback(async () => {
    const now = Date.now();
    let lastHeartbeat = lastAttemptRef.current;
    const storageKey = `${HEARTBEAT_STORAGE_KEY}:${user.id}`;

    try {
      const stored = Number(window.localStorage.getItem(storageKey));
      if (Number.isFinite(stored)) lastHeartbeat = Math.max(lastHeartbeat, stored);
    } catch {
      // The in-memory timestamp still prevents repeated calls if storage is disabled.
    }

    if (now - lastHeartbeat < HEARTBEAT_INTERVAL_MS) return;

    lastAttemptRef.current = now;
    try {
      window.localStorage.setItem(storageKey, String(now));
    } catch {
      // Heartbeats still work when localStorage is unavailable.
    }

    try {
      await fetch("/api/devices/heartbeat", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        keepalive: true,
      });
    } catch {
      // A heartbeat is best-effort and must never interrupt navigation.
    }
  }, [user.id]);

  useEffect(() => {
    void sendHeartbeat();

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") void sendHeartbeat();
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", onVisibilityChange);
  }, [pathname, sendHeartbeat]);

  return null;
}
