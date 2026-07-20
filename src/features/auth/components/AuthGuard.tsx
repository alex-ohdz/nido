"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/contexts";
import { Icon } from "@/components/ui";
import { iconsMap } from "@/lib";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // Rutas públicas que no requieren autenticación
    const publicRoutes = ["/login"];
    const isPublicRoute =
      publicRoutes.includes(pathname) || pathname.startsWith("/invite");

    if (!isLoading && !isAuthenticated && !isPublicRoute) {
      router.push("/login");
    }

    if (!isLoading && isAuthenticated && isPublicRoute) {
      router.push("/");
    }
  }, [isAuthenticated, isLoading, pathname, router]);

  // Rutas públicas
  const publicRoutes = ["/login"];
  const isPublicRoute =
    publicRoutes.includes(pathname) || pathname.startsWith("/invite");

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-950">
        <div className="flex flex-col items-center gap-5">
          <div className="relative">
            <div className="w-14 h-14 bg-lime-400 rounded-2xl flex items-center justify-center">
              <Icon name={iconsMap.home} size={26} className="text-zinc-950" />
            </div>
            <div className="absolute -inset-2 bg-lime-400/15 rounded-3xl blur-md -z-10" />
          </div>
          <p className="text-base font-bold tracking-tight text-zinc-100">nido</p>
          <div className="flex gap-1.5">
            {[0, 1, 2].map(i => (
              <div
                key={i}
                className="w-1.5 h-1.5 bg-lime-400/70 rounded-full animate-bounce"
                style={{ animationDelay: `${i * 0.15}s` }}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // No mostrar contenido protegido si no está autenticado
  if (!isAuthenticated && !isPublicRoute) {
    return null;
  }

  // No mostrar rutas públicas si ya está autenticado
  if (isAuthenticated && isPublicRoute) {
    return null;
  }

  return <>{children}</>;
}
