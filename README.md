# 🏡 Nido

**Nido** es una aplicación completa para la gestión del hogar, construida con Next.js y **arquitectura Bulletproof React** para un código escalable y mantenible.

La app está diseñada como una plataforma modular a la que se irán añadiendo funcionalidades. Por ahora incluye implementado:

- 💰 **Finanzas del hogar** — un sistema completo de finanzas personales/familiares:
  - Cuentas (banco, efectivo, tarjetas, monederos) con balances actualizados automáticamente
  - Registro de transacciones (ingresos y gastos) con categorías, filtros y paginación
  - Presupuestos mensuales por categoría con alertas de límite
  - Objetivos de ahorro con seguimiento de progreso
  - Dashboard con visualización en tiempo real (gráfico donut de distribución)
  - Autenticación con MFA y dispositivos de confianza

## 🏗️ Arquitectura

Este proyecto sigue el patrón **Bulletproof React**. Consulta [ARCHITECTURE.md](./ARCHITECTURE.md) para la documentación detallada.

- ✅ Organización feature-first
- ✅ Barrel exports para imports limpios
- ✅ Código colocado dentro de cada feature
- ✅ Alias de rutas TypeScript
- ✅ Separación de responsabilidades

## 🎯 Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Lenguaje**: TypeScript
- **Estilos**: Tailwind CSS 4
- **Base de datos**: Supabase (PostgreSQL) — ver [DATABASE.md](./DATABASE.md)
- **Iconos**: Iconify (Lucide + Font Awesome)
- **Testing**: Vitest + React Testing Library (unit) · Playwright (E2E)
- **Gestor de paquetes**: pnpm

## 🚀 Empezando

1. Instala las dependencias:

```bash
pnpm install
```

2. Configura la base de datos siguiendo [DATABASE.md](./DATABASE.md) y copia `.env.example` a `.env.local` con tus credenciales de Supabase.

3. Arranca el servidor de desarrollo:

```bash
pnpm dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

## 📁 Estructura del Proyecto

```
src/
├── app/              # Next.js App Router
├── components/       # Componentes UI compartidos
├── features/         # Módulos por feature (finanzas, dashboard, ...)
├── lib/              # Configuración de librerías externas
├── hooks/            # Custom React hooks
├── utils/            # Funciones utilitarias
├── config/           # Configuración de la app
├── types/            # Tipos TypeScript compartidos
└── stores/           # Estado global
```

## 📚 Documentación

- [Base de datos](./DATABASE.md)
- [Guía de arquitectura](./ARCHITECTURE.md)
- [Convenciones](./CONVENTIONS.md)
- [Esquema de Supabase](./supabase/README.md)

## 📄 Licencia

Este proyecto está licenciado bajo la **GNU Affero General Public License v3.0 (AGPL-3.0)**. Consulta [LICENSE](./LICENSE) para el texto completo.
