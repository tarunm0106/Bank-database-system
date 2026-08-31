// src/components/LoadingSpinner.jsx
export default function LoadingSpinner({ text = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-4">
      {/* Spinner Ring */}
      <div className="relative w-12 h-12">
        <div className="absolute inset-0 rounded-full border-2 border-white/10" />
        <div
          className="absolute inset-0 rounded-full border-2 border-transparent animate-spin-slow"
          style={{ borderTopColor: '#f59e0b', borderRightColor: 'rgba(245,158,11,0.3)' }}
        />
        <div className="absolute inset-2 rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(245,158,11,0.1), transparent)' }} />
      </div>
      {/* Text */}
      {text && (
        <p className="text-sm text-slate-400 animate-pulse">{text}</p>
      )}
    </div>
  );
}
