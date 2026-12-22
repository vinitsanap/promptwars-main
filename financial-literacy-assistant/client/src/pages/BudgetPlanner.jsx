import { useState, useEffect } from 'react';
import api from '../config/api';
import { useAuth } from '../context/AuthContext';

const BudgetPlanner = () => {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [form, setForm] = useState({ type: 'expense', category: '', amount: '', description: '' });

  useEffect(() => {
    if (user) fetchTransactions();
  }, [user]);

  const fetchTransactions = async () => {
    try {
      const { data } = await api.get('/transactions');
      setTransactions(data);
    } catch (err) {
      console.error('Failed to fetch transactions:', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await api.post('/transactions', {
      ...form,
      amount: Number(form.amount),
      date: new Date().toISOString(),
    });
    fetchTransactions();
    setForm({ type: 'expense', category: '', amount: '', description: '' });
  };

  const handleDelete = async (id) => {
    await api.delete(`/transactions/${id}`);
    fetchTransactions();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Budget Planner</h1>

      <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
        <h2 className="text-lg font-semibold mb-4">Add Transaction</h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <select value={form.type} onChange={(e) => setForm({...form, type: e.target.value})} className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-transparent">
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
          <input type="text" placeholder="Category (e.g. Food, Rent)" required value={form.category} onChange={(e) => setForm({...form, category: e.target.value})} className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-transparent" />
          <input type="text" placeholder="Description" required value={form.description} onChange={(e) => setForm({...form, description: e.target.value})} className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-transparent" />
          <input type="number" placeholder="Amount" required value={form.amount} onChange={(e) => setForm({...form, amount: e.target.value})} className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-transparent" />
          <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg py-2 font-medium transition">Add</button>
        </form>
      </div>

      <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
        <h2 className="text-lg font-semibold mb-4">Transaction History</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500">
                <th className="py-3 font-medium">Date</th>
                <th className="py-3 font-medium">Description</th>
                <th className="py-3 font-medium">Category</th>
                <th className="py-3 font-medium">Amount</th>
                <th className="py-3 font-medium">Action</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map(t => (
                <tr key={t.id} className="border-b border-slate-100 dark:border-slate-700/50">
                  <td className="py-3">{new Date(t.date).toLocaleDateString()}</td>
                  <td className="py-3">{t.description}</td>
                  <td className="py-3"><span className="bg-slate-100 dark:bg-slate-700 px-2 py-1 rounded text-xs font-medium">{t.category}</span></td>
                  <td className={`py-3 font-medium ${t.type === 'income' ? 'text-emerald-500' : 'text-rose-500'}`}>
                    {t.type === 'income' ? '+' : '-'}${t.amount}
                  </td>
                  <td className="py-3">
                    <button onClick={() => handleDelete(t.id)} className="text-red-500 hover:text-red-700 text-sm">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default BudgetPlanner;
