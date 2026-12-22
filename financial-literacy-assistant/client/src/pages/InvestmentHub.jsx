import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  TrendingUp, Coins, ShieldCheck, Layers, BarChart2, Landmark,
  ChevronRight, Info, Calculator, ArrowUpRight, ArrowDownRight, Star, AlertTriangle, CheckCircle
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell, PieChart, Pie, Legend
} from 'recharts';
import clsx from 'clsx';

/* ─── DATA ──────────────────────────────────────────────────────────── */

const CATEGORIES = [
  { id: 'stocks',    label: 'Stock Market',      icon: TrendingUp,  color: 'indigo',  bg: 'from-indigo-500 to-blue-600' },
  { id: 'sip',       label: 'Mutual Funds & SIP', icon: BarChart2,   color: 'emerald', bg: 'from-emerald-500 to-teal-600' },
  { id: 'crypto',    label: 'Crypto & Digital',   icon: Coins,       color: 'amber',   bg: 'from-amber-500 to-orange-600' },
  { id: 'insurance', label: 'Insurance',          icon: ShieldCheck, color: 'rose',    bg: 'from-rose-500 to-pink-600' },
  { id: 'commodities', label: 'Gold & Silver',    icon: Layers,      color: 'yellow',  bg: 'from-yellow-500 to-amber-600' },
  { id: 'fixed',     label: 'Fixed Income',       icon: Landmark,    color: 'purple',  bg: 'from-purple-500 to-violet-600' },
];

const RISK_LABEL = { low: 'Low', medium: 'Medium', high: 'High', very_high: 'Very High' };
const RISK_COLOR = { low: 'emerald', medium: 'amber', high: 'orange', very_high: 'rose' };

const STOCKS = [
  { name: 'Large Cap',   desc: 'Top 100 companies by market cap. Stable & mature.', risk: 'medium', returns: '10–14% p.a.', examples: ['Reliance', 'TCS', 'HDFC Bank', 'Infosys'], horizon: '3–5 yrs' },
  { name: 'Mid Cap',     desc: 'Rank 101–250. Higher growth potential, moderate risk.', risk: 'high', returns: '14–20% p.a.', examples: ['Trent', 'Persistent', 'Voltas'], horizon: '5–7 yrs' },
  { name: 'Small Cap',   desc: 'Rank 251+. High growth, high volatility.', risk: 'very_high', returns: '18–30% p.a.', examples: ['Kaynes', 'KPIT', 'Dixon Tech'], horizon: '7+ yrs' },
  { name: 'Index Funds', desc: 'Track Nifty 50 / Sensex. Passive, low-cost strategy.', risk: 'medium', returns: '12–14% p.a.', examples: ['Nifty 50 ETF', 'Sensex Index Fund'], horizon: '5+ yrs' },
  { name: 'ETFs',        desc: 'Exchange-traded funds. Diversified, liquid.', risk: 'medium', returns: '11–15% p.a.', examples: ['Nifty BeES', 'Bharat Bond ETF'], horizon: '3+ yrs' },
  { name: 'IPOs',        desc: 'Invest in companies going public for the first time.', risk: 'very_high', returns: 'Variable', examples: ['Apply via UPI on NSE/BSE'], horizon: 'Short–Long' },
];

const FUNDS = [
  { name: 'Equity Fund',    risk: 'high',    returns: '14–18%', minSIP: 500,  desc: 'Invests primarily in stocks.' },
  { name: 'Debt Fund',      risk: 'low',     returns: '6–9%',   minSIP: 1000, desc: 'Bonds & government securities.' },
  { name: 'Hybrid Fund',    risk: 'medium',  returns: '10–13%', minSIP: 500,  desc: 'Mix of equity and debt.' },
  { name: 'ELSS (Tax Save)', risk: 'high',   returns: '14–18%', minSIP: 500,  desc: '3-yr lock-in. 80C deduction up to ₹1.5L.' },
  { name: 'Liquid Fund',    risk: 'low',     returns: '5–7%',   minSIP: 1000, desc: 'Short-term parking of funds.' },
  { name: 'Index Fund',     risk: 'medium',  returns: '12–14%', minSIP: 100,  desc: 'Mirrors a market index.' },
];

