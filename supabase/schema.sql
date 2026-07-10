-- =============================================
-- NIDO - Finance Management Database Schema
-- Version: 1.0
-- Created: November 24, 2025
-- =============================================

-- =============================================
-- EXTENSION: UUID
-- =============================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================
-- TABLE: users
-- Gestión de usuarios de la aplicación
-- =============================================
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  avatar VARCHAR(500),
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index para búsquedas por email
CREATE INDEX idx_users_email ON users(email);

-- =============================================
-- TABLE: accounts
-- Cuentas bancarias y efectivo
-- =============================================
CREATE TABLE accounts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  type VARCHAR(50) NOT NULL CHECK (type IN ('Sueldo', 'Efectivo', 'Ahorro')),
  current_balance DECIMAL(12, 2) NOT NULL DEFAULT 0,
  status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indices
CREATE INDEX idx_accounts_user_id ON accounts(user_id);
CREATE INDEX idx_accounts_status ON accounts(status);

-- =============================================
-- TABLE: categories
-- Categorías de ingresos y gastos
-- =============================================
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  type VARCHAR(20) NOT NULL CHECK (type IN ('income', 'expense', 'both')),
  icon VARCHAR(100) NOT NULL DEFAULT 'lucide:tag',
  is_system BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indices
CREATE INDEX idx_categories_user_id ON categories(user_id);
CREATE INDEX idx_categories_type ON categories(type);

-- =============================================
-- TABLE: transactions
-- Transacciones de ingresos y gastos
-- =============================================
CREATE TABLE transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  category_id UUID NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  description VARCHAR(500) NOT NULL,
  amount DECIMAL(12, 2) NOT NULL,
  type VARCHAR(20) NOT NULL CHECK (type IN ('income', 'expense')),
  person VARCHAR(50) CHECK (person IN ('Ivett', 'Alex')),
  payment_method VARCHAR(100),
  status VARCHAR(20) DEFAULT 'Completado' CHECK (status IN ('Completado', 'Pendiente')),
  date TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  note TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indices
CREATE INDEX idx_transactions_user_id ON transactions(user_id);
CREATE INDEX idx_transactions_account_id ON transactions(account_id);
CREATE INDEX idx_transactions_category_id ON transactions(category_id);
CREATE INDEX idx_transactions_date ON transactions(date);
CREATE INDEX idx_transactions_type ON transactions(type);

-- =============================================
-- TABLE: budgets
-- Presupuestos mensuales por categoría
-- =============================================
CREATE TABLE budgets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  category_id UUID NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  month VARCHAR(7) NOT NULL, -- Format: YYYY-MM
  monthly_limit DECIMAL(12, 2) NOT NULL,
  spent DECIMAL(12, 2) NOT NULL DEFAULT 0,
  status VARCHAR(20) GENERATED ALWAYS AS (
    CASE
      WHEN spent > monthly_limit THEN 'exceeded'
      WHEN spent > (monthly_limit * 0.8) THEN 'warning'
      ELSE 'ok'
    END
  ) STORED,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, category_id, month)
);

-- Indices
CREATE INDEX idx_budgets_user_id ON budgets(user_id);
CREATE INDEX idx_budgets_category_id ON budgets(category_id);
CREATE INDEX idx_budgets_month ON budgets(month);

-- =============================================
-- TABLE: savings_goals
-- Objetivos de ahorro
-- =============================================
CREATE TABLE savings_goals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  target DECIMAL(12, 2) NOT NULL,
  accumulated DECIMAL(12, 2) NOT NULL DEFAULT 0,
  due_date DATE,
  priority VARCHAR(20) NOT NULL DEFAULT 'Media' CHECK (priority IN ('Alta', 'Media', 'Baja')),
  icon VARCHAR(100) NOT NULL DEFAULT 'lucide:target',
  completed BOOLEAN DEFAULT FALSE,
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indices
CREATE INDEX idx_savings_goals_user_id ON savings_goals(user_id);
CREATE INDEX idx_savings_goals_completed ON savings_goals(completed);
CREATE INDEX idx_savings_goals_due_date ON savings_goals(due_date);

-- =============================================
-- TABLE: savings_transactions
-- Transacciones de ahorro (asignación de fondos a objetivos)
-- =============================================
CREATE TABLE savings_transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  goal_id UUID NOT NULL REFERENCES savings_goals(id) ON DELETE CASCADE,
  account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  amount DECIMAL(12, 2) NOT NULL,
  date TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  note TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indices
CREATE INDEX idx_savings_transactions_user_id ON savings_transactions(user_id);
CREATE INDEX idx_savings_transactions_goal_id ON savings_transactions(goal_id);
CREATE INDEX idx_savings_transactions_account_id ON savings_transactions(account_id);

