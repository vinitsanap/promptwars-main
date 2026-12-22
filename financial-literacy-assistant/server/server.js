const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });

const { isSupabaseConfigured } = require('./config/supabase');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => res.send('Financial Literacy Assistant API Running'));
app.get('/api/health', (req, res) =>
  res.json({
    status: 'ok',
    supabaseConfigured: isSupabaseConfigured(),
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
  })
);

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/transactions', require('./routes/transactionRoutes'));
app.use('/api/goals', require('./routes/goalRoutes'));
app.use('/api/debts', require('./routes/debtRoutes'));
app.use('/api/chat', require('./routes/chatRoutes'));

if (require.main === module) {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`Server started on port ${PORT}`);
    if (!isSupabaseConfigured()) {
      console.warn('Supabase is not configured yet. Add SUPABASE_URL and SUPABASE_ANON_KEY to server/.env.');
    }
  });
}

module.exports = app;
