import React, { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, Wallet, Target, CreditCard, MessageSquare, LogOut, Menu, X, Sun, Moon } from 'lucide-react';
import clsx from 'clsx';

const Layout = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return document.documentElement.classList.contains('dark');
  });

  const toggleTheme = () => {
    setIsDarkMode(prev => {
      const next = !prev;
      if (next) document.documentElement.classList.add('dark');
      else document.documentElement.classList.remove('dark');
      return next;
    });
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Budget Planner', path: '/budget', icon: Wallet },
    { name: 'Savings Goals', path: '/savings', icon: Target },
    { name: 'Debt Management', path: '/debt', icon: CreditCard },
    { name: 'AI Advisor', path: '/ai-chat', icon: MessageSquare },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex text-slate-800 dark:text-slate-200 p-0 lg:p-6 lg:gap-6">
      {/* Sidebar */}
      <aside className={clsx("fixed inset-y-0 left-0 lg:static lg:inset-auto bg-white/70 dark:bg-slate-800/70 backdrop-blur-2xl lg:border-white/40 dark:border-slate-700/50 w-64 lg:rounded-[2rem] shadow-2xl ring-1 ring-white/50 dark:ring-black/10 transform transition-transform duration-300 ease-in-out z-20 flex flex-col overflow-hidden", isMobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0")}>
        <div className="h-20 flex items-center px-8 bg-gradient-to-r from-transparent to-white/10 dark:to-white/5 border-b border-white/20 dark:border-slate-700/30">
          <span className="text-2xl font-black bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400 tracking-tight">FinLite.</span>
          <button onClick={() => setIsMobileMenuOpen(false)} className="ml-auto lg:hidden p-2 bg-slate-100 dark:bg-slate-700 rounded-full">
            <X className="w-5 h-5 text-slate-500 hover:text-rose-500 transition-colors" />
          </button>
        </div>
        <nav className="p-5 flex-1 space-y-2 overflow-y-auto custom-scrollbar">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.name}
                to={item.path}
                className={clsx("flex items-center gap-4 px-4 py-3.5 rounded-2xl font-semibold transition-all duration-300", isActive ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/30 scale-[1.02]" : "text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-slate-700/50 hover:scale-[1.02]")}
              >
                <Icon className={clsx("w-5 h-5", isActive ? "text-white" : "text-indigo-500 dark:text-indigo-400")} />
                <span>{item.name}</span>
              </Link>
            )
          })}
        </nav>
        <div className="p-6 bg-gradient-to-t from-white/40 dark:from-slate-900/40 border-t border-white/20 dark:border-slate-700/30 mt-auto">
          <div className="flex items-center gap-4 mb-5">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center font-bold text-white shadow-md">
              {user?.name?.[0]?.toUpperCase() || 'U'}
            </div>
            <div className="text-sm overflow-hidden text-ellipsis whitespace-nowrap">
              <p className="font-bold text-slate-800 dark:text-slate-100">{user?.name}</p>
              <p className="text-xs text-slate-500 font-medium">Verified User</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={toggleTheme} className="flex-1 flex justify-center items-center p-3 rounded-xl bg-slate-100 dark:bg-slate-700/50 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors">
              {isDarkMode ? <Sun className="w-5 h-5 text-amber-500" /> : <Moon className="w-5 h-5 text-indigo-500" />}
            </button>
            <button onClick={handleLogout} className="flex-[3] flex items-center justify-center gap-2 text-sm font-bold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10 hover:bg-rose-500 hover:text-white dark:hover:bg-rose-600 dark:hover:text-white px-4 py-3 rounded-xl transition-all duration-300 shadow-sm">
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-h-[calc(100vh-3rem)] transition-all">
        <header className="h-20 flex items-center px-6 border-b border-white/20 dark:border-slate-700/30 bg-white/70 dark:bg-slate-800/70 backdrop-blur-xl sticky top-0 z-10 lg:hidden shadow-sm">
            <button onClick={() => setIsMobileMenuOpen(true)} className="p-2 bg-slate-100 dark:bg-slate-700 rounded-xl">
              <Menu className="w-6 h-6 text-slate-700 dark:text-slate-200" />
            </button>
            <span className="ml-4 text-xl font-black bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600">FinLite.</span>
        </header>
        <div className="flex-1 p-4 md:p-8 overflow-y-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default Layout;
