# Theme Context Usage

## Implementación completada ✅

### Archivos creados:

1. **`src/contexts/ThemeContext.tsx`** - Contexto de tema con localStorage y detección de preferencias del sistema
2. **`src/contexts/index.ts`** - Barrel export para el contexto

### Archivos modificados:

1. **`src/app/layout.tsx`** - Envuelto con `ThemeProvider` y agregado `suppressHydrationWarning` en html
2. **`src/features/finanzas/components/Topbar.tsx`** - Actualizado para usar `useTheme()` hook
3. **`tsconfig.json`** - Agregado path alias `@/contexts/*`

## Cómo usar el tema en cualquier componente:

```tsx
"use client";

import { useTheme } from "@/contexts";

export function MyComponent() {
  const { theme, toggleTheme, setTheme } = useTheme();

  return (
    <div>
      <p>Tema actual: {theme}</p>
      
      {/* Toggle entre light y dark */}
      <button onClick={toggleTheme}>
        Cambiar tema
      </button>
      
      {/* Establecer tema específico */}
      <button onClick={() => setTheme("light")}>
        Modo Claro
      </button>
      
      <button onClick={() => setTheme("dark")}>
        Modo Oscuro
      </button>
    </div>
  );
}
```

## Características:

✅ **Persistencia**: Guarda la preferencia en localStorage
✅ **Detección automática**: Lee la preferencia del sistema operativo
✅ **Sin flash**: Evita el parpadeo de contenido con `suppressHydrationWarning`
✅ **Reactivo**: Todos los componentes se actualizan automáticamente
✅ **Tipado**: TypeScript completo

## Clases de Tailwind disponibles:

```tsx
// Ejemplo de uso de dark mode en Tailwind
<div className="bg-white dark:bg-gray-900">
  <p className="text-gray-900 dark:text-white">
    Este texto cambia según el tema
  </p>
</div>
```

## Botón de toggle en Topbar:

El botón en `Topbar.tsx` ahora:
- Muestra ☀️ (Sun) cuando está en modo oscuro
- Muestra 🌙 (Moon) cuando está en modo claro
- Al hacer clic, alterna entre los dos modos
- El cambio persiste entre sesiones
