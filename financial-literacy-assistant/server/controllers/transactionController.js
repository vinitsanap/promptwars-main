const formatTransaction = (row) => ({
  id: row.id,
  userId: row.user_id,
  type: row.type,
  category: row.category,
  description: row.description,
  amount: Number(row.amount),
  date: row.date,
});

exports.getTransactions = async (req, res) => {
  try {
    const { data, error } = await req.supabase
      .from('transactions')
      .select('*')
      .eq('user_id', req.user.id)
      .order('date', { ascending: false });

    if (error) return res.status(500).json({ error: error.message });
    return res.json(data.map(formatTransaction));
  } catch (err) {
    console.error('getTransactions error:', err);
    return res.status(500).json({ error: 'Server error fetching transactions.' });
  }
};

exports.createTransaction = async (req, res) => {
  try {
    const { type, category, description, amount, date } = req.body;
    if (!['income', 'expense'].includes(type) || !category || !description || isNaN(Number(amount))) {
      return res.status(400).json({ error: 'Invalid transaction fields.' });
    }

    const { data, error } = await req.supabase
      .from('transactions')
      .insert({
        user_id: req.user.id,
        type,
        category: String(category).trim(),
        description: String(description).trim(),
        amount: Number(amount),
        date: date || new Date().toISOString(),
      })
      .select()
      .single();

    if (error) return res.status(500).json({ error: error.message });
    return res.status(201).json(formatTransaction(data));
  } catch (err) {
    console.error('createTransaction error:', err);
    return res.status(500).json({ error: 'Server error creating transaction.' });
  }
};

exports.deleteTransaction = async (req, res) => {
  try {
    const { error } = await req.supabase
      .from('transactions')
      .delete()
      .eq('id', req.params.id)
      .eq('user_id', req.user.id);

    if (error) return res.status(500).json({ error: error.message });
    return res.status(204).send();
  } catch (err) {
    console.error('deleteTransaction error:', err);
    return res.status(500).json({ error: 'Server error deleting transaction.' });
  }
};
