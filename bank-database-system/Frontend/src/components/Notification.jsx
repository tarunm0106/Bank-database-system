// src/components/Notification.jsx
import { useEffect, useState } from 'react';

const icons = {
  success: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
    </svg>
  ),
  error: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
  ),
  info: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
};

const styles = {
  success: { border: '1px solid rgba(52,211,153,0.4)', iconBg: 'rgba(52,211,153,0.15)', iconColor: '#34d399' },
  error:   { border: '1px solid rgba(248,113,113,0.4)', iconBg: 'rgba(248,113,113,0.15)', iconColor: '#f87171' },
  info:    { border: '1px solid rgba(96,165,250,0.4)',  iconBg: 'rgba(96,165,250,0.15)',  iconColor: '#60a5fa' },
};

export default function Notification({ message, type = 'info', onClose }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Trigger slide-in
    const t1 = setTimeout(() => setVisible(true), 10);
    // Auto-close after 3.5 seconds
    const t2 = setTimeout(() => { setVisible(false); setTimeout(onClose, 350); }, 3500);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [onClose]);

  const s = styles[type] || styles.info;

  return (
    <div
      className="fixed top-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-2xl glass-dark max-w-sm"
      style={{
        border: s.border,
        transition: 'all 0.35s cubic-bezier(0.34,1.56,0.64,1)',
        transform: visible ? 'translateX(0)' : 'translateX(110%)',
        opacity: visible ? 1 : 0,
        minWidth: '280px',
      }}
    >
      {/* Icon */}
      <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
        style={{ background: s.iconBg, color: s.iconColor }}>
        {icons[type]}
      </div>

      {/* Message */}
      <p className="text-sm text-white flex-1">{message}</p>

      {/* Close Button */}
      <button onClick={() => { setVisible(false); setTimeout(onClose, 350); }}
        className="text-slate-500 hover:text-white transition-colors ml-1 flex-shrink-0">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
}
