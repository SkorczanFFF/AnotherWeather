import { useMemo } from "react";

// Resolved once so a window resize never retunes budgets.
export function useIsMobile(): boolean {
  return useMemo(
    () =>
      /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
      window.matchMedia("(pointer: coarse) and (max-width: 900px)").matches,
    [],
  );
}
