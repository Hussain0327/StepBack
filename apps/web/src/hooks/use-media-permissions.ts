"use client";

import { useState, useCallback } from "react";

export function useMediaPermissions() {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);

  const requestPermission = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((t) => t.stop());
      setHasPermission(true);
      setError(null);
      return true;
    } catch (err) {
      setHasPermission(false);
      setError(err instanceof Error ? err.message : "Microphone access denied");
      return false;
    }
  }, []);

  return { hasPermission, error, requestPermission };
}