-- =============================================
-- TABLE: settings
-- Configuraciones de usuario
-- =============================================
CREATE TABLE settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  currency VARCHAR(10) NOT NULL DEFAULT 'EUR',
  language VARCHAR(10) NOT NULL DEFAULT 'es',
  budget_cycle VARCHAR(20) NOT NULL DEFAULT 'monthly' CHECK (budget_cycle IN ('monthly', 'weekly', 'biweekly')),
  theme VARCHAR(20) NOT NULL DEFAULT 'auto' CHECK (theme IN ('auto', 'light', 'dark')),
  auto_categorize BOOLEAN DEFAULT FALSE,
  notification_email BOOLEAN DEFAULT TRUE,
  notification_push BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index
CREATE INDEX idx_settings_user_id ON settings(user_id);

-- =============================================
-- TRIGGERS: updated_at automático
-- =============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Aplicar trigger a todas las tablas con updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_accounts_updated_at BEFORE UPDATE ON accounts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_transactions_updated_at BEFORE UPDATE ON transactions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_budgets_updated_at BEFORE UPDATE ON budgets
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_savings_goals_updated_at BEFORE UPDATE ON savings_goals
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_settings_updated_at BEFORE UPDATE ON settings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =============================================
-- TRIGGER: Actualizar balance de cuenta
-- =============================================
CREATE OR REPLACE FUNCTION update_account_balance()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.type = 'income' THEN
      UPDATE accounts SET current_balance = current_balance + NEW.amount WHERE id = NEW.account_id;
    ELSE
      UPDATE accounts SET current_balance = current_balance - NEW.amount WHERE id = NEW.account_id;
    END IF;
  ELSIF TG_OP = 'UPDATE' THEN
    -- Revertir la transacción anterior
    IF OLD.type = 'income' THEN
      UPDATE accounts SET current_balance = current_balance - OLD.amount WHERE id = OLD.account_id;
    ELSE
      UPDATE accounts SET current_balance = current_balance + OLD.amount WHERE id = OLD.account_id;
    END IF;
    -- Aplicar la nueva transacción
    IF NEW.type = 'income' THEN
      UPDATE accounts SET current_balance = current_balance + NEW.amount WHERE id = NEW.account_id;
    ELSE
      UPDATE accounts SET current_balance = current_balance - NEW.amount WHERE id = NEW.account_id;
    END IF;
  ELSIF TG_OP = 'DELETE' THEN
    IF OLD.type = 'income' THEN
      UPDATE accounts SET current_balance = current_balance - OLD.amount WHERE id = OLD.account_id;
    ELSE
      UPDATE accounts SET current_balance = current_balance + OLD.amount WHERE id = OLD.account_id;
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_account_balance
  AFTER INSERT OR UPDATE OR DELETE ON transactions
  FOR EACH ROW EXECUTE FUNCTION update_account_balance();

-- =============================================
-- TRIGGER: Actualizar gastos de presupuesto
-- =============================================
CREATE OR REPLACE FUNCTION update_budget_spent()
RETURNS TRIGGER AS $$
DECLARE
  budget_month VARCHAR(7);
BEGIN
  budget_month := TO_CHAR(NEW.date, 'YYYY-MM');
  
  IF TG_OP = 'INSERT' AND NEW.type = 'expense' THEN
    UPDATE budgets 
    SET spent = spent + NEW.amount 
    WHERE user_id = NEW.user_id 
      AND category_id = NEW.category_id 
      AND month = budget_month;
  ELSIF TG_OP = 'UPDATE' THEN
    -- Revertir el gasto anterior
    UPDATE budgets 
    SET spent = spent - OLD.amount 
    WHERE user_id = OLD.user_id 
      AND category_id = OLD.category_id 
      AND month = TO_CHAR(OLD.date, 'YYYY-MM');
    
    -- Aplicar el nuevo gasto
    IF NEW.type = 'expense' THEN
      UPDATE budgets 
      SET spent = spent + NEW.amount 
      WHERE user_id = NEW.user_id 
        AND category_id = NEW.category_id 
        AND month = budget_month;
    END IF;
  ELSIF TG_OP = 'DELETE' AND OLD.type = 'expense' THEN
    UPDATE budgets 
    SET spent = spent - OLD.amount 
    WHERE user_id = OLD.user_id 
      AND category_id = OLD.category_id 
      AND month = TO_CHAR(OLD.date, 'YYYY-MM');
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_budget_spent
  AFTER INSERT OR UPDATE OR DELETE ON transactions
  FOR EACH ROW EXECUTE FUNCTION update_budget_spent();

