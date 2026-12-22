const formatGoal = (row) => ({
  id: row.id,
  userId: row.user_id,
  title: row.title,
  targetAmount: Number(row.target_amount),
  currentAmount: Number(row.current_amount),
  deadline: row.deadline,
});

exports.getGoals = async (req, res) => {
  try {
    const { data, error } = await req.supabase
      .from('goals')
      .select('*')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) return res.status(500).json({ error: error.message });
    return res.json(data.map(formatGoal));
  } catch (err) {
    console.error('getGoals error:', err);
    return res.status(500).json({ error: 'Server error fetching goals.' });
  }
};

exports.createGoal = async (req, res) => {
  try {
    const { title, targetAmount, currentAmount = 0, deadline } = req.body;
    if (!title || !deadline || isNaN(Number(targetAmount)) || Number(targetAmount) <= 0) {
      return res.status(400).json({ error: 'Invalid goal fields.' });
    }

    const { data, error } = await req.supabase
      .from('goals')
      .insert({
        user_id: req.user.id,
        title: String(title).trim(),
        target_amount: Number(targetAmount),
        current_amount: Number(currentAmount) || 0,
        deadline,
      })
      .select()
      .single();

    if (error) return res.status(500).json({ error: error.message });
    return res.status(201).json(formatGoal(data));
  } catch (err) {
    console.error('createGoal error:', err);
    return res.status(500).json({ error: 'Server error creating goal.' });
  }
};

exports.updateGoal = async (req, res) => {
  try {
    const updates = {};
    if (req.body.title !== undefined) updates.title = String(req.body.title).trim();
    if (req.body.targetAmount !== undefined) updates.target_amount = Number(req.body.targetAmount);
    if (req.body.currentAmount !== undefined) updates.current_amount = Number(req.body.currentAmount);
    if (req.body.deadline !== undefined) updates.deadline = req.body.deadline;

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: 'No fields to update.' });
    }

    const { data, error } = await req.supabase
      .from('goals')
      .update(updates)
      .eq('id', req.params.id)
      .eq('user_id', req.user.id)
      .select()
      .maybeSingle();

    if (error) return res.status(500).json({ error: error.message });
    if (!data) return res.status(404).json({ error: 'Goal not found.' });
    return res.json(formatGoal(data));
  } catch (err) {
    console.error('updateGoal error:', err);
    return res.status(500).json({ error: 'Server error updating goal.' });
  }
};

exports.deleteGoal = async (req, res) => {
  try {
    const { error } = await req.supabase
      .from('goals')
      .delete()
      .eq('id', req.params.id)
      .eq('user_id', req.user.id);

    if (error) return res.status(500).json({ error: error.message });
    return res.status(204).send();
  } catch (err) {
    console.error('deleteGoal error:', err);
    return res.status(500).json({ error: 'Server error deleting goal.' });
  }
};
