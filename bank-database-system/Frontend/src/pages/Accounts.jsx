// src/pages/Accounts.jsx
import { useEffect, useState, useCallback } from 'react';
import { accountAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import Notification from '../components/Notification';

const emptyForm = { accountId: '', customerId: '', accountType: 'Savings', balance: '', branchName: '' };
const accountTypes = ['Savings', 'Current', 'Fixed Deposit', 'Recurring Deposit'];
const typeColors = {
  'Savings':           { bg: 'rgba(52,211,153,0.15)',  color: '#34d399' },
  'Current':           { bg: 'rgba(96,165,250,0.15)',  color: '#60a5fa' },
  'Fixed Deposit':     { bg: 'rgba(245,158,11,0.15)',  color: '#f59e0b' },
  'Recurring Deposit': { bg: 'rgba(167,139,250,0.15)', color: '#a78bfa' },
};

export default function Accounts() {
  const [accounts,  setAccounts]  = useState([]);
  const [filtered,  setFiltered]  = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [search,    setSearch]    = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editItem,  setEditItem]  = useState(null);
  const [form,      setForm]      = useState(emptyForm);
  const [saving,    setSaving]    = useState(false);
  const [notif,     setNotif]     = useState(null);
  const [deleteId,  setDeleteId]  = useState(null);

  const notify = (message, type = 'success') => setNotif({ message, type, id: Date.now() });

  const fetchAccounts = useCallback(async () => {
    try {
      setLoading(true);
      const res = await accountAPI.getAll();
      setAccounts(res.data.data || []);
    } catch {
      notify('Failed to fetch accounts', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAccounts(); }, [fetchAccounts]);

  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(
      accounts.filter(a =>
        a.accountId?.toLowerCase().includes(q) ||
        a.customerId?.toLowerCase().includes(q) ||
        a.branchName?.toLowerCase().includes(q) ||
        a.accountType?.toLowerCase().includes(q)
      )
    );
  }, [search, accounts]);

  const openAdd  = () => { setEditItem(null); setForm(emptyForm); setShowModal(true); };
  const openEdit = (a) => {
    setEditItem(a);
    setForm({ accountId: a.accountId, customerId: a.customerId, accountType: a.accountType, balance: a.balance, branchName: a.branchName });
    setShowModal(true);
  };
  const closeModal = () => { setShowModal(false); setEditItem(null); setForm(emptyForm); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, balance: Number(form.balance) };
      if (editItem) {
        await accountAPI.update(editItem._id, payload);
        notify('Account updated successfully!');
      } else {
        await accountAPI.create(payload);
        notify('Account created successfully!');
      }
      closeModal();
      fetchAccounts();
    } catch (err) {
      notify(err.response?.data?.message || 'Operation failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await accountAPI.remove(deleteId);
      notify('Account deleted successfully!');
      fetchAccounts();
    } catch {
      notify('Failed to delete account', 'error');
    } finally {
      setDeleteId(null);
    }
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {notif && <Notification key={notif.id} message={notif.message} type={notif.type} onClose={() => setNotif(null)} />}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-white">Accounts</h2>
          <p className="text-sm text-slate-500 mt-0.5">{accounts.length} total records</p>
        </div>
        <button onClick={openAdd} className="btn-gold px-4 py-2 rounded-xl text-sm flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add Account
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input type="text" placeholder="Search by account ID, customer ID, branch or type..."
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
                  {['Account ID','Customer ID','Type','Balance','Branch','Actions'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wide whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={6} className="text-center py-12 text-slate-500">No accounts found</td></tr>
                ) : filtered.map((a) => {
                  const tc = typeColors[a.accountType] || typeColors['Savings'];
                  return (
                    <tr key={a._id} className="table-row-hover" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                      <td className="px-4 py-3 text-slate-300 font-mono text-xs">{a.accountId}</td>
                      <td className="px-4 py-3 text-slate-400 font-mono text-xs">{a.customerId}</td>
                      <td className="px-4 py-3">
                        <span className="px-2.5 py-1 rounded-full text-xs font-medium"
                          style={{ background: tc.bg, color: tc.color }}>
                          {a.accountType}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-white font-semibold">
                        ₹{Number(a.balance).toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-3 text-slate-400">{a.branchName}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button onClick={() => openEdit(a)}
                            className="px-3 py-1.5 rounded-lg text-xs font-medium"
                            style={{ background: 'rgba(96,165,250,0.15)', color: '#60a5fa', border: '1px solid rgba(96,165,250,0.3)' }}
                            onMouseEnter={e => e.currentTarget.style.background='rgba(96,165,250,0.25)'}
                            onMouseLeave={e => e.currentTarget.style.background='rgba(96,165,250,0.15)'}>
                            Edit
                          </button>
                          <button onClick={() => setDeleteId(a._id)}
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
              <h3 className="text-white font-semibold">{editItem ? 'Edit Account' : 'Add New Account'}</h3>
              <button onClick={closeModal} className="text-slate-500 hover:text-white transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {[
                { label: 'Account ID',   key: 'accountId',  placeholder: 'e.g. ACC001' },
                { label: 'Customer ID',  key: 'customerId', placeholder: 'e.g. CUST001' },
                { label: 'Balance (₹)',  key: 'balance',    placeholder: '0.00', type: 'number' },
                { label: 'Branch Name',  key: 'branchName', placeholder: 'e.g. Mumbai Main Branch' },
              ].map(f => (
                <div key={f.key}>
                  <label className="block text-xs font-medium text-slate-400 mb-1.5">{f.label}</label>
                  <input type={f.type || 'text'} placeholder={f.placeholder}
                    value={form[f.key]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                    required className="form-input w-full px-3 py-2.5 rounded-lg text-sm" />
                </div>
              ))}
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">Account Type</label>
                <select value={form.accountType} onChange={e => setForm(p => ({ ...p, accountType: e.target.value }))}
                  className="form-input w-full px-3 py-2.5 rounded-lg text-sm">
                  {accountTypes.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={closeModal} className="btn-navy flex-1 px-4 py-2.5 rounded-xl text-sm">Cancel</button>
                <button type="submit" disabled={saving} className="btn-gold flex-1 px-4 py-2.5 rounded-xl text-sm">
                  {saving ? 'Saving...' : editItem ? 'Update' : 'Add Account'}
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
            <h3 className="text-white font-semibold mb-1">Delete Account?</h3>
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
