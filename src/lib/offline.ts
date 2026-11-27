import { useEffect, useState } from "react";

export function useOnline() {
  const [online, setOnline] = useState(true);
  useEffect(() => {
    setOnline(navigator.onLine);
    const on = () => setOnline(true), off = () => setOnline(false);
    window.addEventListener("online", on); window.addEventListener("offline", off);
    return () => { window.removeEventListener("online", on); window.removeEventListener("offline", off); };
  }, []);
  return online;
}

const PREFIX = "kdb-cache:";
export function cacheSet(key: string, value: unknown) {
  try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); } catch { /* storage full */ }
}
export function cacheGet<T>(key: string): T | undefined {
  try { const v = localStorage.getItem(PREFIX + key); return v ? (JSON.parse(v) as T) : undefined; } catch { return undefined; }
}

/** Fetch, cache on success, fall back to the cached copy on failure. */
export async function withCache<T>(key: string, fn: () => Promise<T>): Promise<{ data: T; cached: boolean }> {
  try {
    const data = await fn();
    cacheSet(key, data);
    return { data, cached: false };
  } catch (e) {
    const c = cacheGet<T>(key);
    if (c !== undefined) return { data: c, cached: true };
    throw e;
  }
}

export const USD_TO_KES = 129;
export const kes = (usd: number) => Math.round(usd * USD_TO_KES).toLocaleString();
