import React, { useState } from 'react';
import { X } from 'lucide-react';
import type { InquiryEntry } from '../types';

interface AdminInquiriesModalProps {
  open: boolean;
  onClose: () => void;
}

export const AdminInquiriesModal: React.FC<AdminInquiriesModalProps> = ({ open, onClose }) => {
  const [token, setToken] = useState('');
  const [inquiries, setInquiries] = useState<InquiryEntry[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const handleLoad = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/inquiries', {
        headers: { Authorization: `Bearer ${token.trim()}` },
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setInquiries(null);
        setError(data?.error || 'Authorization failed.');
      } else {
        setInquiries(Array.isArray(data) ? data : []);
      }
    } catch {
      setError('Unable to reach server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-inbox-title"
    >
      <div className="w-full max-w-2xl max-h-[85vh] flex flex-col border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-[#10151c] shadow-xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 px-6 py-4">
          <h3 id="admin-inbox-title" className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Saved inquiries
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close inquiries panel"
            className="p-1.5 rounded text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5">
          <form onSubmit={handleLoad} className="flex flex-wrap gap-3 items-end">
            <div className="flex-1 min-w-[200px]">
              <label htmlFor="admin-token-input" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Server admin token
              </label>
              <input
                id="admin-token-input"
                type="password"
                autoComplete="off"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Matches ADMIN_TOKEN env var"
                className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100"
              />
            </div>
            <button
              type="submit"
              disabled={loading || !token.trim()}
              className="rounded-md bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white disabled:opacity-50 px-4 py-2 text-sm font-medium text-white dark:text-slate-950 transition-colors cursor-pointer"
            >
              {loading ? 'Loading...' : 'Unlock inbox'}
            </button>
          </form>

          <p className="text-xs text-slate-500 dark:text-slate-400">
            Tokens are held strictly in memory for this request and never saved to browser storage.
          </p>

          {error && (
            <p className="rounded border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/30 p-3 text-xs font-medium text-red-800 dark:text-red-300">
              {error}
            </p>
          )}

          {inquiries && (
            inquiries.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">No inquiries submitted yet.</p>
            ) : (
              <div className="divide-y divide-slate-200 dark:divide-slate-800 border-t border-slate-200 dark:border-slate-800">
                {inquiries.slice().reverse().map((item) => (
                  <article key={item.id} className="py-4 space-y-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {item.name} {item.org ? `· ${item.org}` : ''}
                      </p>
                      <span className="font-mono-data text-xs text-slate-500 dark:text-slate-400">
                        {item.id} · {item.topic}
                      </span>
                    </div>
                    <p className="text-xs text-blue-700 dark:text-blue-400">{item.email}</p>
                    <p className="text-sm text-slate-700 dark:text-slate-300 pt-1">{item.message}</p>
                    <p className="text-[11px] font-mono-data text-slate-400 pt-1">
                      {new Date(item.ts).toLocaleString('en-IN')}
                    </p>
                  </article>
                ))}
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
};
