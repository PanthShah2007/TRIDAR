import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  ExternalLink,
  Inbox,
  Lock,
  Mail,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';
import type { InquiryEntry, Mentors, ProjectMeta, TeamContributor } from '../../types';

interface TeamPageProps {
  meta: ProjectMeta;
  team: TeamContributor[];
  mentors: Mentors;
  onSelectSection: (num: number) => void;
}

const TOPICS = ['Research collaboration', 'Technical inquiry', 'Pilot demonstration', 'Academic / institutional', 'Other'];

export const TeamPage: React.FC<TeamPageProps> = ({
  meta,
  team,
  mentors,
  onSelectSection,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [org, setOrg] = useState('');
  const [topic, setTopic] = useState(TOPICS[0]);
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [fallbackMailto, setFallbackMailto] = useState<string | null>(null);

  // Private admin inbox state (unlocked via server ADMIN_TOKEN)
  const [inboxOpen, setInboxOpen] = useState(false);
  const [adminToken, setAdminToken] = useState('');
  const [inboxLoading, setInboxLoading] = useState(false);
  const [inboxError, setInboxError] = useState<string | null>(null);
  const [inquiries, setInquiries] = useState<InquiryEntry[] | null>(null);

  const CONTACT_EMAIL = 'panthshah2007@gmail.com';
  const LINKEDIN_URL = 'https://www.linkedin.com/search/results/people/?keywords=Panth%20Shah%20Nirma%20University';

  const buildMailtoUrl = (payload: { name: string; email: string; org: string; topic: string; message: string }) => {
    const subject = encodeURIComponent(`[TRIDAR] ${payload.topic} — ${payload.name}`);
    const body = encodeURIComponent(
      [
        `Name: ${payload.name}`,
        `Email: ${payload.email}`,
        `Organisation: ${payload.org || 'Not provided'}`,
        `Topic: ${payload.topic}`,
        '',
        payload.message,
      ].join('\n')
    );
    return `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
  };

  const handleLoadInbox = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const token = adminToken.trim();
    if (!token) {
      setInboxError('Enter your server ADMIN_TOKEN to view saved inquiries.');
      return;
    }
    setInboxLoading(true);
    setInboxError(null);
    try {
      const res = await fetch('/api/inquiries', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        setInquiries(null);
        setInboxError(json?.error || `Access denied (${res.status}).`);
      } else {
        setInquiries(Array.isArray(json) ? json.slice().reverse() : []);
      }
    } catch {
      setInboxError('Backend server is offline (static GitHub Pages mode). Check Gmail directly for forwarded inquiries.');
    } finally {
      setInboxLoading(false);
    }
  };

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText(CONTACT_EMAIL).then(() => {
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    }).catch(() => {});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setFallbackMailto(null);
    if (name.trim().length < 2) {
      setFeedback({ type: 'err', text: 'Please enter your full name.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setFeedback({ type: 'err', text: 'Please enter a valid email address.' });
      return;
    }
    if (message.trim().length < 5) {
      setFeedback({ type: 'err', text: 'Please include a brief message.' });
      return;
    }

    const payload = {
      name: name.trim(),
      email: email.trim(),
      org: org.trim(),
      topic,
      message: message.trim(),
      website,
    };

    setSubmitting(true);
    try {
      const res = await fetch('/api/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => null);
      if (res.ok && json?.ok) {
        const emailNote =
          json.emailStatus === 'sent'
            ? ' An instant email notification was sent to the team.'
            : ' It is saved inside the private Team Inbox below.';
        setFeedback({
          type: 'ok',
          text: `Thank you. Inquiry saved under reference ${json.ref}.${emailNote}`,
        });
        setName('');
        setEmail('');
        setOrg('');
        setMessage('');
      } else {
        setFeedback({
          type: 'err',
          text: json?.error || 'Could not submit your inquiry right now.',
        });
        setFallbackMailto(buildMailtoUrl(payload));
      }
    } catch {
      setFeedback({
        type: 'err',
        text: 'The live inquiry server is offline on this static page. Click "Send via Gmail" below to deliver your pre-filled message directly.',
      });
      setFallbackMailto(buildMailtoUrl(payload));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-enter space-y-12 pb-8">
      {/* Header */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#090e1a] p-7 sm:p-11 space-y-4">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-sky-500/10 blur-3xl"
        />
        <p className="relative font-mono-data text-xs font-medium tracking-wider uppercase text-sky-700 dark:text-sky-400">
          08 · Team — Contributors, mentors &amp; contact
        </p>
        <h1 className="relative text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.05] max-w-3xl">
          The engineers &amp; mentors behind TRIDAR.
        </h1>
        <p className="relative text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
          Developed at the {meta.org}, {meta.location}. Reach out directly via email, LinkedIn, or the project inquiry form below for research collaborations and demonstrations.
        </p>
      </section>

      {/* Contributors Grid */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Core contributors
          </h2>
          <span className="font-mono-data text-xs text-slate-500 dark:text-slate-400">
            04 engineering tracks
          </span>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {team.map((member, idx) => {
            const initials = member.name
              .split(' ')
              .map((part) => part[0])
              .join('')
              .slice(0, 2)
              .toUpperCase();
            return (
              <article
                key={member.name}
                className="group relative flex flex-col rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#090e1a] hover:border-sky-500/40 dark:hover:border-sky-400/35 p-6 transition-colors"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 dark:border-sky-400/25 bg-slate-100 dark:bg-sky-500/10 font-display text-sm font-bold tracking-wide text-slate-900 dark:text-sky-300">
                    {initials}
                  </div>
                  <span className="font-mono-data text-xs font-semibold text-slate-400 dark:text-slate-500">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                  {member.name}
                </h3>
                <p className="mt-0.5 text-xs font-semibold text-sky-700 dark:text-sky-400">
                  {member.role}
                </p>
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  {member.discipline}
                </p>
                <p className="mt-4 pt-4 border-t border-slate-100 dark:border-white/[0.06] text-xs sm:text-sm text-slate-600 dark:text-slate-300/85 leading-relaxed flex-1">
                  {member.focus}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* Institutional Mentors */}
      <section className="grid gap-5 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#090e1a] p-6 sm:p-7 space-y-2">
          <p className="font-mono-data text-[11px] uppercase tracking-wider text-sky-700 dark:text-sky-400">
            Faculty mentor
          </p>
          <p className="text-base font-semibold text-slate-900 dark:text-white leading-relaxed">
            {mentors.faculty}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#090e1a] p-6 sm:p-7 space-y-2">
          <p className="font-mono-data text-[11px] uppercase tracking-wider text-sky-700 dark:text-sky-400">
            Technical advisors
          </p>
          <p className="text-base font-semibold text-slate-900 dark:text-white leading-relaxed">
            {mentors.advisors}
          </p>
        </div>
      </section>

      {/* Direct Contact Channels: Gmail & LinkedIn */}
      <section className="grid gap-5 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#090e1a] p-6 sm:p-7 flex flex-col justify-between gap-4">
          <div className="space-y-1.5">
            <p className="font-mono-data text-[11px] uppercase tracking-wider text-sky-700 dark:text-sky-400">
              Direct Email (Gmail)
            </p>
            <p className="text-base sm:text-lg font-bold text-slate-900 dark:text-white break-all">
              {CONTACT_EMAIL}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 dark:bg-white hover:bg-slate-800 dark:hover:bg-slate-200 px-4 py-2 text-xs font-semibold text-white dark:text-slate-950 transition-colors"
            >
              <Mail className="h-3.5 w-3.5" />
              Email via Gmail
            </a>
            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-white/[0.14] px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors cursor-pointer"
            >
              {copiedEmail ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
              {copiedEmail ? 'Copied' : 'Copy address'}
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#090e1a] p-6 sm:p-7 flex flex-col justify-between gap-4">
          <div className="space-y-1.5">
            <p className="font-mono-data text-[11px] uppercase tracking-wider text-sky-700 dark:text-sky-400">
              LinkedIn Profile
            </p>
            <p className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              Panth Shah · Nirma University
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Connect for project updates, research discussions, and demos.
            </p>
          </div>
          <div>
            <a
              href={LINKEDIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-sky-600/40 dark:border-sky-400/40 bg-sky-50 dark:bg-sky-500/10 hover:bg-sky-100 dark:hover:bg-sky-500/20 px-4 py-2 text-xs font-semibold text-sky-700 dark:text-sky-300 transition-colors"
            >
              Open LinkedIn
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </section>

      {/* Project Inquiry Form */}
      <section className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#090e1a] p-6 sm:p-10 space-y-6">
        <div>
          <p className="font-mono-data text-[11px] uppercase tracking-wider text-sky-700 dark:text-sky-400">Contact</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Send a project inquiry
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Leave your details below and the inquiry will be logged with a reference number.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="t-name" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">Name</label>
              <input id="t-name" type="text" required maxLength={80} value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" className="w-full rounded-lg border border-slate-300 dark:border-white/[0.12] bg-white dark:bg-[#05080f] px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500" />
            </div>
            <div>
              <label htmlFor="t-email" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">Email</label>
              <input id="t-email" type="email" required maxLength={200} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@organization.com" className="w-full rounded-lg border border-slate-300 dark:border-white/[0.12] bg-white dark:bg-[#05080f] px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500" />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="t-org" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">Organisation</label>
              <input id="t-org" type="text" maxLength={100} value={org} onChange={(e) => setOrg(e.target.value)} placeholder="Institution or company" className="w-full rounded-lg border border-slate-300 dark:border-white/[0.12] bg-white dark:bg-[#05080f] px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500" />
            </div>
            <div>
              <label htmlFor="t-topic" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">Topic</label>
              <select id="t-topic" value={topic} onChange={(e) => setTopic(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-white/[0.12] bg-white dark:bg-[#05080f] px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100">
                {TOPICS.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="t-msg" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">Message</label>
            <textarea id="t-msg" required rows={4} maxLength={1000} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Describe your inquiry, research interest, or structure type." className="w-full rounded-lg border border-slate-300 dark:border-white/[0.12] bg-white dark:bg-[#05080f] px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 resize-y" />
          </div>

          <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" value={website} onChange={(e) => setWebsite(e.target.value)} className="sr-only" />

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <button type="submit" disabled={submitting} className="rounded-lg bg-slate-900 dark:bg-white hover:bg-slate-800 dark:hover:bg-slate-200 disabled:opacity-50 px-6 py-2.5 text-sm font-semibold text-white dark:text-slate-950 transition-colors cursor-pointer">
              {submitting ? 'Submitting...' : 'Submit inquiry'}
            </button>
            {fallbackMailto && (
              <a
                href={fallbackMailto}
                className="inline-flex items-center gap-2 rounded-lg border border-sky-600/40 dark:border-sky-400/40 bg-sky-50 dark:bg-sky-500/10 hover:bg-sky-100 dark:hover:bg-sky-500/20 px-4 py-2.5 text-xs font-semibold text-sky-700 dark:text-sky-300 transition-colors"
              >
                <Mail className="h-3.5 w-3.5" />
                Send via Gmail (pre-filled)
              </a>
            )}
            {feedback && (
              <span role="status" className={`text-xs font-medium ${feedback.type === 'ok' ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'}`}>
                {feedback.text}
              </span>
            )}
          </div>
        </form>
      </section>

      {/* Private Team Inbox (Admin Viewer) */}
      <section className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#090e1a] overflow-hidden">
        <button
          type="button"
          onClick={() => setInboxOpen((o) => !o)}
          className="w-full flex items-center justify-between gap-4 px-6 py-4 text-left hover:bg-slate-50 dark:hover:bg-white/[0.03] transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <Inbox className="h-4 w-4 text-sky-700 dark:text-sky-400" />
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                Team Inbox (Admin)
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Unlock with your server ADMIN_TOKEN to view saved inquiry submissions
              </p>
            </div>
          </div>
          <Lock className="h-4 w-4 text-slate-400 shrink-0" />
        </button>

        {inboxOpen && (
          <div className="border-t border-slate-200 dark:border-white/[0.08] p-6 space-y-5 bg-slate-50/70 dark:bg-[#060a14]">
            <form onSubmit={handleLoadInbox} className="flex flex-wrap items-center gap-3">
              <input
                type="password"
                value={adminToken}
                onChange={(e) => setAdminToken(e.target.value)}
                placeholder="Enter ADMIN_TOKEN"
                aria-label="Admin token"
                className="flex-1 min-w-[220px] rounded-lg border border-slate-300 dark:border-white/[0.12] bg-white dark:bg-[#090e1a] px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
              />
              <button
                type="submit"
                disabled={inboxLoading}
                className="inline-flex items-center gap-2 rounded-lg bg-slate-900 dark:bg-sky-500 hover:bg-slate-800 dark:hover:bg-sky-400 disabled:opacity-50 px-4 py-2 text-xs font-semibold text-white dark:text-slate-950 transition-colors cursor-pointer"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${inboxLoading ? 'animate-spin' : ''}`} />
                {inquiries ? 'Refresh inbox' : 'Unlock inbox'}
              </button>
            </form>

            {inboxError && (
              <p role="alert" className="text-xs font-medium text-amber-700 dark:text-amber-400">
                {inboxError}
              </p>
            )}

            {inquiries && (
              inquiries.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  No inquiries saved yet.
                </p>
              ) : (
                <div className="space-y-3">
                  <p className="font-mono-data text-[11px] text-emerald-700 dark:text-emerald-400">
                    {inquiries.length} {inquiries.length === 1 ? 'inquiry' : 'inquiries'} received
                  </p>
                  {inquiries.map((inq) => (
                    <article
                      key={inq.id}
                      className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#090e1a] p-4 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-mono-data font-bold text-sky-700 dark:text-sky-400">
                          {inq.id} · {inq.topic}
                        </span>
                        <span className="font-mono-data text-[11px] text-slate-500 dark:text-slate-400">
                          {new Date(inq.ts).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        {inq.name} {inq.org ? `· ${inq.org}` : ''}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
                        {inq.message}
                      </p>
                      <a
                        href={`mailto:${inq.email}?subject=${encodeURIComponent(`Re: TRIDAR ${inq.id}`)}`}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 dark:text-sky-400 hover:underline pt-1"
                      >
                        <Mail className="h-3.5 w-3.5" />
                        Reply to {inq.email}
                      </a>
                    </article>
                  ))}
                </div>
              )
            )}
          </div>
        )}
      </section>

      {/* Section Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <button
          type="button"
          onClick={() => onSelectSection(7)}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-white/[0.14] px-5 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          07 · Resources
        </button>
        <button
          type="button"
          onClick={() => onSelectSection(1)}
          className="inline-flex items-center gap-2 rounded-lg bg-slate-900 dark:bg-white hover:bg-slate-800 dark:hover:bg-slate-200 px-6 py-3 text-sm font-semibold text-white dark:text-slate-950 transition-colors cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" />
          Back to 01 · Home
        </button>
      </div>
    </div>
  );
};
