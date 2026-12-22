const { supabase, createUserClient, isSupabaseConfigured } = require('../config/supabase');

const requireSupabase = (req, res, next) => {
  if (!isSupabaseConfigured()) {
    return res.status(503).json({
      error: 'Supabase is not configured. Set SUPABASE_URL and SUPABASE_ANON_KEY in server/.env and restart the server.',
    });
  }
  return next();
};

const requireAuth = async (req, res, next) => {
  if (!isSupabaseConfigured()) {
    return res.status(503).json({
      error: 'Supabase is not configured. Set SUPABASE_URL and SUPABASE_ANON_KEY in server/.env and restart the server.',
    });
  }

  const authHeader = req.headers.authorization || '';
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!match) {
    return res.status(401).json({ error: 'Missing authorization token.' });
  }

  const token = match[1].trim();
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data?.user) {
    return res.status(401).json({ error: 'Invalid or expired session. Please sign in again.' });
  }

  req.user = data.user;
  req.accessToken = token;
  req.supabase = createUserClient(token);
  return next();
};

module.exports = { requireSupabase, requireAuth };
