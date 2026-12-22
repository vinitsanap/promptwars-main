const formatDebt = (row) => ({
  id: row.id,
  userId: row.user_id,
  lender: row.lender,
  principal: Number(row.principal),
  interestRate: Number(row.interest_rate),
  tenureMonths: Number(row.tenure_months),
  monthlyEMI: Number(row.monthly_emi),
  remainingBalance: Number(row.remaining_balance),
});

exports.getDebts = async (req, res) => {
  try {
    const { data, error } = await req.supabase
      .from('debts')
      .select('*')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) return res.status(500).json({ error: error.message });
    return res.json(data.map(formatDebt));
  } catch (err) {
    console.error('getDebts error:', err);
    return res.status(500).json({ error: 'Server error fetching debts.' });
  }
};

exports.createDebt = async (req, res) => {
  try {
    const { lender, principal, interestRate, tenureMonths, monthlyEMI, remainingBalance } = req.body;
    if (!lender || isNaN(Number(principal)) || Number(principal) <= 0) {
      return res.status(400).json({ error: 'Invalid debt fields.' });
    }

    const { data, error } = await req.supabase
      .from('debts')
      .insert({
        user_id: req.user.id,
        lender: String(lender).trim(),
        principal: Number(principal),
        interest_rate: Number(interestRate) || 0,
        tenure_months: Number(tenureMonths) || 1,
        monthly_emi: Number(monthlyEMI) || 0,
        remaining_balance: Number(remainingBalance) || 0,
      })
      .select()
      .single();

    if (error) return res.status(500).json({ error: error.message });
    return res.status(201).json(formatDebt(data));
  } catch (err) {
    console.error('createDebt error:', err);
    return res.status(500).json({ error: 'Server error creating debt.' });
  }
};

exports.deleteDebt = async (req, res) => {
  try {
    const { error } = await req.supabase
      .from('debts')
      .delete()
      .eq('id', req.params.id)
      .eq('user_id', req.user.id);

    if (error) return res.status(500).json({ error: error.message });
    return res.status(204).send();
  } catch (err) {
    console.error('deleteDebt error:', err);
    return res.status(500).json({ error: 'Server error deleting debt.' });
  }
};