const CRYPTOS = [
  { name: 'Bitcoin (BTC)',  price: '₹68,20,000', change: +2.4,  risk: 'very_high', cap: 'Mega', desc: 'First & largest crypto. Digital gold narrative.' },
  { name: 'Ethereum (ETH)', price: '₹2,94,000',  change: -1.1,  risk: 'very_high', cap: 'Large', desc: 'Smart contracts platform. Powers DeFi & NFTs.' },
  { name: 'Solana (SOL)',   price: '₹13,800',    change: +5.2,  risk: 'very_high', cap: 'Mid',   desc: 'Fast & cheap transactions. Growing ecosystem.' },
  { name: 'USDT',           price: '₹84',        change: 0.01,  risk: 'low',       cap: 'Stable', desc: 'Stablecoin pegged to USD. For parking crypto.' },
];

const INSURANCE = [
  { name: 'Health Insurance',   icon: '🏥', desc: 'Covers hospitalization, surgery, critical illness.', keyPoints: ['Cashless hospitals', 'No-claim bonus', 'Pre & post hospitalization'], premium: { base: 8000, perLakh: 200 }, unit: 'sum insured (₹ lakhs)' },
  { name: 'Term Life Insurance',icon: '🛡️', desc: 'Pure life cover. High cover at low premium.', keyPoints: ['Death benefit only', 'No maturity payout', '1 crore cover from ~₹700/mo'], premium: { base: 700, perLakh: 7 }, unit: 'cover (₹ lakhs)' },
  { name: 'Car Insurance',      icon: '🚗', desc: 'Third-party mandatory. Comprehensive recommended.', keyPoints: ['Own damage cover', 'Third-party liability', 'Zero depreciation add-on'], premium: { base: 5000, perLakh: 100 }, unit: 'IDV (₹ lakhs)' },
  { name: 'ULIP',               icon: '📈', desc: 'Insurance + investment combo. Market-linked.', keyPoints: ['Life cover + returns', '5-yr lock-in', 'Switch between funds'], premium: { base: 12000, perLakh: 120 }, unit: 'sum assured (₹ lakhs)' },
];

const COMMODITIES = [
  { name: 'Gold (24K)',    price: '₹9,820/gram',   change: +0.8,  unit: '1g / 10g / 100g', forms: ['Physical', 'Sovereign Gold Bond (SGB)', 'Gold ETF', 'Digital Gold'] },
  { name: 'Silver',        price: '₹1,02,500/kg',  change: +1.4,  unit: 'per kg',          forms: ['Physical', 'Silver ETF', 'Digital Silver'] },
  { name: 'Sovereign Gold Bond', price: '₹9,960/g', change: +0.8, unit: '1–4kg/yr',        forms: ['RBI issued', '2.5% annual interest', '8-yr tenure, exit after 5'] },
  { name: 'Gold ETF',      price: 'Market price',   change: +0.7,  unit: 'per unit',        forms: ['Listed on NSE/BSE', 'No storage risk', 'High liquidity'] },
];

const FIXED = [
  { name: 'Fixed Deposit (FD)', returns: '7.5–8.5%', risk: 'low',    lock: 'Flexible',  tax: 'Taxable', desc: 'Bank guaranteed returns. Safest option.' },
  { name: 'PPF',                returns: '7.1%',      risk: 'low',    lock: '15 years',  tax: '80C + Tax-free', desc: 'Government backed. Long-term wealth.' },
  { name: 'NPS',                returns: '9–12%',     risk: 'medium', lock: 'Till 60',   tax: '80C + 80CCD', desc: 'National Pension System. Market-linked.' },
  { name: 'RBI Bonds',          returns: '8.05%',     risk: 'low',    lock: '7 years',   tax: 'Taxable', desc: 'Sovereign guarantee. Fixed interest.' },
  { name: 'Corporate Bonds',    returns: '8–12%',     risk: 'medium', lock: '1–10 yrs',  tax: 'Taxable', desc: 'Higher returns than FD. Credit risk exists.' },
  { name: 'REITs',              returns: '8–12%',     risk: 'medium', lock: 'None',      tax: 'Partial', desc: 'Real estate exposure via stock exchange.' },
];

/* ─── HELPERS ────────────────────────────────────────────────────────── */

