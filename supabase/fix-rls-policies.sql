-- Fix RLS policies to allow trigger to insert users and settings
-- Option 1: Disable RLS completely (simplest for development)
ALTER TABLE public.users DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.settings DISABLE ROW LEVEL SECURITY;

-- Option 2 (alternative): Keep RLS enabled but allow inserts for authenticated users
-- Uncomment these if you prefer to keep RLS enabled:
/*
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;

-- Drop existing policies that might conflict
DROP POLICY IF EXISTS "Service role can insert users" ON public.users;
DROP POLICY IF EXISTS "Service role can insert settings" ON public.settings;

-- Create new policies
CREATE POLICY "Allow inserts during signup" ON public.users
  FOR INSERT 
  WITH CHECK (true);

CREATE POLICY "Allow inserts during signup" ON public.settings
  FOR INSERT 
  WITH CHECK (true);

CREATE POLICY "Users can view their own data" ON public.users
  FOR SELECT 
  USING (auth.uid() = id);

CREATE POLICY "Users can update their own data" ON public.users
  FOR UPDATE 
  USING (auth.uid() = id);

CREATE POLICY "Users can view their own settings" ON public.settings
  FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own settings" ON public.settings
  FOR UPDATE 
  USING (auth.uid() = user_id);
*/
