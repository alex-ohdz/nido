"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useRouter } from "next/navigation";

interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  // Verificar si hay sesión guardada al cargar
  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    // Simulación de login - en producción sería una llamada API
    setIsLoading(true);
    
    // Simulamos delay de red
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // Usuario de prueba predefinido
    if (email === "prueba@nido.com" && password === "123456") {
      const testUser: User = {
        id: "test-user-001",
        name: "Usuario Prueba",
        email: "prueba@nido.com",
        avatar: "UP",
      };

      setUser(testUser);
      localStorage.setItem("user", JSON.stringify(testUser));
      setIsLoading(false);
      return true;
    }

    // Validación genérica para otros usuarios
    if (email && password.length >= 6) {
      const mockUser: User = {
        id: "1",
        name: email.split("@")[0],
        email: email,
        avatar: email.substring(0, 2).toUpperCase(),
      };

      setUser(mockUser);
      localStorage.setItem("user", JSON.stringify(mockUser));
      setIsLoading(false);
      return true;
    }

    setIsLoading(false);
    return false;
  };

  const register = async (name: string, email: string, password: string): Promise<boolean> => {
    // Simulación de registro - en producción sería una llamada API
    setIsLoading(true);

    // Simulamos delay de red
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // Validación simple para demo
    if (name && email && password.length >= 6) {
      const mockUser: User = {
        id: Date.now().toString(),
        name: name,
        email: email,
        avatar: name.substring(0, 2).toUpperCase(),
      };

      setUser(mockUser);
      localStorage.setItem("user", JSON.stringify(mockUser));
      setIsLoading(false);
      return true;
    }

    setIsLoading(false);
    return false;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("user");
    router.push("/login");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        login,
        register,
        logout,
        isLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
