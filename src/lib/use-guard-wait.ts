import { useCallback, useEffect, useState } from "react";
import { guardWaitSeconds } from "./guard-rules";

export function useGuardWait() {
  const [remaining, setRemaining] = useState(0);
  const [until, setUntil] = useState(0);
  const handleError = useCallback((error: unknown) => {
    const seconds = guardWaitSeconds(error);
    if (seconds > 0) { setUntil(Date.now() + seconds * 1000); setRemaining(seconds); }
    return seconds;
  }, []);
  useEffect(() => {
    if (!until) return;
    const id = setInterval(() => {
      const next = Math.max(0, Math.ceil((until - Date.now()) / 1000));
      setRemaining(next);
      if (!next) setUntil(0);
    }, 250);
    return () => clearInterval(id);
  }, [until]);
  return { remaining, handleError };
}
