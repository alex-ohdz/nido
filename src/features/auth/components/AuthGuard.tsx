"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/contexts";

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

  // Mostrar loading mientras verifica autenticación
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 dark:bg-slate-900">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600 dark:text-slate-400">Cargando...</p>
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
