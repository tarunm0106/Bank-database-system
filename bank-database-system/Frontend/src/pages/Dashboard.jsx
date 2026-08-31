// src/pages/Dashboard.jsx
import { useEffect, useState } from 'react';
import { customerAPI, accountAPI, transactionAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const StatCard = ({ title, value, subtitle, icon, gradient }) => (
  <div className={`rounded-2xl p-5 flex items-center gap-4 ${gradient} transition-transform hover:-translate-y-1 duration-200`}>
    <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
      style={{ background: 'rgba(255,255,255,0.08)' }}>
      {icon}
    </div>
    <div>
      <p className="text-xs text-slate-400 uppercase tracking-wide">{title}</p>
      <p className="text-2xl font-bold text-white mt-0.5">{value}</p>
      <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
    </div>
  </div>
);

const txTypeColor = { Deposit: '#34d399', Withdrawal: '#f87171', Transfer: '#60a5fa' };

export default function Dashboard() {
  const [customers, setCustomers] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [c, a, t] = await Promise.all([
          customerAPI.getAll(),
          accountAPI.getAll(),
          transactionAPI.getAll(),
        ]);
        setCustomers(c.data.data || []);
        setAccounts(a.data.data || []);
        setTransactions(t.data.data || []);
      } catch (err) {
        console.error('Dashboard fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  const totalBalance = accounts.reduce((sum, a) => sum + (a.balance || 0), 0);
  const recentTx = transactions.slice(0, 5);
  const recentCustomers = customers.slice(0, 5);

  if (loading) return <LoadingSpinner text="Loading dashboard..." />;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome Banner */}
      <div className="rounded-2xl p-6 flex items-center justify-between"
        style={{ background: 'linear-gradient(135deg, #1e2563 0%, #3a47d4 50%, #1e2563 100%)', border: '1px solid rgba(245,158,11,0.2)' }}>
        <div>
          <h2 className="text-2xl font-bold text-white">Welcome back, Admin! 👋</h2>
          <p className="text-slate-300 mt-1 text-sm">Here's what's happening with your bank today.</p>
        </div>
        <div className="text-5xl hidden md:block">🏦</div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard title="Total Customers" value={customers.length} subtitle="Registered customers" icon="👥" gradient="card-gradient-blue" />
        <StatCard title="Total Accounts" value={accounts.length} subtitle="Active accounts" icon="💳" gradient="card-gradient-gold" />
        <StatCard title="Total Transactions" value={transactions.length} subtitle="All time records" icon="🔄" gradient="card-gradient-green" />
        <StatCard
          title="Total Balance"
          value={`₹${totalBalance.toLocaleString('en-IN', { minimumFractionDigits: 0 })}`}
          subtitle="Across all accounts"
          icon="💰"
          gradient="card-gradient-purple"
        />
      </div>

      {/* Bottom Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        {/* Recent Transactions */}
        <div className="glass rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white font-semibold">Recent Transactions</h3>
            <span className="text-xs px-2 py-1 rounded-full glass text-slate-400">{recentTx.length} records</span>
          </div>
          {recentTx.length === 0 ? (
            <p className="text-slate-500 text-sm text-center py-8">No transactions yet</p>
          ) : (
            <div className="space-y-2">
              {recentTx.map((tx) => (
                <div key={tx._id} className="flex items-center justify-between p-3 rounded-xl table-row-hover"
                  style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm"
                      style={{ background: `${txTypeColor[tx.transactionType]}22`, color: txTypeColor[tx.transactionType] }}>
                      {tx.transactionType === 'Deposit' ? '↓' : tx.transactionType === 'Withdrawal' ? '↑' : '↔'}
                    </div>
                    <div>
                      <p className="text-sm text-white font-medium">{tx.transactionId}</p>
                      <p className="text-xs text-slate-500">{tx.accountId}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold" style={{ color: txTypeColor[tx.transactionType] }}>
                      ₹{Number(tx.amount).toLocaleString('en-IN')}
                    </p>
                    <p className="text-xs text-slate-500">{new Date(tx.transactionDate).toLocaleDateString()}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Customers */}
        <div className="glass rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white font-semibold">Recent Customers</h3>
            <span className="text-xs px-2 py-1 rounded-full glass text-slate-400">{recentCustomers.length} records</span>
          </div>
          {recentCustomers.length === 0 ? (
            <p className="text-slate-500 text-sm text-center py-8">No customers yet</p>
          ) : (
            <div className="space-y-2">
              {recentCustomers.map((c) => (
                <div key={c._id} className="flex items-center gap-3 p-3 rounded-xl table-row-hover"
                  style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-navy-950"
                    style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)' }}>
                    {c.customerName?.[0]?.toUpperCase() || 'C'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white font-medium truncate">{c.customerName}</p>
                    <p className="text-xs text-slate-500 truncate">{c.email}</p>
                  </div>
                  <span className="text-xs text-slate-600">{c.customerId}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
