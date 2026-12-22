const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const isSupabaseConfigured = () => Boolean(supabaseUrl && supabaseAnonKey);

const baseOptions = {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
};

const supabase = isSupabaseConfigured()
  ? createClient(supabaseUrl, supabaseAnonKey, baseOptions)
  : null;

const supabaseAdmin =
  supabaseUrl && supabaseServiceRoleKey
    ? createClient(supabaseUrl, supabaseServiceRoleKey, baseOptions)
    : null;

const createUserClient = (accessToken) => {
  if (!isSupabaseConfigured()) return null;
  return createClient(supabaseUrl, supabaseAnonKey, {
    ...baseOptions,
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  });
};

module.exports = {
  supabase,
  supabaseAdmin,
  createUserClient,
  isSupabaseConfigured,
};
