// src/components/Navbar.jsx
import { useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';

const routeTitles = {
  '/':             { title: 'Dashboard',    subtitle: 'Overview of your banking system' },
  '/customers':    { title: 'Customers',    subtitle: 'Manage customer records' },
  '/accounts':     { title: 'Accounts',     subtitle: 'Manage bank accounts' },
  '/transactions': { title: 'Transactions', subtitle: 'View and manage transactions' },
};

export default function Navbar() {
  const location = useLocation();
  const [dateTime, setDateTime] = useState(new Date());
  const page = routeTitles[location.pathname] || { title: 'NexaBank', subtitle: '' };

  useEffect(() => {
    const timer = setInterval(() => setDateTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatted = dateTime.toLocaleString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });

  return (
    <header className="fixed top-0 left-64 right-0 z-30 h-16 flex items-center justify-between px-6 glass-dark"
      style={{ borderBottom: '1px solid rgba(245,158,11,0.2)' }}>

      {/* Page Title */}
      <div>
        <h2 className="text-white font-semibold text-lg leading-none">{page.title}</h2>
        <p className="text-xs text-slate-500 mt-0.5">{page.subtitle}</p>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-4">
        {/* Date/Time */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg glass text-xs text-slate-400">
          <svg className="w-3.5 h-3.5 text-gold-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"
            style={{ color: '#f59e0b' }}>
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {formatted}
        </div>

        {/* Divider */}
        <div className="w-px h-6 bg-white/10" />

        {/* Admin Avatar */}
        <div className="flex items-center gap-2 cursor-pointer group">
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-navy-950"
            style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)', boxShadow: '0 0 12px rgba(245,158,11,0.3)' }}>
            A
          </div>
          <div className="hidden md:block">
            <p className="text-xs text-white font-medium leading-none">Admin</p>
            <p className="text-xs text-slate-500 mt-0.5">Super User</p>
          </div>
        </div>
      </div>
    </header>
  );
}
