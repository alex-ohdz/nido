-- Disable RLS for all tables (DEVELOPMENT ONLY)
-- This allows the test script to work without email confirmation

ALTER TABLE public.users DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.persons DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.accounts DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.budgets DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.savings_goals DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.savings_transactions DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.settings DISABLE ROW LEVEL SECURITY;

-- Note: In production, you should enable RLS and create proper policies
-- To re-enable RLS later, use:
-- ALTER TABLE public.tablename ENABLE ROW LEVEL SECURITY;
