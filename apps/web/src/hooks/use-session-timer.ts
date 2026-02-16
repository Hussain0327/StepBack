"use client";

import { useState, useEffect, useRef } from "react";

export function useSessionTimer(running: boolean) {
  const [elapsed, setElapsed] = useState(0);
  const startRef = useRef<number | null>(null);
  const elapsedBeforeStartRef = useRef(0);

  useEffect(() => {
    if (!running) {
      startRef.current = null;
      return;
    }

    startRef.current = Date.now() - elapsedBeforeStartRef.current * 1000;
    const tick = () => {
      if (startRef.current === null) return;
      const nextElapsed = Math.floor((Date.now() - startRef.current) / 1000);
      elapsedBeforeStartRef.current = nextElapsed;
      setElapsed(nextElapsed);
    };

    tick();
    const intervalId = window.setInterval(tick, 1000);
    return () => window.clearInterval(intervalId);
  }, [running]);

  const minutes = Math.floor(elapsed / 60);
  const seconds = elapsed % 60;
  const formatted = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

  return { elapsed, formatted };
}
