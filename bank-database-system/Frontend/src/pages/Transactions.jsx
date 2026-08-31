// src/pages/Transactions.jsx
import { useEffect, useState, useCallback } from 'react';
import { transactionAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import Notification from '../components/Notification';

const emptyForm = { transactionId: '', accountId: '', transactionType: 'Deposit', amount: '', transactionDate: new Date().toISOString().slice(0,10) };
const txTypes = ['Deposit', 'Withdrawal', 'Transfer'];

const typeStyle = {
  Deposit:    { bg: 'rgba(52,211,153,0.15)',  color: '#34d399', symbol: '↓' },
  Withdrawal: { bg: 'rgba(248,113,113,0.15)', color: '#f87171', symbol: '↑' },
  Transfer:   { bg: 'rgba(96,165,250,0.15)',  color: '#60a5fa', symbol: '↔' },
};

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [filtered,     setFiltered]     = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [search,       setSearch]       = useState('');
  const [showModal,    setShowModal]    = useState(false);
  const [editItem,     setEditItem]     = useState(null);
  const [form,         setForm]         = useState(emptyForm);
  const [saving,       setSaving]       = useState(false);
  const [notif,        setNotif]        = useState(null);
  const [deleteId,     setDeleteId]     = useState(null);

  const notify = (message, type = 'success') => setNotif({ message, type, id: Date.now() });

  const fetchTransactions = useCallback(async () => {
    try {
      setLoading(true);
      const res = await transactionAPI.getAll();
      setTransactions(res.data.data || []);
    } catch {
      notify('Failed to fetch transactions', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchTransactions(); }, [fetchTransactions]);

  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(
      transactions.filter(t =>
        t.transactionId?.toLowerCase().includes(q) ||
        t.accountId?.toLowerCase().includes(q) ||
        t.transactionType?.toLowerCase().includes(q)
      )
    );
  }, [search, transactions]);

  const openAdd  = () => { setEditItem(null); setForm(emptyForm); setShowModal(true); };
  const openEdit = (t) => {
    setEditItem(t);
    setForm({
      transactionId:   t.transactionId,
      accountId:       t.accountId,
      transactionType: t.transactionType,
      amount:          t.amount,
      transactionDate: new Date(t.transactionDate).toISOString().slice(0, 10),
    });
    setShowModal(true);
  };
  const closeModal = () => { setShowModal(false); setEditItem(null); setForm(emptyForm); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, amount: Number(form.amount) };
      if (editItem) {
        await transactionAPI.update(editItem._id, payload);
        notify('Transaction updated successfully!');
      } else {
        await transactionAPI.create(payload);
        notify('Transaction created successfully!');
      }
      closeModal();
      fetchTransactions();
    } catch (err) {
      notify(err.response?.data?.message || 'Operation failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await transactionAPI.remove(deleteId);
      notify('Transaction deleted successfully!');
      fetchTransactions();
    } catch {
      notify('Failed to delete transaction', 'error');
    } finally {
      setDeleteId(null);
    }
  };

  const totalDeposits    = transactions.filter(t => t.transactionType === 'Deposit').reduce((s, t) => s + t.amount, 0);
  const totalWithdrawals = transactions.filter(t => t.transactionType === 'Withdrawal').reduce((s, t) => s + t.amount, 0);
  const totalTransfers   = transactions.filter(t => t.transactionType === 'Transfer').reduce((s, t) => s + t.amount, 0);

  return (
    <div className="space-y-5 animate-fade-in">
      {notif && <Notification key={notif.id} message={notif.message} type={notif.type} onClose={() => setNotif(null)} />}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-white">Transactions</h2>
          <p className="text-sm text-slate-500 mt-0.5">{transactions.length} total records</p>
        </div>
        <button onClick={openAdd} className="btn-gold px-4 py-2 rounded-xl text-sm flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add Transaction
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Total Deposits',    value: totalDeposits,    color: '#34d399', bg: 'rgba(52,211,153,0.1)',  border: 'rgba(52,211,153,0.2)',  icon: '↓' },
          { label: 'Total Withdrawals', value: totalWithdrawals, color: '#f87171', bg: 'rgba(248,113,113,0.1)', border: 'rgba(248,113,113,0.2)', icon: '↑' },
          { label: 'Total Transfers',   value: totalTransfers,   color: '#60a5fa', bg: 'rgba(96,165,250,0.1)',  border: 'rgba(96,165,250,0.2)',  icon: '↔' },
        ].map(s => (
          <div key={s.label} className="rounded-xl p-4 flex items-center gap-3"
            style={{ background: s.bg, border: `1px solid ${s.border}` }}>
            <div className="w-10 h-10 rounded-lg flex items-center justify-center text-lg font-bold flex-shrink-0"
              style={{ background: `${s.color}22`, color: s.color }}>{s.icon}</div>
            <div>
              <p className="text-xs text-slate-400">{s.label}</p>
              <p className="text-lg font-bold" style={{ color: s.color }}>₹{s.value.toLocaleString('en-IN')}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="relative">
        <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input type="text" placeholder="Search by transaction ID, account ID or type..."
          value={search} onChange={e => setSearch(e.target.value)}
          className="form-input w-full pl-9 pr-4 py-2.5 rounded-xl text-sm" />
      </div>

      {/* Table */}
      <div className="glass rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          {loading ? <LoadingSpinner /> : (
            <table className="w-full text-sm">
              <thead>
                <tr style={{ background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                  {['Transaction ID','Account ID','Type','Amount','Date','Actions'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wide whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={6} className="text-center py-12 text-slate-500">No transactions found</td></tr>
                ) : filtered.map((t) => {
                  const ts = typeStyle[t.transactionType] || typeStyle.Deposit;
                  return (
                    <tr key={t._id} className="table-row-hover" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                      <td className="px-4 py-3 text-slate-300 font-mono text-xs">{t.transactionId}</td>
                      <td className="px-4 py-3 text-slate-400 font-mono text-xs">{t.accountId}</td>
                      <td className="px-4 py-3">
                        <span className="flex items-center gap-1.5 w-fit px-2.5 py-1 rounded-full text-xs font-medium"
                          style={{ background: ts.bg, color: ts.color }}>
                          <span className="font-bold">{ts.symbol}</span>
                          {t.transactionType}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-semibold" style={{ color: ts.color }}>
                        ₹{Number(t.amount).toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-3 text-slate-400 text-xs">
                        {new Date(t.transactionDate).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' })}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button onClick={() => openEdit(t)}
                            className="px-3 py-1.5 rounded-lg text-xs font-medium"
                            style={{ background: 'rgba(96,165,250,0.15)', color: '#60a5fa', border: '1px solid rgba(96,165,250,0.3)' }}
                            onMouseEnter={e => e.currentTarget.style.background='rgba(96,165,250,0.25)'}
                            onMouseLeave={e => e.currentTarget.style.background='rgba(96,165,250,0.15)'}>
                            Edit
                          </button>
                          <button onClick={() => setDeleteId(t._id)}
                            className="px-3 py-1.5 rounded-lg text-xs font-medium"
                            style={{ background: 'rgba(248,113,113,0.15)', color: '#f87171', border: '1px solid rgba(248,113,113,0.3)' }}
                            onMouseEnter={e => e.currentTarget.style.background='rgba(248,113,113,0.25)'}
                            onMouseLeave={e => e.currentTarget.style.background='rgba(248,113,113,0.15)'}>
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-overlay" onClick={e => e.target === e.currentTarget && closeModal()}>
          <div className="glass-dark rounded-2xl w-full max-w-md animate-fade-in-down" style={{ border: '1px solid rgba(245,158,11,0.2)' }}>
            <div className="flex items-center justify-between px-6 py-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
              <h3 className="text-white font-semibold">{editItem ? 'Edit Transaction' : 'Add New Transaction'}</h3>
              <button onClick={closeModal} className="text-slate-500 hover:text-white transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {[
                { label: 'Transaction ID', key: 'transactionId', placeholder: 'e.g. TXN001' },
                { label: 'Account ID',     key: 'accountId',     placeholder: 'e.g. ACC001' },
                { label: 'Amount (₹)',     key: 'amount',        placeholder: '0.00', type: 'number' },
              ].map(f => (
                <div key={f.key}>
                  <label className="block text-xs font-medium text-slate-400 mb-1.5">{f.label}</label>
                  <input type={f.type || 'text'} placeholder={f.placeholder}
                    value={form[f.key]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                    required className="form-input w-full px-3 py-2.5 rounded-lg text-sm" />
                </div>
              ))}
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">Transaction Type</label>
                <select value={form.transactionType} onChange={e => setForm(p => ({ ...p, transactionType: e.target.value }))}
                  className="form-input w-full px-3 py-2.5 rounded-lg text-sm">
                  {txTypes.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">Transaction Date</label>
                <input type="date" value={form.transactionDate}
                  onChange={e => setForm(p => ({ ...p, transactionDate: e.target.value }))}
                  required className="form-input w-full px-3 py-2.5 rounded-lg text-sm" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={closeModal} className="btn-navy flex-1 px-4 py-2.5 rounded-xl text-sm">Cancel</button>
                <button type="submit" disabled={saving} className="btn-gold flex-1 px-4 py-2.5 rounded-xl text-sm">
                  {saving ? 'Saving...' : editItem ? 'Update' : 'Add Transaction'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-overlay">
          <div className="glass-dark rounded-2xl w-full max-w-sm p-6 animate-fade-in-down text-center" style={{ border: '1px solid rgba(248,113,113,0.3)' }}>
            <div className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4" style={{ background: 'rgba(248,113,113,0.15)' }}>
              <svg className="w-6 h-6 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </div>
            <h3 className="text-white font-semibold mb-1">Delete Transaction?</h3>
            <p className="text-slate-400 text-sm mb-5">This action cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="btn-navy flex-1 px-4 py-2.5 rounded-xl text-sm">Cancel</button>
              <button onClick={handleDelete}
                className="flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold"
                style={{ background: 'linear-gradient(135deg,#ef4444,#dc2626)', color: '#fff' }}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
