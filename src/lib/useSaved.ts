import { useEffect, useState } from "react";

const PREFIX = "app-builder:";

/** State that survives a reload. It stays in this browser and is never sent anywhere. */
export function useSaved<T>(key: string, initial: T) {
  const [value, setValue] = useState(initial);
  useEffect(() => {
    try {
      const saved = localStorage.getItem(PREFIX + key);
      if (saved) setValue(JSON.parse(saved) as T);
    } catch { /* storage is blocked or holds something unreadable, so start fresh */ }
  }, [key]);
  const save = (next: T) => {
    setValue(next);
    try { localStorage.setItem(PREFIX + key, JSON.stringify(next)); } catch { /* storage is blocked, so it lasts for this visit */ }
  };
  return [value, save] as const;
}
