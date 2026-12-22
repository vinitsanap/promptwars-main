import { useState, useEffect } from 'react';
import api from '../config/api';
import { useAuth } from '../context/AuthContext';

const DebtManagement = () => {
  const { user } = useAuth();
  const [debts, setDebts] = useState([]);
  const [form, setForm] = useState({ lender: '', principal: '', interestRate: '', tenureMonths: '', monthlyEMI: '', remainingBalance: '' });

  useEffect(() => {
    if (user) fetchDebts();
  }, [user]);

  const fetchDebts = async () => {
    try {
      const { data } = await api.get('/debts');
      setDebts(data);
    } catch (err) {
      console.error('Failed to fetch debts:', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await api.post('/debts', {
      ...form,
      principal: Number(form.principal),
      interestRate: Number(form.interestRate),
      tenureMonths: Number(form.tenureMonths),
      monthlyEMI: Number(form.monthlyEMI),
      remainingBalance: Number(form.remainingBalance),
    });
    fetchDebts();
    setForm({ lender: '', principal: '', interestRate: '', tenureMonths: '', monthlyEMI: '', remainingBalance: '' });
  };

  const handleDelete = async (id) => {
    await api.delete(`/debts/${id}`);
    fetchDebts();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Debt Management</h1>

      <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
        <h2 className="text-lg font-semibold mb-4">Add Liability / Loan</h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input type="text" placeholder="Lender Name" required value={form.lender} onChange={(e) => setForm({...form, lender: e.target.value})} className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-transparent" />
          <input type="number" placeholder="Principal Amount ($)" required value={form.principal} onChange={(e) => setForm({...form, principal: e.target.value})} className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-transparent" />
          <input type="number" step="0.1" placeholder="Interest Rate (%)" required value={form.interestRate} onChange={(e) => setForm({...form, interestRate: e.target.value})} className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-transparent" />
          <input type="number" placeholder="Tenure (Months)" required value={form.tenureMonths} onChange={(e) => setForm({...form, tenureMonths: e.target.value})} className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-transparent" />
          <input type="number" placeholder="Monthly EMI ($)" required value={form.monthlyEMI} onChange={(e) => setForm({...form, monthlyEMI: e.target.value})} className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-transparent" />
          <input type="number" placeholder="Remaining Balance ($)" required value={form.remainingBalance} onChange={(e) => setForm({...form, remainingBalance: e.target.value})} className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-transparent" />
          <button type="submit" className="md:col-span-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg py-2 font-medium transition">Add Liability</button>
        </form>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {debts.map(debt => (
          <div key={debt.id} className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 relative">
            <button onClick={() => handleDelete(debt.id)} className="absolute top-4 right-4 text-slate-400 hover:text-red-500">Delete</button>
            <h3 className="text-xl font-bold mb-1">{debt.lender}</h3>
            <div className="grid grid-cols-2 gap-4 mt-4">
              <div><p className="text-sm text-slate-500">Principal</p><p className="font-semibold">${debt.principal}</p></div>
              <div><p className="text-sm text-slate-500">Interest</p><p className="font-semibold">{debt.interestRate}%</p></div>
              <div><p className="text-sm text-slate-500">Monthly EMI</p><p className="font-semibold text-rose-500">${debt.monthlyEMI}</p></div>
              <div><p className="text-sm text-slate-500">Remaining Balance</p><p className="font-semibold">${debt.remainingBalance}</p></div>
            </div>
            <div className="mt-4">
              <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2">
                <div className="bg-emerald-500 h-2 rounded-full" style={{ width: `${Math.max(0, 100 - (debt.remainingBalance / debt.principal) * 100)}%` }}></div>
              </div>
              <p className="text-xs text-slate-500 mt-1 text-right">Repayment Progress</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DebtManagement;