function RiskBadge({ level }) {
  const c = RISK_COLOR[level];
  return (
    <span className={`text-xs font-bold px-2 py-0.5 rounded-full bg-${c}-100 text-${c}-700 dark:bg-${c}-900/40 dark:text-${c}-300`}>
      {RISK_LABEL[level]} Risk
    </span>
  );
}

function fade() { return { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -10 }, transition: { duration: 0.25 } }; }

/* ─── SIP CALCULATOR ─────────────────────────────────────────────────── */

function SIPCalculator() {
  const [monthly, setMonthly] = useState(5000);
  const [rate, setRate] = useState(12);
  const [years, setYears] = useState(10);

  const { invested, estimated, wealth, chartData } = useMemo(() => {
    const months = years * 12;
    const r = rate / 12 / 100;
    const fv = monthly * ((Math.pow(1 + r, months) - 1) / r) * (1 + r);
    const inv = monthly * months;
    const data = [];
    for (let y = 1; y <= years; y++) {
      const m = y * 12;
      const v = monthly * ((Math.pow(1 + r, m) - 1) / r) * (1 + r);
      data.push({ year: `Y${y}`, invested: monthly * m, value: Math.round(v) });
    }
    return { invested: inv, estimated: Math.round(fv), wealth: Math.round(fv - inv), chartData: data };
  }, [monthly, rate, years]);

  const fmt = (n) => n >= 100000 ? `₹${(n / 100000).toFixed(2)}L` : `₹${n.toLocaleString()}`;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: 'Monthly SIP', val: monthly, set: setMonthly, min: 500, max: 100000, step: 500, fmt: (v) => `₹${v.toLocaleString()}` },
          { label: 'Expected Return (p.a.)', val: rate, set: setRate, min: 4, max: 30, step: 0.5, fmt: (v) => `${v}%` },
          { label: 'Time Period', val: years, set: setYears, min: 1, max: 40, step: 1, fmt: (v) => `${v} yrs` },
        ].map(({ label, val, set, min, max, step, fmt: f }) => (
          <div key={label} className="bg-slate-50 dark:bg-slate-700/50 rounded-2xl p-4 space-y-2">
            <div className="flex justify-between text-sm font-semibold">
              <span className="text-slate-500 dark:text-slate-400">{label}</span>
              <span className="text-indigo-600 dark:text-indigo-400">{f(val)}</span>
            </div>
            <input type="range" min={min} max={max} step={step} value={val}
              onChange={e => set(Number(e.target.value))}
              className="w-full accent-indigo-600" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Invested', val: fmt(invested), color: 'text-slate-700 dark:text-slate-200' },
          { label: 'Est. Returns', val: fmt(wealth), color: 'text-emerald-600' },
          { label: 'Total Value', val: fmt(estimated), color: 'text-indigo-600 font-extrabold text-xl' },
        ].map(({ label, val, color }) => (
          <div key={label} className="bg-white dark:bg-slate-800 rounded-2xl p-4 text-center shadow-sm border border-slate-100 dark:border-slate-700">
            <p className="text-xs text-slate-500 mb-1">{label}</p>
            <p className={`text-lg font-bold ${color}`}>{val}</p>
          </div>
        ))}
      </div>

      <div className="h-56">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="gv" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="gi" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="year" tick={{ fontSize: 11 }} />
            <YAxis tickFormatter={v => v >= 100000 ? `${(v / 100000).toFixed(0)}L` : v} tick={{ fontSize: 11 }} />
            <Tooltip formatter={(v) => fmt(v)} />
            <Area type="monotone" dataKey="invested" stroke="#10b981" fill="url(#gi)" name="Invested" />
            <Area type="monotone" dataKey="value" stroke="#6366f1" fill="url(#gv)" name="Portfolio Value" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

/* ─── INSURANCE CALCULATOR ───────────────────────────────────────────── */

