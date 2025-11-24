# 🗄️ Estructura de Base de Datos - NIDO Finance

## 📋 Resumen

Este es el esquema de base de datos para la aplicación de gestión financiera NIDO, diseñado para funcionar con Supabase (PostgreSQL).

## 🏗️ Tablas Principales

### 👤 users
Gestión de usuarios de la aplicación.

| Campo | Tipo | Descripción |
|-------|------|-------------|
| id | UUID | Identificador único (PK) |
| email | VARCHAR(255) | Email único del usuario |
| name | VARCHAR(255) | Nombre completo |
| avatar | VARCHAR(500) | URL del avatar |
| password_hash | VARCHAR(255) | Hash de la contraseña |
| created_at | TIMESTAMP | Fecha de creación |
| updated_at | TIMESTAMP | Última actualización |

### 💳 accounts
Cuentas bancarias y efectivo.

| Campo | Tipo | Descripción |
|-------|------|-------------|
| id | UUID | Identificador único (PK) |
| user_id | UUID | Referencia al usuario (FK) |
| name | VARCHAR(255) | Nombre de la cuenta |
| type | VARCHAR(50) | Tipo: Sueldo, Efectivo, Ahorro |
| current_balance | DECIMAL(12,2) | Balance actual |
| status | VARCHAR(20) | Estado: active, inactive |
| created_at | TIMESTAMP | Fecha de creación |
| updated_at | TIMESTAMP | Última actualización |

**Nota:** El balance se actualiza automáticamente con triggers al crear/modificar transacciones.

### 🏷️ categories
Categorías de ingresos y gastos.

| Campo | Tipo | Descripción |
|-------|------|-------------|
| id | UUID | Identificador único (PK) |
| user_id | UUID | Referencia al usuario (FK, nullable para categorías del sistema) |
| name | VARCHAR(100) | Nombre de la categoría |
| type | VARCHAR(20) | Tipo: income, expense, both |
| icon | VARCHAR(100) | Icono de Iconify |
| is_system | BOOLEAN | Si es categoría del sistema (no editable) |
| created_at | TIMESTAMP | Fecha de creación |

**Categorías del sistema predefinidas:**
- **Gastos:** Alimentación, Transporte, Vivienda, Servicios, Salud, Entretenimiento, Educación, Compras, Otros Gastos
- **Ingresos:** Salario, Freelance, Inversiones, Otros Ingresos

### 💸 transactions
Registro de todas las transacciones.

| Campo | Tipo | Descripción |
|-------|------|-------------|
| id | UUID | Identificador único (PK) |
| user_id | UUID | Referencia al usuario (FK) |
| account_id | UUID | Cuenta asociada (FK) |
| category_id | UUID | Categoría (FK) |
| description | VARCHAR(500) | Descripción de la transacción |
| amount | DECIMAL(12,2) | Monto |
| type | VARCHAR(20) | Tipo: income, expense |
| person | VARCHAR(50) | Persona: Ivett, Alex |
| payment_method | VARCHAR(100) | Método de pago |
| status | VARCHAR(20) | Estado: Completado, Pendiente |
| date | TIMESTAMP | Fecha de la transacción |
| note | TEXT | Nota adicional |
| created_at | TIMESTAMP | Fecha de creación |
| updated_at | TIMESTAMP | Última actualización |

**Triggers activos:**
- Actualiza automáticamente el balance de la cuenta
- Actualiza el campo `spent` del presupuesto correspondiente

### 📊 budgets
Presupuestos mensuales por categoría.

| Campo | Tipo | Descripción |
|-------|------|-------------|
| id | UUID | Identificador único (PK) |
| user_id | UUID | Referencia al usuario (FK) |
| category_id | UUID | Categoría presupuestada (FK) |
| month | VARCHAR(7) | Mes en formato YYYY-MM |
| monthly_limit | DECIMAL(12,2) | Límite mensual |
| spent | DECIMAL(12,2) | Gastado (actualizado automáticamente) |
| status | VARCHAR(20) | Estado calculado: ok, warning, exceeded |
| created_at | TIMESTAMP | Fecha de creación |
| updated_at | TIMESTAMP | Última actualización |