-- =============================================
-- TRIGGER: Actualizar ahorro acumulado en objetivo
-- =============================================
CREATE OR REPLACE FUNCTION update_goal_accumulated()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE savings_goals 
    SET accumulated = accumulated + NEW.amount 
    WHERE id = NEW.goal_id;
    
    -- Marcar como completado si alcanzó el objetivo
    UPDATE savings_goals 
    SET completed = TRUE, completed_at = NOW()
    WHERE id = NEW.goal_id 
      AND accumulated >= target 
      AND completed = FALSE;
      
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE savings_goals 
    SET accumulated = accumulated - OLD.amount,
        completed = FALSE,
        completed_at = NULL
    WHERE id = OLD.goal_id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_goal_accumulated
  AFTER INSERT OR DELETE ON savings_transactions
  FOR EACH ROW EXECUTE FUNCTION update_goal_accumulated();

-- =============================================
-- ROW LEVEL SECURITY (RLS)
-- =============================================

-- Habilitar RLS en todas las tablas
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE budgets ENABLE ROW LEVEL SECURITY;
ALTER TABLE savings_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE savings_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;

-- Políticas para users
CREATE POLICY "Users can view their own data" ON users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own data" ON users
  FOR UPDATE USING (auth.uid() = id);

-- Políticas para accounts
CREATE POLICY "Users can view their own accounts" ON accounts
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own accounts" ON accounts
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own accounts" ON accounts
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own accounts" ON accounts
  FOR DELETE USING (auth.uid() = user_id);

-- Políticas para categories
CREATE POLICY "Users can view their own categories and system categories" ON categories
  FOR SELECT USING (auth.uid() = user_id OR is_system = TRUE);

CREATE POLICY "Users can insert their own categories" ON categories
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own categories" ON categories
  FOR UPDATE USING (auth.uid() = user_id AND is_system = FALSE);

CREATE POLICY "Users can delete their own categories" ON categories
  FOR DELETE USING (auth.uid() = user_id AND is_system = FALSE);

-- Políticas para transactions
CREATE POLICY "Users can view their own transactions" ON transactions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own transactions" ON transactions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own transactions" ON transactions
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own transactions" ON transactions
  FOR DELETE USING (auth.uid() = user_id);

-- Políticas para budgets
CREATE POLICY "Users can view their own budgets" ON budgets
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own budgets" ON budgets
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own budgets" ON budgets
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own budgets" ON budgets
  FOR DELETE USING (auth.uid() = user_id);

-- Políticas para savings_goals
CREATE POLICY "Users can view their own savings goals" ON savings_goals
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own savings goals" ON savings_goals
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own savings goals" ON savings_goals
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own savings goals" ON savings_goals
  FOR DELETE USING (auth.uid() = user_id);

-- Políticas para savings_transactions
CREATE POLICY "Users can view their own savings transactions" ON savings_transactions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own savings transactions" ON savings_transactions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own savings transactions" ON savings_transactions
  FOR DELETE USING (auth.uid() = user_id);

-- Políticas para settings
CREATE POLICY "Users can view their own settings" ON settings
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own settings" ON settings
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own settings" ON settings
  FOR UPDATE USING (auth.uid() = user_id);

-- =============================================
-- DATOS INICIALES: Categorías del sistema
-- =============================================
INSERT INTO categories (name, type, icon, is_system) VALUES
  -- Categorías de gastos
  ('Alimentación', 'expense', 'lucide:utensils', TRUE),
  ('Transporte', 'expense', 'lucide:car', TRUE),
  ('Vivienda', 'expense', 'lucide:home', TRUE),
  ('Servicios', 'expense', 'lucide:zap', TRUE),
  ('Salud', 'expense', 'lucide:heart-pulse', TRUE),
  ('Entretenimiento', 'expense', 'lucide:gamepad-2', TRUE),
  ('Educación', 'expense', 'lucide:graduation-cap', TRUE),
  ('Compras', 'expense', 'lucide:shopping-bag', TRUE),
  ('Otros Gastos', 'expense', 'lucide:more-horizontal', TRUE),
  
  -- Categorías de ingresos
  ('Salario', 'income', 'lucide:wallet', TRUE),
  ('Freelance', 'income', 'lucide:briefcase', TRUE),
  ('Inversiones', 'income', 'lucide:trending-up', TRUE),
  ('Otros Ingresos', 'income', 'lucide:plus-circle', TRUE);

-- =============================================
-- COMENTARIOS EN TABLAS Y COLUMNAS
-- =============================================
COMMENT ON TABLE users IS 'Usuarios de la aplicación';
COMMENT ON TABLE accounts IS 'Cuentas bancarias y efectivo de los usuarios';
COMMENT ON TABLE categories IS 'Categorías de transacciones (ingresos y gastos)';
COMMENT ON TABLE transactions IS 'Registro de todas las transacciones financieras';
COMMENT ON TABLE budgets IS 'Presupuestos mensuales por categoría';
COMMENT ON TABLE savings_goals IS 'Objetivos de ahorro de los usuarios';
COMMENT ON TABLE savings_transactions IS 'Transacciones de asignación de fondos a objetivos de ahorro';
COMMENT ON TABLE settings IS 'Configuraciones personales de cada usuario';
