# Convenciones de Código

## 📁 Nomenclatura de Archivos

### Componentes
- **React Components**: `PascalCase.tsx`
  - ✅ `Button.tsx`, `UserProfile.tsx`, `DashboardCard.tsx`
  - ❌ `button.tsx`, `user-profile.tsx`

### Utilidades y Helpers
- **Funciones/Utils**: `camelCase.ts`
  - ✅ `formatDate.ts`, `validateEmail.ts`
  - ❌ `FormatDate.ts`, `validate-email.ts`

### Tipos
- **Types/Interfaces**: `index.ts` o descriptivo
  - ✅ `types/index.ts`, `types/user.ts`

### Hooks
- **Custom Hooks**: `usePascalCase.ts`
  - ✅ `useDarkMode.ts`, `useAuth.ts`
  - ❌ `darkMode.ts`, `use-auth.ts`

### API
- **API Functions**: `verbNoun.ts`
  - ✅ `getUser.ts`, `createPost.ts`, `updateProfile.ts`
  - ❌ `user.ts`, `api.ts`

## 🏷️ Nomenclatura de Variables

### Componentes
```typescript
// ✅ PascalCase para componentes
export function UserCard() {}
export const DashboardLayout = () => {};

// ❌ Evitar
export function userCard() {}
export const dashboard_layout = () => {};
```

### Funciones
```typescript
// ✅ camelCase para funciones
function getUserData() {}
const calculateTotal = () => {};

// ❌ Evitar
function GetUserData() {}
const CalculateTotal = () => {};
```

### Constantes
```typescript
// ✅ UPPER_SNAKE_CASE para constantes verdaderas
const API_URL = 'https://api.example.com';
const MAX_RETRY_COUNT = 3;

// ✅ camelCase para configuraciones
const apiConfig = { url: '...', timeout: 5000 };

// ❌ Evitar
const api_url = 'https://api.example.com';
const ApiUrl = 'https://api.example.com';
```

### Tipos e Interfaces
```typescript
// ✅ PascalCase para tipos e interfaces
interface UserData {}
type ApiResponse = {};

// ❌ Evitar
interface userData {}
type api_response = {};
```

## 📂 Estructura de Carpetas

### Features
```
features/
└── nombre-feature/        # kebab-case
    ├── components/
    ├── api/
    ├── types/
    └── utils/
```

### Componentes UI
```
components/
└── ui/
    ├── Button.tsx         # PascalCase
    ├── Input.tsx
    └── index.ts
```

## 💾 Exports

### Named Exports (Preferido)
```typescript
// ✅ Preferir named exports
export function Button() {}
export const Icon = () => {};

// Uso
import { Button, Icon } from '@/components/ui';
```

### Default Exports
```typescript
// ✅ Solo para páginas de Next.js
export default function HomePage() {}

// ❌ Evitar en componentes compartidos
export default Button;
```

## 📝 Comentarios

### Documentación de Funciones
```typescript
/**
 * Formatea un número como moneda
 * @param amount - El monto a formatear
 * @param currency - El símbolo de moneda (por defecto: '€')
 * @returns String formateado como moneda
 */
export function formatCurrency(amount: number, currency = '€'): string {
  return `${currency} ${amount.toLocaleString('es-ES')}`;
}
```

### Comentarios TODO
```typescript
// TODO: Implementar validación de email
// FIXME: Bug con fechas antes de 2000
// NOTE: Este componente será deprecado en v2
```

## 🎨 Imports

### Orden de Imports
```typescript
// 1. React y librerías externas
import { useState } from 'react';
import { format } from 'date-fns';

// 2. Imports internos (por orden de proximidad)
import { Button } from '@/components/ui';
import { useAuth } from '@/hooks';
import { formatDate } from '@/utils';

// 3. Tipos (al final)
import type { User } from '@/types';
import type { DashboardData } from './types';

// 4. Estilos (si los hay)
import './styles.css';
```

## 🔧 Props de Componentes

### Interfaces para Props
```typescript
// ✅ Sufijo Props para interfaces de props
interface ButtonProps {
  label: string;
  onClick: () => void;
  variant?: 'primary' | 'secondary';
}

export function Button({ label, onClick, variant = 'primary' }: ButtonProps) {
  return <button onClick={onClick}>{label}</button>;
}

// ❌ Evitar
interface IButton {}
interface ButtonProperties {}
```

## 🎯 Reglas Generales

1. **Consistencia**: Sigue las convenciones existentes en el proyecto
2. **Claridad**: Los nombres deben ser descriptivos y claros
3. **Brevedad**: No sacrifiques la claridad, pero evita nombres innecesariamente largos
4. **TypeScript**: Siempre usa tipos explícitos cuando sea posible
5. **Comentarios**: Documenta el "por qué", no el "qué"

## 🚫 Anti-patrones a Evitar

```typescript
// ❌ Nombres genéricos
const data = {};
const temp = '';
const x = 1;

// ✅ Nombres descriptivos
const userData = {};
const temporaryToken = '';
const maxRetries = 1;

// ❌ Abreviaciones confusas
const usrMgr = {};
const btnClkHdlr = () => {};

// ✅ Nombres completos
const userManager = {};
const buttonClickHandler = () => {};

// ❌ Mezclar estilos
const user_Name = '';
const UserAge = 0;

// ✅ Estilo consistente
const userName = '';
const userAge = 0;
```
