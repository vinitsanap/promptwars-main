import { useState, useEffect } from 'react';
import api from '../config/api';
import { useAuth } from '../context/AuthContext';

const SavingsTracker = () => {
  const { user } = useAuth();
  const [goals, setGoals] = useState([]);
  const [form, setForm] = useState({ title: '', targetAmount: '', currentAmount: '', deadline: '' });

  useEffect(() => {
    if (user) fetchGoals();
  }, [user]);

  const fetchGoals = async () => {
    try {
      const { data } = await api.get('/goals');
      setGoals(data);
    } catch (err) {
      console.error('Failed to fetch goals:', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await api.post('/goals', {
      ...form,
      targetAmount: Number(form.targetAmount),
      currentAmount: Number(form.currentAmount) || 0,
    });
    fetchGoals();
    setForm({ title: '', targetAmount: '', currentAmount: '', deadline: '' });
  };

  const addFunds = async (id, currentVal) => {
    const amount = prompt('Enter amount to add:');
    if (!amount || isNaN(amount)) return;
    await api.patch(`/goals/${id}`, { currentAmount: currentVal + Number(amount) });
    fetchGoals();
  };

  const handleDelete = async (id) => {
    await api.delete(`/goals/${id}`);
    fetchGoals();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Savings Goals</h1>

      <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
        <h2 className="text-lg font-semibold mb-4">Create New Goal</h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <input type="text" placeholder="Goal Title" required value={form.title} onChange={(e) => setForm({...form, title: e.target.value})} className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-transparent" />
          <input type="number" placeholder="Target Amount" required value={form.targetAmount} onChange={(e) => setForm({...form, targetAmount: e.target.value})} className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-transparent" />
          <input type="number" placeholder="Current Saved" required value={form.currentAmount} onChange={(e) => setForm({...form, currentAmount: e.target.value})} className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-transparent" />
          <input type="date" required value={form.deadline} onChange={(e) => setForm({...form, deadline: e.target.value})} className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-transparent" />
          <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg py-2 font-medium transition">Create</button>
        </form>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {goals.map(goal => {
          const progress = Math.min((goal.currentAmount / goal.targetAmount) * 100, 100).toFixed(1);
          return (
            <div key={goal.id} className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 relative overflow-hidden group">
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-xl font-bold">{goal.title}</h3>
                <button className="text-red-500 text-xs opacity-0 group-hover:opacity-100 transition" onClick={() => handleDelete(goal.id)}>Delete</button>
              </div>
              <p className="text-sm text-slate-500 mb-4">Deadline: {new Date(goal.deadline).toLocaleDateString()}</p>
              <div className="mb-2 flex justify-between text-sm font-medium">
                <span>${goal.currentAmount} saved</span>
                <span>Goal: ${goal.targetAmount}</span>
              </div>
              <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-3 mb-4">
                <div className="bg-indigo-500 h-3 rounded-full transition-all duration-500" style={{ width: `${progress}%` }}></div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-indigo-600">{progress}% Completed</span>
                <button onClick={() => addFunds(goal.id, goal.currentAmount)} className="px-3 py-1 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 rounded text-sm font-medium transition">Add Funds</button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default SavingsTracker;
