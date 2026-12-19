import React from 'react';
import { Cookie, X } from 'lucide-react';

interface CookieConsentProps {
  visible: boolean;
  onAccept: () => void;
  onDecline: () => void;
}

export const CookieConsent: React.FC<CookieConsentProps> = ({
  visible,
  onAccept,
  onDecline,
}) => {
  if (!visible) return null;

  return (
    <aside
      role="region"
      aria-label="Cookie preferences"
      className="fixed bottom-20 left-4 right-4 sm:right-auto sm:max-w-sm z-40 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white/95 dark:bg-[#0e131d]/95 backdrop-blur-xl p-4 shadow-2xl shadow-slate-950/20"
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 p-2 text-slate-700 dark:text-sky-400 shrink-0">
          <Cookie className="h-4 w-4" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Cookies &amp; local preferences
            </h2>
            <button
              type="button"
              onClick={onDecline}
              aria-label="Dismiss and decline optional cookies"
              className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            We use lightweight local storage solely to remember your theme and door experience. Decline anytime without losing access to any page.
          </p>
          <div className="mt-3.5 flex items-center gap-2">
            <button
              type="button"
              onClick={onAccept}
              className="flex-1 rounded-md bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-sky-200 px-3.5 py-2 text-xs font-semibold text-white dark:text-slate-950 transition-colors whitespace-nowrap cursor-pointer"
            >
              Accept cookies
            </button>
            <button
              type="button"
              onClick={onDecline}
              className="flex-1 rounded-md border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 transition-colors whitespace-nowrap cursor-pointer"
            >
              Decline
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
};
