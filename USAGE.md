# Guía de Uso - Bulletproof React

## 📝 Ejemplos de Uso

### Importar Componentes UI

```typescript
// ✅ Correcto - Import limpio usando barrel export
import { Icon } from '@/components/ui';

// ❌ Evitar - Import directo del archivo
import { Icon } from '@/components/ui/Icon';
```

### Importar desde Features

```typescript
// ✅ Correcto - Import desde el índice del feature
import { Card, getDashboardData } from '@/features/dashboard';
import type { DashboardData } from '@/features/dashboard';

// ❌ Evitar - Import directo de archivos internos
import { Card } from '@/features/dashboard/components/Card';
```

### Importar Utilidades

```typescript
// ✅ Correcto
import { formatCurrency, formatDate } from '@/utils';
import { iconsMap } from '@/lib';
import { siteConfig } from '@/config';
```

### Usar Custom Hooks

```typescript
import { useDarkMode } from '@/hooks';

function MyComponent() {
  const isDark = useDarkMode();
  
  return <div>{isDark ? '🌙' : '☀️'}</div>;
}
```

## 🏗️ Crear un Nuevo Feature

### Paso 1: Crear la estructura de carpetas

```bash
src/features/
└── mi-feature/
    ├── api/
    ├── components/
    ├── types/
    ├── utils/
    └── index.ts
```

### Paso 2: Crear componentes

```typescript
// src/features/mi-feature/components/MiComponente.tsx
export function MiComponente() {
  return <div>Mi componente</div>;
}

// src/features/mi-feature/components/index.ts
export { MiComponente } from './MiComponente';
```

### Paso 3: Definir tipos

```typescript
// src/features/mi-feature/types/index.ts
export interface MiDato {
  id: string;
  nombre: string;
}
```

### Paso 4: Crear funciones API

```typescript
// src/features/mi-feature/api/getMiDato.ts
import type { MiDato } from '../types';

export async function getMiDato(): Promise<MiDato> {
  const response = await fetch('/api/mi-dato');
  return response.json();
}

// src/features/mi-feature/api/index.ts
export { getMiDato } from './getMiDato';
```

### Paso 5: Exportar API pública del feature

```typescript
// src/features/mi-feature/index.ts
export { MiComponente } from './components';
export { getMiDato } from './api';
export type { MiDato } from './types';
```

### Paso 6: Usar el feature en una página

```typescript
// src/app/mi-pagina/page.tsx
import { MiComponente, getMiDato } from '@/features/mi-feature';
import type { MiDato } from '@/features/mi-feature';

export default async function MiPagina() {
  const dato = await getMiDato();
  
  return <MiComponente />;
}
```

## 🎯 Mejores Prácticas

### 1. Mantén los features independientes
Cada feature debe ser autocontenido y no depender de otros features.

```typescript
// ✅ Correcto - Componentes compartidos
import { Icon } from '@/components/ui';

// ❌ Evitar - Depender de otros features
import { Card } from '@/features/dashboard';
```

### 2. Usa barrel exports
Cada carpeta debe tener un `index.ts` que exporte solo lo público.

```typescript
// src/components/ui/index.ts
export { Icon } from './Icon';
export { Button } from './Button';
// No exportar componentes internos o helpers privados
```

### 3. Coloca el código cerca de donde se usa
Si algo es específico de un feature, manténlo dentro del feature.

```
✅ src/features/dashboard/utils/formatCurrency.ts  (específico del dashboard)
❌ src/utils/formatDashboardCurrency.ts  (debería estar en el feature)
```

### 4. Comparte solo lo necesario
```typescript
// src/features/mi-feature/index.ts
// Solo exporta lo que otros features o páginas necesitan
export { ComponentePublico } from './components';
// No exportar: ComponenteInterno, helpers privados, etc.
```

## 🔧 Configuración de Path Aliases

Los path aliases ya están configurados en `tsconfig.json`:

```json
{
  "paths": {
    "@/*": ["./src/*"],
    "@/components/*": ["./src/components/*"],
    "@/features/*": ["./src/features/*"],
    "@/lib/*": ["./src/lib/*"],
    "@/utils/*": ["./src/utils/*"],
    "@/hooks/*": ["./src/hooks/*"],
    "@/config/*": ["./src/config/*"],
    "@/types/*": ["./src/types/*"],
    "@/stores/*": ["./src/stores/*"]
  }
}
```

## 📚 Recursos

- [Bulletproof React](https://github.com/alan2207/bulletproof-react)
- [Next.js Documentation](https://nextjs.org/docs)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