function InsurancePremiumCalc({ item }) {
  const [cover, setCover] = useState(10);
  const [age, setAge] = useState(30);
  const premium = Math.round(item.premium.base + item.premium.perLakh * cover + (age - 25) * 80);
  return (
    <div className="mt-4 bg-slate-50 dark:bg-slate-700/50 rounded-2xl p-4 space-y-3">
      <p className="font-semibold text-sm text-slate-600 dark:text-slate-300 flex items-center gap-2"><Calculator className="w-4 h-4" /> Premium Estimator</p>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <div className="flex justify-between text-xs text-slate-500 mb-1"><span>Cover: {item.unit}</span><span className="font-bold text-indigo-600">{cover}L</span></div>
          <input type="range" min={5} max={100} step={5} value={cover} onChange={e => setCover(Number(e.target.value))} className="w-full accent-rose-500" />
        </div>
        <div>
          <div className="flex justify-between text-xs text-slate-500 mb-1"><span>Age</span><span className="font-bold text-indigo-600">{age} yrs</span></div>
          <input type="range" min={18} max={65} step={1} value={age} onChange={e => setAge(Number(e.target.value))} className="w-full accent-rose-500" />
        </div>
      </div>
      <div className="text-center bg-rose-50 dark:bg-rose-900/20 rounded-xl p-3">
        <p className="text-xs text-slate-500">Estimated Annual Premium</p>
        <p className="text-2xl font-extrabold text-rose-600">₹{premium.toLocaleString()}</p>
        <p className="text-xs text-slate-400 mt-1">≈ ₹{Math.round(premium / 12).toLocaleString()}/month · Indicative only</p>
      </div>
    </div>
  );
}

/* ─── CATEGORY PANELS ─────────────────────────────────────────────────── */

