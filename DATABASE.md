# Base de datos

Nido usa **Supabase** como backend: PostgreSQL gestionado, autenticación (Supabase Auth) y Row Level Security (RLS) para aislar los datos de cada usuario.

## Tablas (schema v2)

El esquema actual vive en [supabase/schema-v2.sql](./supabase/schema-v2.sql) y define 10 tablas:

| Tabla | Propósito |
|-------|-----------|
| `users` | Perfil de usuario, sincronizado 1:1 con `auth.users` vía trigger |
| `persons` | Personas que pueden asociarse a una transacción (escalable, sin hardcodeo) |
| `accounts` | Cuentas bancarias, efectivo, tarjetas y wallets, con balance actualizado |
| `categories` | Categorías de ingreso/gasto; incluye categorías del sistema (`is_system`) |
| `transactions` | Registro de ingresos y gastos, ligados a cuenta, categoría y persona |
| `budgets` | Presupuesto mensual por categoría, con `spent` y `status` calculados |
| `savings_goals` | Objetivos de ahorro con meta, acumulado y progreso |
| `savings_transactions` | Asignaciones de fondos de una cuenta a un objetivo de ahorro |
| `trusted_devices` | Dispositivos que omiten el segundo factor (MFA) durante 30 días |
| `settings` | Preferencias del usuario (moneda, idioma, tema, notificaciones) |

## ENUMs

El esquema centraliza los estados válidos en tipos `ENUM` de PostgreSQL en vez de strings libres: `account_type`, `transaction_type`, `transaction_status`, `category_type`, `priority_level`, `budget_status`, `budget_cycle`, `theme_preference`.

## Triggers automáticos

Cuatro triggers mantienen datos derivados sin lógica extra en el cliente:

1. **`update_updated_at_column()`** — refresca `updated_at` en cada UPDATE, en todas las tablas que lo tienen.
2. **`update_account_balance()`** — recalcula `current_balance` de la cuenta al insertar, actualizar o borrar una transacción completada.
3. **`update_budget_spent()`** — recalcula `spent` del presupuesto correspondiente cuando cambia una transacción de tipo `expense`.
4. **`update_goal_accumulated()`** — recalcula `accumulated` de un objetivo de ahorro al insertar/borrar una `savings_transaction`, y lo marca `completed` al alcanzar la meta.

## Row Level Security (RLS)

RLS está habilitado en `users`, `persons`, `accounts`, `categories`, `transactions`, `budgets`, `savings_goals`, `savings_transactions` y `settings`. Cada política restringe el acceso a `auth.uid() = user_id` (o `= id` en `users`), así que un usuario autenticado solo puede leer y modificar sus propios datos — con la excepción de las categorías del sistema (`is_system = true`), visibles para todos.

> `trusted_devices` no tiene RLS habilitado en el esquema actual; el acceso se controla desde el servidor con la `service_role` key.

## Configuración

1. Crea un proyecto en [Supabase](https://supabase.com/dashboard).
2. Ejecuta [supabase/schema-v2.sql](./supabase/schema-v2.sql) completo desde el SQL Editor del dashboard (o `supabase db push` si usas la CLI).
3. Copia `.env.example` a `.env.local` y rellena las variables con las credenciales de tu proyecto (ver [.env.example](./.env.example)).
   - ⚠️ `SUPABASE_SERVICE_ROLE_KEY` nunca debe exponerse al cliente ni commitearse — solo se usa en código de servidor.

Más contexto y detalle campo por campo en [supabase/README.md](./supabase/README.md); historial de cambios del esquema en [supabase/CHANGELOG-v2.md](./supabase/CHANGELOG-v2.md).

## Scripts (`scripts/`)

| Script | Qué hace |
|--------|----------|
| `check-db.ts` | Chequeo rápido de conexión y estado de la base de datos |
| `diagnose.ts` | Diagnóstico general de configuración y conectividad |
| `execute-rls-fix.ts` | Imprime el SQL de `supabase/fix-rls-policies.sql` para aplicarlo manualmente |
| `execute-schema.ts` | Muestra instrucciones y una vista previa para ejecutar `schema-v2.sql` |
| `test-registration-flow.ts` | Prueba el flujo completo de registro de usuario |
| `test-supabase.ts` | Verifica que el cliente puede conectar con Supabase |
| `verify-database.ts` | Comprueba que las tablas del schema v2 existen y lista las categorías del sistema |

Todos los scripts que usan credenciales leen `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY` desde `.env.local` — sin fallback hardcodeado, fallan explícitamente si faltan.
