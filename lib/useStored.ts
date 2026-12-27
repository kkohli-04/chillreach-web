"use client";
import { useCallback, useEffect, useState } from "react";

/** State kept in this browser. Falls back to memory when storage is blocked. */
export function useStored<T>(key: string, initial: T) {
  const [value, setValue] = useState(initial);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(key);
      if (saved) setValue(JSON.parse(saved) as T);
    } catch {}
  }, [key]);

  const save = useCallback((next: T) => {
    setValue(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {}
  }, [key]);

  return [value, save] as const;
}
