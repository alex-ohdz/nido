# Nido - Project Structure

This project follows the **Bulletproof React** architecture pattern for better scalability and maintainability.

## 📁 Folder Structure

```
src/
├── app/                    # Next.js App Router
│   ├── layout.tsx         # Root layout
│   ├── page.tsx           # Home page
│   └── globals.css        # Global styles
│
├── components/            # Shared components across features
│   └── ui/               # Reusable UI components
│       ├── Icon.tsx
│       └── index.ts
│
├── features/             # Feature-based modules
│   └── dashboard/       # Dashboard feature
│       ├── api/         # API calls specific to dashboard
│       ├── components/  # Dashboard-specific components
│       ├── types/       # Dashboard-specific types
│       ├── utils/       # Dashboard-specific utilities
│       └── index.ts     # Public API of the feature
│
├── lib/                 # External library configurations
│   ├── iconMap.ts      # Icon mapping
│   ├── iconify.ts      # Iconify setup
│   └── index.ts
│
├── hooks/              # Shared custom React hooks
│
├── stores/             # Global state management
│
├── types/              # Shared TypeScript types
│   └── index.ts
│
├── utils/              # Shared utility functions
│   ├── format.ts
│   └── index.ts
│
├── config/             # App configuration
│   ├── site.ts
│   └── index.ts
│
└── testing/            # Testing utilities and mocks
    └── index.ts
```

## 🎯 Architecture Principles

### Feature-First Organization
Each feature is self-contained with its own:
- Components
- API calls
- Types
- Utilities

### Barrel Exports (index.ts)
Each folder has an `index.ts` that exports its public API, making imports cleaner:

```typescript
// ❌ Before
import { Icon } from '@/components/ui/Icon';

// ✅ After
import { Icon } from '@/components/ui';
```

### Path Aliases
Configured in `tsconfig.json` for clean imports:
- `@/` - src root
- `@/components/*` - Shared components
- `@/features/*` - Feature modules
- `@/lib/*` - External library configs
- `@/utils/*` - Utility functions
- etc.

### Component Organization
- **Shared components** (`src/components/`) - Reusable across features
- **Feature components** (`src/features/*/components/`) - Feature-specific

## 🚀 Adding a New Feature

1. Create feature folder: `src/features/my-feature/`
2. Add subfolders: `components/`, `api/`, `types/`, `utils/`
3. Create `index.ts` to export public API
4. Import in pages: `import { MyComponent } from '@/features/my-feature';`

## 📝 Best Practices

- Keep features isolated and independent
- Use barrel exports for clean imports
- Colocate related code within features
- Share only what's necessary through index.ts
- Keep components small and focused