function StocksPanel() {
  const [selected, setSelected] = useState(null);
  return (
    <div className="space-y-4">
      <p className="text-slate-500 dark:text-slate-400 text-sm">Explore different segments of the equity market. Click any to learn more.</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {STOCKS.map(s => (
          <motion.div key={s.name} layout whileHover={{ scale: 1.02 }}
            onClick={() => setSelected(selected?.name === s.name ? null : s)}
            className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-700 cursor-pointer hover:border-indigo-300 dark:hover:border-indigo-600 transition-all">
            <div className="flex justify-between items-start mb-2">
              <p className="font-bold text-slate-800 dark:text-slate-100">{s.name}</p>
              <RiskBadge level={s.risk} />
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">{s.desc}</p>
            <div className="flex gap-3 text-xs">
              <span className="bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 px-2 py-1 rounded-lg font-semibold">{s.returns}</span>
              <span className="bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 px-2 py-1 rounded-lg">{s.horizon}</span>
            </div>
            <AnimatePresence>
              {selected?.name === s.name && (
                <motion.div {...fade()} className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-700">
                  <p className="text-xs font-semibold text-slate-500 mb-1">Examples</p>
                  <div className="flex flex-wrap gap-1">
                    {s.examples.map(e => <span key={e} className="text-xs bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded-full">{e}</span>)}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function SIPPanel() {
  const [tab, setTab] = useState('explore');
  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        {['explore', 'calculator'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={clsx('px-4 py-2 rounded-xl text-sm font-semibold transition-all', tab === t ? 'bg-emerald-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300')}>
            {t === 'explore' ? 'Fund Types' : 'SIP Calculator'}
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        {tab === 'explore' ? (
          <motion.div key="explore" {...fade()} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {FUNDS.map(f => (
              <div key={f.name} className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-700">
                <div className="flex justify-between items-start mb-2">
                  <p className="font-bold text-slate-800 dark:text-slate-100 text-sm">{f.name}</p>
                  <RiskBadge level={f.risk} />
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">{f.desc}</p>
                <div className="flex gap-2 text-xs">
                  <span className="bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 px-2 py-1 rounded-lg font-semibold">{f.returns}</span>
                  <span className="bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 px-2 py-1 rounded-lg">Min ₹{f.minSIP}/mo</span>
                </div>
              </div>
            ))}
          </motion.div>
        ) : (
          <motion.div key="calc" {...fade()} className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-700">
            <h3 className="font-bold text-slate-800 dark:text-slate-100 mb-4">SIP Returns Calculator</h3>
            <SIPCalculator />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function CryptoPanel() {
  return (
    <div className="space-y-4">
      <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700/40 rounded-2xl p-4 flex gap-3">
        <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <p className="text-sm text-amber-800 dark:text-amber-300">Crypto is highly volatile and unregulated in India. Only invest what you can afford to lose. Gains are taxed at 30% flat.</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {CRYPTOS.map(c => (
          <div key={c.name} className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-700">
            <div className="flex justify-between items-start mb-2">
              <p className="font-bold text-slate-800 dark:text-slate-100">{c.name}</p>
              <span className={clsx('flex items-center gap-1 text-sm font-bold', c.change >= 0 ? 'text-emerald-600' : 'text-rose-600')}>
                {c.change >= 0 ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                {Math.abs(c.change)}%
              </span>
            </div>
            <p className="text-xl font-extrabold text-amber-600 mb-1">{c.price}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">{c.desc}</p>
            <div className="flex gap-2">
              <RiskBadge level={c.risk} />
              <span className="text-xs bg-slate-100 dark:bg-slate-700 text-slate-500 px-2 py-0.5 rounded-full">Market Cap: {c.cap}</span>
            </div>
          </div>
        ))}
      </div>
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-700">
        <p className="font-semibold text-slate-700 dark:text-slate-200 mb-3 text-sm">30% Tax Breakdown Example</p>
        <div className="h-40">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={[{ name: 'Profit', value: 100000 }, { name: 'Tax (30%)', value: 30000 }, { name: 'Take-home', value: 70000 }]}>
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 11 }} />
              <Tooltip formatter={v => `₹${v.toLocaleString()}`} />
              <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                {[{ fill: '#f59e0b' }, { fill: '#ef4444' }, { fill: '#10b981' }].map((e, i) => <Cell key={i} fill={e.fill} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function InsurancePanel() {
  const [selected, setSelected] = useState(null);
  return (
    <div className="space-y-4">
      <p className="text-slate-500 dark:text-slate-400 text-sm">Insurance protects your wealth. Select a type to estimate premium.</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {INSURANCE.map(item => (
          <div key={item.name} className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-700">
            <div className="flex items-center gap-3 mb-2 cursor-pointer" onClick={() => setSelected(selected === item.name ? null : item.name)}>
              <span className="text-2xl">{item.icon}</span>
              <div className="flex-1">
                <p className="font-bold text-slate-800 dark:text-slate-100">{item.name}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{item.desc}</p>
              </div>
              <ChevronRight className={clsx('w-4 h-4 text-slate-400 transition-transform', selected === item.name && 'rotate-90')} />
            </div>
            <div className="flex flex-wrap gap-1 mb-2">
              {item.keyPoints.map(k => (
                <span key={k} className="flex items-center gap-1 text-xs bg-rose-50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-300 px-2 py-0.5 rounded-full">
                  <CheckCircle className="w-3 h-3" /> {k}
                </span>
              ))}
            </div>
            <AnimatePresence>
              {selected === item.name && (
                <motion.div {...fade()}>
                  <InsurancePremiumCalc item={item} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </div>
  );
}

function CommoditiesPanel() {
  const pieData = [
    { name: 'Equity', value: 60, fill: '#6366f1' },
    { name: 'Gold', value: 15, fill: '#f59e0b' },
    { name: 'Silver', value: 5, fill: '#94a3b8' },
    { name: 'Debt', value: 20, fill: '#10b981' },
  ];
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {COMMODITIES.map(c => (
          <div key={c.name} className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-700">
            <div className="flex justify-between items-start mb-1">
              <p className="font-bold text-slate-800 dark:text-slate-100">{c.name}</p>
              <span className={clsx('flex items-center gap-1 text-sm font-bold', c.change >= 0 ? 'text-emerald-600' : 'text-rose-600')}>
                {c.change >= 0 ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                {c.change}%
              </span>
            </div>
            <p className="text-xl font-extrabold text-yellow-600 dark:text-yellow-400 mb-2">{c.price}</p>
            <p className="text-xs text-slate-500 mb-2">{c.unit}</p>
            <div className="flex flex-wrap gap-1">
              {c.forms.map(f => <span key={f} className="text-xs bg-yellow-50 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-300 px-2 py-0.5 rounded-full">{f}</span>)}
            </div>
          </div>
        ))}
      </div>
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 shadow-sm border border-slate-100 dark:border-slate-700">
        <p className="font-semibold text-slate-700 dark:text-slate-200 mb-1 text-sm">Recommended Portfolio Allocation</p>
        <p className="text-xs text-slate-400 mb-3">Gold & silver act as inflation hedges. Typical allocation: 10–15%.</p>
        <div className="h-44">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={45} outerRadius={65} paddingAngle={3}>
                {pieData.map((e, i) => <Cell key={i} fill={e.fill} />)}
              </Pie>
              <Tooltip formatter={v => `${v}%`} />
              <Legend iconType="circle" />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function FixedPanel() {
  const [highlight, setHighlight] = useState(null);
  const chartData = FIXED.map(f => ({ name: f.name.split('(')[0].trim(), min: parseFloat(f.returns), max: parseFloat(f.returns.split('–')[1] || f.returns) }));
  return (
    <div className="space-y-4">
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-700">
        <p className="font-semibold text-sm text-slate-700 dark:text-slate-200 mb-3">Returns Comparison</p>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} layout="vertical">
              <XAxis type="number" domain={[0, 14]} tickFormatter={v => `${v}%`} tick={{ fontSize: 10 }} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={90} />
              <Tooltip formatter={v => `${v}%`} />
              <Bar dataKey="max" fill="#8b5cf6" radius={[0, 6, 6, 0]} name="Max Return" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {FIXED.map(f => (
          <div key={f.name} onClick={() => setHighlight(highlight === f.name ? null : f.name)}
            className={clsx('bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border cursor-pointer transition-all', highlight === f.name ? 'border-purple-400 dark:border-purple-500' : 'border-slate-100 dark:border-slate-700')}>
            <div className="flex justify-between items-start mb-1">
              <p className="font-bold text-slate-800 dark:text-slate-100 text-sm">{f.name}</p>
              <RiskBadge level={f.risk} />
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">{f.desc}</p>
            <div className="flex flex-wrap gap-1 text-xs">
              <span className="bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 px-2 py-0.5 rounded-lg font-semibold">{f.returns}</span>
              <span className="bg-slate-100 dark:bg-slate-700 text-slate-500 px-2 py-0.5 rounded-lg">{f.lock}</span>
              <span className="bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded-lg">{f.tax}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const PANELS = { stocks: StocksPanel, sip: SIPPanel, crypto: CryptoPanel, insurance: InsurancePanel, commodities: CommoditiesPanel, fixed: FixedPanel };

/* ─── MAIN PAGE ──────────────────────────────────────────────────────── */

export default function InvestmentHub() {
  const [active, setActive] = useState(null);
  const Panel = active ? PANELS[active.id] : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100">Investment Hub</h1>
        <p className="text-sm text-slate-500 mt-1">Explore every investment avenue — stocks, SIPs, crypto, insurance, commodities & more.</p>
      </div>

      {/* Category Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {CATEGORIES.map(cat => {
          const Icon = cat.icon;
          const isActive = active?.id === cat.id;
          return (
            <motion.button key={cat.id} whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
              onClick={() => setActive(isActive ? null : cat)}
              className={clsx('flex flex-col items-center gap-2 p-4 rounded-2xl font-semibold text-sm transition-all shadow-sm border',
                isActive
                  ? `bg-gradient-to-br ${cat.bg} text-white shadow-lg border-transparent`
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-100 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-500')}>
              <Icon className={clsx('w-6 h-6', isActive ? 'text-white' : 'text-indigo-500 dark:text-indigo-400')} />
              <span className="text-center leading-tight">{cat.label}</span>
            </motion.button>
          );
        })}
      </div>

      {/* Detail Panel */}
      <AnimatePresence mode="wait">
        {active && Panel && (
          <motion.div key={active.id} {...fade()}
            className="bg-white/60 dark:bg-slate-800/60 backdrop-blur rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-700">
            <div className={`flex items-center gap-3 mb-5 pb-4 border-b border-slate-100 dark:border-slate-700`}>
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${active.bg} flex items-center justify-center shadow`}>
                {React.createElement(active.icon, { className: 'w-5 h-5 text-white' })}
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">{active.label}</h2>
                <p className="text-xs text-slate-400">Click cards to expand details</p>
              </div>
            </div>
            <Panel />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Empty state */}
      {!active && (
        <motion.div {...fade()} className="flex flex-col items-center justify-center py-16 text-center text-slate-400">
          <TrendingUp className="w-14 h-14 mb-4 opacity-20" />
          <p className="text-lg font-semibold">Select a category above to explore</p>
          <p className="text-sm mt-1">Interactive tools, calculators & guides inside each section</p>
        </motion.div>
      )}
    </div>
  );
}
