# 🔄 Cambios Schema v2.0

## ✅ Correcciones Críticas Implementadas

### 1. **Triggers corregidos con RETURN apropiado**
```sql
-- ❌ ANTES (bug en DELETE)
RETURN NEW; -- NEW es NULL en DELETE

-- ✅ AHORA
IF TG_OP = 'DELETE' THEN
  RETURN OLD;
ELSE
  RETURN NEW;
END IF;
```

Aplicado a:
- `update_account_balance()`
- `update_budget_spent()`
- `update_goal_accumulated()`

### 2. **Status de transacciones respetado en triggers**
```sql
-- Ahora solo impactan balance/presupuesto las transacciones 'completed'
IF NEW.status = 'completed' THEN
  -- actualizar balance
END IF;
```

### 3. **Trigger de presupuesto corregido**
```sql
-- ❌ ANTES: Siempre restaba OLD.amount
UPDATE budgets SET spent = spent - OLD.amount

-- ✅ AHORA: Solo resta si antes era expense completado
IF OLD.type = 'expense' AND OLD.status = 'completed' THEN
  UPDATE budgets SET spent = spent - OLD.amount
END IF;
```

## 🎯 Mejoras de Modelo

### 1. **Integración con Supabase Auth**
- ✅ Eliminado `password_hash` de `users`
- ✅ `users.id` ahora es FK a `auth.users(id)`
- ✅ Trigger automático `handle_new_user()` que:
  - Crea perfil en `public.users` cuando se registra en `auth.users`
  - Crea `settings` por defecto

### 2. **Tabla `persons` para escalabilidad**
```sql
CREATE TABLE persons (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  name VARCHAR(100),
  is_default BOOLEAN
);
```
- Ya no hardcodeamos 'Ivett', 'Alex'
- Cada usuario puede crear sus propias personas
- `transactions.person_id` apunta a esta tabla

### 3. **ENUMs de PostgreSQL**
```sql
CREATE TYPE account_type AS ENUM ('bank', 'cash', 'credit_card', 'wallet', 'savings');
CREATE TYPE transaction_status AS ENUM ('completed', 'pending');
CREATE TYPE priority_level AS ENUM ('high', 'medium', 'low');
-- etc.
```

Ventajas:
- ✅ Tipado fuerte a nivel de DB
- ✅ Validación automática
- ✅ Fácil de extender con `ALTER TYPE`
- ✅ Mejor rendimiento que VARCHAR con CHECK

### 4. **Tipos de cuenta más flexibles**
```sql
-- ❌ ANTES: CHECK (type IN ('Sueldo', 'Efectivo', 'Ahorro'))
-- ✅ AHORA: account_type ENUM con opciones genéricas
'bank', 'cash', 'credit_card', 'wallet', 'savings'
```

### 5. **Constraints de integridad mejorados**
```sql
amount DECIMAL(12, 2) CHECK (amount > 0)  -- No permite 0 ni negativos
monthly_limit DECIMAL(12, 2) CHECK (monthly_limit >= 0)
spent DECIMAL(12, 2) CHECK (spent >= 0)
```

### 6. **Índices optimizados**
```sql
-- ❌ ANTES: Índice redundante
email VARCHAR(255) UNIQUE;
CREATE INDEX idx_users_email ON users(email); -- REDUNDANTE

-- ✅ AHORA: Solo UNIQUE (ya crea índice)

-- ✅ NUEVO: Índice compuesto para queries frecuentes
CREATE INDEX idx_transactions_user_date ON transactions(user_id, date DESC);
```

## 🔧 Funcionalidad Nueva

### Columna `pinned` en `savings_goals`
```sql
ALTER TABLE savings_goals ADD COLUMN pinned BOOLEAN NOT NULL DEFAULT false;
```
- Permite fijar hasta 5 objetivos en el dashboard como tarjetas de stats
- El frontend limita a `MAX_PINS = 5`; superar el límite muestra un toast de advertencia
- Los objetivos completados también pueden fijarse

### Función de recálculo de balance
```sql
SELECT recalculate_account_balance('account-uuid');
```
Útil para:
- Sincronizar si hay desajustes por bugs
- Migraciones de datos
- Mantenimiento periódico

## 🔒 RLS Completo

### Agregado para `persons`
```sql
CREATE POLICY "Users can CRUD their own persons" ON persons
  FOR ALL USING (auth.uid() = user_id);
```

### Agregado DELETE para `settings`
```sql
CREATE POLICY "Users can delete their own settings" ON settings
  FOR DELETE USING (auth.uid() = user_id);
```

## 📊 Diferencias de Valores

### Status y Prioridades
```sql
-- ❌ ANTES (mezcla español/inglés)
status: 'Completado', 'Pendiente'
priority: 'Alta', 'Media', 'Baja'

-- ✅ AHORA (todo inglés para consistencia)
status: 'completed', 'pending'
priority: 'high', 'medium', 'low'
```

**Nota:** Esto requiere actualizar el frontend para mapear valores:
```typescript
const statusMap = {
  completed: 'Completado',
  pending: 'Pendiente'
};
```

## 🚀 Migración desde v1

Si ya tienes datos en v1:

```sql
-- 1. Mapear valores de status
UPDATE transactions SET status = 
  CASE status 
    WHEN 'Completado' THEN 'completed'
    WHEN 'Pendiente' THEN 'pending'
  END;

-- 2. Mapear prioridades
UPDATE savings_goals SET priority = 
  CASE priority
    WHEN 'Alta' THEN 'high'
    WHEN 'Media' THEN 'medium'
    WHEN 'Baja' THEN 'low'
  END;

-- 3. Crear personas por defecto
INSERT INTO persons (user_id, name, is_default)
SELECT DISTINCT user_id, 'Ivett', TRUE FROM transactions WHERE person = 'Ivett';

INSERT INTO persons (user_id, name, is_default)
SELECT DISTINCT user_id, 'Alex', FALSE FROM transactions WHERE person = 'Alex';

-- 4. Actualizar person_id
UPDATE transactions t
SET person_id = p.id
FROM persons p
WHERE t.user_id = p.user_id AND t.person = p.name;
```

## 📝 TODOs para Frontend

- [ ] Actualizar tipos TypeScript para usar valores en inglés
- [ ] Crear mapeo de traducción para UI
- [ ] Actualizar validaciones de formularios
- [ ] Implementar gestión de `persons` en configuración
- [ ] Adaptar AuthContext para usar Supabase Auth
- [ ] Actualizar queries para usar nuevos ENUMs

## 🎯 Próximos Pasos Sugeridos

1. **Vistas materializadas para analytics**
```sql
CREATE MATERIALIZED VIEW monthly_summary AS
SELECT 
  user_id,
  TO_CHAR(date, 'YYYY-MM') as month,
  SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as total_income,
  SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as total_expense
FROM transactions
WHERE status = 'completed'
GROUP BY user_id, TO_CHAR(date, 'YYYY-MM');
```

2. **Tabla de auditoría**
```sql
CREATE TABLE audit_log (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID,
  table_name VARCHAR(100),
  operation VARCHAR(10),
  old_data JSONB,
  new_data JSONB,
  created_at TIMESTAMP DEFAULT NOW()
);
```

3. **Soft deletes**
```sql
ALTER TABLE transactions ADD COLUMN deleted_at TIMESTAMP;
CREATE INDEX idx_transactions_deleted ON transactions(deleted_at) WHERE deleted_at IS NULL;
```
