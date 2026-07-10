"use client";

import { useCallback } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";

export function useModalRoute(key: string) {
  const router       = useRouter();
  const pathname     = usePathname();
  const searchParams = useSearchParams();

  const isOpen = searchParams.get("modal") === key;
  const id     = searchParams.get("id") ?? undefined;

  const open = useCallback(
    (extra?: Record<string, string>) => {
      const params = new URLSearchParams();
      params.set("modal", key);
      if (extra) Object.entries(extra).forEach(([k, v]) => params.set(k, v));
      router.push(`${pathname}?${params.toString()}`, { scroll: false });
    },
    [router, pathname, key],
  );

  const close = useCallback(() => {
    router.replace(pathname, { scroll: false });
  }, [router, pathname]);

  return { isOpen, id, open, close };
}