**Campo calculado automáticamente:**
- `status`: 
  - `ok`: spent ≤ 80% del límite
  - `warning`: 80% < spent ≤ 100%
  - `exceeded`: spent > 100%

### 🎯 savings_goals
Objetivos de ahorro.

| Campo | Tipo | Descripción |
|-------|------|-------------|
| id | UUID | Identificador único (PK) |
| user_id | UUID | Referencia al usuario (FK) |
| name | VARCHAR(255) | Nombre del objetivo |
| description | TEXT | Descripción |
| target | DECIMAL(12,2) | Meta de ahorro |
| accumulated | DECIMAL(12,2) | Acumulado (actualizado automáticamente) |
| due_date | DATE | Fecha límite |
| priority | VARCHAR(20) | Prioridad: Alta, Media, Baja |
| icon | VARCHAR(100) | Icono de Iconify |
| completed | BOOLEAN | Si se completó el objetivo |
| completed_at | TIMESTAMP | Fecha de completación |
| created_at | TIMESTAMP | Fecha de creación |
| updated_at | TIMESTAMP | Última actualización |

### 💰 savings_transactions
Asignación de fondos a objetivos de ahorro.

| Campo | Tipo | Descripción |
|-------|------|-------------|
| id | UUID | Identificador único (PK) |
| user_id | UUID | Referencia al usuario (FK) |
| goal_id | UUID | Objetivo de ahorro (FK) |
| account_id | UUID | Cuenta de origen (FK) |
| amount | DECIMAL(12,2) | Monto asignado |
| date | TIMESTAMP | Fecha de la asignación |
| note | TEXT | Nota adicional |
| created_at | TIMESTAMP | Fecha de creación |

**Trigger activo:**
- Actualiza el campo `accumulated` del objetivo
- Marca el objetivo como completado si se alcanza la meta

### ⚙️ settings
Configuraciones de usuario.

| Campo | Tipo | Descripción |
|-------|------|-------------|
| id | UUID | Identificador único (PK) |
| user_id | UUID | Referencia al usuario (FK, único) |
| currency | VARCHAR(10) | Moneda (default: EUR) |
| language | VARCHAR(10) | Idioma (default: es) |
| budget_cycle | VARCHAR(20) | Ciclo: monthly, weekly, biweekly |
| theme | VARCHAR(20) | Tema: auto, light, dark |
| auto_categorize | BOOLEAN | Auto-categorización |
| notification_email | BOOLEAN | Notificaciones por email |
| notification_push | BOOLEAN | Notificaciones push |
| created_at | TIMESTAMP | Fecha de creación |
| updated_at | TIMESTAMP | Última actualización |

## 🔒 Seguridad (Row Level Security)

Todas las tablas tienen **RLS habilitado** con las siguientes políticas:

- Los usuarios solo pueden ver/editar/eliminar sus propios datos
- Las categorías del sistema son visibles para todos pero no editables
- Se usa `auth.uid()` de Supabase para identificar al usuario autenticado

## ⚡ Triggers Automáticos

### 1. `update_updated_at_column()`
Actualiza automáticamente el campo `updated_at` en todas las tablas al modificar un registro.

### 2. `update_account_balance()`
- **Dispara en:** INSERT, UPDATE, DELETE en `transactions`
- **Acción:** Actualiza el `current_balance` de la cuenta según el tipo de transacción

### 3. `update_budget_spent()`
- **Dispara en:** INSERT, UPDATE, DELETE en `transactions`
- **Acción:** Actualiza el campo `spent` del presupuesto correspondiente

### 4. `update_goal_accumulated()`
- **Dispara en:** INSERT, DELETE en `savings_transactions`
- **Acción:** 
  - Actualiza el campo `accumulated` del objetivo
  - Marca como completado si se alcanza la meta

