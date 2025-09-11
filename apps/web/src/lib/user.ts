import { useEffect, useState } from "react";

const KEY = "floclok.currentUserId";

export function useCurrentUserId() {
  const [id, setId] = useState<string | null>(null);
  useEffect(() => {
    const v = localStorage.getItem(KEY);
    if (v) {
      setId(v);
    }
  }, []);
  return {
    id,
    set(userId: string) {
      localStorage.setItem(KEY, userId);
      window.location.reload();
    },
    clear() {
      localStorage.removeItem(KEY);
      window.location.reload();
    },
  };
}
