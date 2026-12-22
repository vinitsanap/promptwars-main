const { supabase, supabaseAdmin, createUserClient } = require('../config/supabase');

const formatUser = (authUser, profile = {}) => ({
  id: authUser.id,
  email: authUser.email,
  name: profile.name ?? authUser.user_metadata?.name ?? '',
  monthlyIncome: Number(profile.monthly_income ?? authUser.user_metadata?.monthly_income ?? 0),
});

const fetchProfile = async (client, userId) => {
  const { data } = await client
    .from('profiles')
    .select('id, name, email, monthly_income')
    .eq('id', userId)
    .maybeSingle();
  return data || {};
};

exports.register = async (req, res) => {
  try {
    const { name = '', email, password, monthlyIncome = 0 } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }
    const income = Number(monthlyIncome) || 0;

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name,
          monthly_income: income,
        },
      },
    });

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    if (!data.user) {
      return res.status(400).json({ error: 'Could not create account.' });
    }

    // Ensure profile exists if service role key is configured (also covered by DB trigger)
    if (supabaseAdmin) {
      await supabaseAdmin.from('profiles').upsert({
        id: data.user.id,
        name,
        email,
        monthly_income: income,
      });
    }

    if (!data.session) {
      return res.status(201).json({
        user: formatUser(data.user, { name, monthly_income: income }),
        token: null,
        needsEmailConfirmation: true,
        message: 'Account created! Please check your email to confirm your account before signing in.',
      });
    }

    const userClient = createUserClient(data.session.access_token);
    const profile = await fetchProfile(userClient, data.user.id);

    return res.status(201).json({
      user: formatUser(data.user, {
        name: profile.name || name,
        monthly_income: profile.monthly_income ?? income,
      }),
      token: data.session.access_token,
      refreshToken: data.session.refresh_token,
    });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({ error: 'Server error during registration.' });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data?.session) {
      return res.status(401).json({ error: error?.message || 'Invalid email or password.' });
    }

    const userClient = createUserClient(data.session.access_token);
    const profile = await fetchProfile(userClient, data.user.id);

    return res.json({
      user: formatUser(data.user, profile),
      token: data.session.access_token,
      refreshToken: data.session.refresh_token,
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Server error during login.' });
  }
};

exports.refresh = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(400).json({ error: 'Refresh token is required.' });
    }

    const { data, error } = await supabase.auth.refreshSession({ refresh_token: refreshToken });
    if (error || !data?.session) {
      return res.status(401).json({ error: error?.message || 'Session expired. Please sign in again.' });
    }

    const userClient = createUserClient(data.session.access_token);
    const profile = await fetchProfile(userClient, data.user.id);

    return res.json({
      user: formatUser(data.user, profile),
      token: data.session.access_token,
      refreshToken: data.session.refresh_token,
    });
  } catch (err) {
    console.error('Refresh error:', err);
    return res.status(500).json({ error: 'Server error refreshing session.' });
  }
};

exports.me = async (req, res) => {
  try {
    const profile = await fetchProfile(req.supabase, req.user.id);
    return res.json({ user: formatUser(req.user, profile) });
  } catch (err) {
    console.error('Get profile error:', err);
    return res.status(500).json({ error: 'Server error fetching profile.' });
  }
};

exports.logout = async (req, res) => {
  try {
    if (req.supabase) {
      await req.supabase.auth.signOut({ scope: 'local' });
    }
    return res.json({ ok: true });
  } catch (err) {
    console.error('Logout error:', err);
    return res.json({ ok: true });
  }
};