## 📥 Instalación

### Opción 1: Desde Supabase Dashboard

1. Ve a tu proyecto en Supabase
2. Navega a **SQL Editor**
3. Crea una nueva query
4. Copia y pega el contenido de `schema.sql`
5. Ejecuta la query

### Opción 2: Desde CLI de Supabase

```bash
# Asegúrate de tener Supabase CLI instalado
npm install -g supabase

# Inicia sesión
supabase login

# Vincula tu proyecto
supabase link --project-ref tu-project-ref

# Aplica las migraciones
supabase db push
```

## 🔄 Migraciones Futuras

Para crear nuevas migraciones:

```bash
# Crear nueva migración
supabase migration new nombre_de_la_migracion

# Editar el archivo generado en supabase/migrations/
# Aplicar la migración
supabase db push
```

## 📊 Diagrama de Relaciones

```
users
  ├── accounts (1:N)
  │   └── transactions (1:N)
  │       └── categories (N:1)
  ├── categories (1:N - personalizadas)
  ├── transactions (1:N)
  ├── budgets (1:N)
  │   └── categories (N:1)
  ├── savings_goals (1:N)
  │   └── savings_transactions (1:N)
  │       └── accounts (N:1)
  └── settings (1:1)
```

## 🎯 Casos de Uso

### 1. Crear una transacción
```sql
INSERT INTO transactions (user_id, account_id, category_id, description, amount, type, date)
VALUES (
  'user-uuid',
  'account-uuid',
  'category-uuid',
  'Compra en supermercado',
  45.50,
  'expense',
  NOW()
);
-- Automáticamente actualizará el balance de la cuenta y el presupuesto
```

### 2. Asignar fondos a un objetivo de ahorro
```sql
INSERT INTO savings_transactions (user_id, goal_id, account_id, amount)
VALUES (
  'user-uuid',
  'goal-uuid',
  'account-uuid',
  100.00
);
-- Automáticamente actualizará el campo accumulated del objetivo
```

### 3. Consultar presupuesto del mes actual
```sql
SELECT 
  c.name AS category,
  b.monthly_limit,
  b.spent,
  b.status,
  ROUND((b.spent / b.monthly_limit * 100), 2) AS percentage
FROM budgets b
JOIN categories c ON b.category_id = c.id
WHERE b.user_id = 'user-uuid'
  AND b.month = TO_CHAR(NOW(), 'YYYY-MM')
ORDER BY percentage DESC;
```

## 🛠️ Mantenimiento

### Backup
Supabase realiza backups automáticos, pero puedes crear backups manuales:

```bash
# Exportar toda la base de datos
supabase db dump -f backup.sql

# Restaurar desde backup
supabase db reset --db-url "tu-connection-string" < backup.sql
```

### Limpieza de datos antiguos
```sql
-- Eliminar transacciones de más de 5 años (ejemplo)
DELETE FROM transactions 
WHERE date < NOW() - INTERVAL '5 years';

-- Archivar objetivos completados antiguos
UPDATE savings_goals 
SET archived = TRUE 
WHERE completed = TRUE 
  AND completed_at < NOW() - INTERVAL '1 year';
```

## 📝 Notas Importantes

1. **UUIDs:** Se usa `uuid-ossp` para generar UUIDs automáticamente
2. **Timestamps:** Todos los timestamps incluyen zona horaria
3. **Decimales:** Montos usan DECIMAL(12,2) para precisión financiera
4. **Índices:** Creados en campos frecuentemente consultados para optimización
5. **Constraints:** Validaciones a nivel de base de datos para integridad de datos

## 🚀 Próximos Pasos

- [ ] Implementar vistas materializadas para dashboards
- [ ] Agregar funciones para reportes y análisis
- [ ] Implementar soft deletes para transacciones
- [ ] Agregar tabla de auditoría para cambios importantes
- [ ] Crear stored procedures para operaciones complejas
