import React, { useState } from 'react';
import { ArrowLeft, Check, ChevronDown, Copy, ExternalLink, Mail, RotateCcw } from 'lucide-react';
import type { Mentors, ProjectMeta, TeamMember } from '../../types';

interface TeamPageProps {
  meta: ProjectMeta;
  team: TeamMember[];
  mentors: Mentors;
  onSelectDoor: (num: number) => void;
  onOpenAdmin: () => void;
}

const TOPICS = ['Demo', 'Pilot audit', 'Partnership', 'Investor / grant', 'Other'];

const PREFLIGHT_CHECKS = [
  'Both batteries balanced to 25.2 V (4.2 V/cell) & stored at 22.8 V',
  'Props inspected for chips; CW/CCW positions match M1–M4 Quad-X',
  'Transmitter ON first, then battery connected; center of gravity level',
  'GPS 3D fix with 10+ sats, HDop < 1.2, EKF healthy, no pre-arm errors',
  'DigitalSky green zone checked & printed PWD / NHAI NOC at site',
  'Say aloud "Clear props" before arming; keep 10 m clear of people',
];

export const TeamPage: React.FC<TeamPageProps> = ({
  meta,
  team,
  mentors,
  onSelectDoor,
  onOpenAdmin,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [org, setOrg] = useState('');
  const [topic, setTopic] = useState('Demo');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'ok' | 'err';
    text: string;
    mailtoHref?: string;
  } | null>(null);
  const [showChecklist, setShowChecklist] = useState(false);
  const [checked, setChecked] = useState<boolean[]>(() => PREFLIGHT_CHECKS.map(() => false));
  const [copiedLink, setCopiedLink] = useState(false);

  const handleCopyGithub = async () => {
    try {
      await navigator.clipboard.writeText(meta.github);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      setCopiedLink(false);
    }
  };

  const toggleCheck = (i: number) => {
    setChecked((prev) => prev.map((v, idx) => (idx === i ? !v : v)));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (name.trim().length < 2) {
      setFeedback({ type: 'err', text: 'Please enter your full name.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setFeedback({ type: 'err', text: 'Please enter a valid email address.' });
      return;
    }
    if (message.trim().length < 5) {
      setFeedback({ type: 'err', text: 'Please write a short message.' });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          org: org.trim(),
          topic,
          message: message.trim(),
          website,
        }),
      });
      const json = await res.json().catch(() => null);
      if (res.ok && json?.ok) {
        const subject = encodeURIComponent(`[TRIDAR ${json.ref}] ${topic} request from ${name.trim()}`);
        const body = encodeURIComponent(
          `Name: ${name.trim()}\nEmail: ${email.trim()}\nOrganisation: ${org.trim() || 'Not provided'}\nTopic: ${topic}\nReference: ${json.ref}\n\n${message.trim()}`
        );
        if (json.emailed) {
          setFeedback({
            type: 'ok',
            text: `Sent! Reference ${json.ref} has been emailed to the TRIDAR team.`,
          });
        } else {
          setFeedback({
            type: 'ok',
            text: `Saved! Reference ${json.ref}. Automated email is not configured on the server yet—you can also send it directly below.`,
            mailtoHref: `mailto:${meta.email}?subject=${subject}&body=${body}`,
          });
        }
        setName('');
        setEmail('');
        setOrg('');
        setMessage('');
      } else {
        setFeedback({
          type: 'err',
          text: json?.error || 'Could not save request right now.',
        });
      }
    } catch {
      setFeedback({
        type: 'err',
        text: `Backend offline. Email ${meta.email} directly.`,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-enter space-y-10 pb-8">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/92 dark:bg-[#0b0f17]/92 p-7 sm:p-10">
        <p className="font-mono-data text-xs text-[#ea580c] dark:text-[#ff5c1b]">
          Door 08 · TRIDAR team &amp; contact
        </p>
        <h1 className="mt-2 text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.06] max-w-3xl">
          Built together as one team. Book a demo or pilot audit.
        </h1>
        <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
          Developed at the {meta.org}, Ahmedabad with structural review advisors from Geo Dynamics.
        </p>
      </div>

      {/* Equal 4-member team grid; personal contact links shown ONLY on member.links === true */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {team.map((member) => (
          <div
            key={member.name}
            className="flex flex-col rounded-xl border border-slate-200 dark:border-slate-800 bg-white/92 dark:bg-[#0b0f17]/92 p-6"
          >
            <div className="h-11 w-11 rounded-lg bg-[#ff5c1b] text-white font-display text-lg font-bold grid place-items-center mb-4">
              {member.name[0]}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">{member.role}</p>
            <h2 className="mt-1 text-xl font-semibold text-slate-900 dark:text-white">
              {member.name}
            </h2>
            <p className="font-mono-data text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {member.id}
            </p>
            <p className="mt-3 text-sm text-slate-600 dark:text-slate-400 leading-relaxed flex-1">
              {member.d}
            </p>
            {member.links && (
              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-3 text-xs font-medium">
                <a
                  href={meta.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-sky-600 dark:text-sky-400 hover:underline"
                >
                  LinkedIn <ExternalLink className="h-3 w-3" />
                </a>
                <span className="inline-flex items-center gap-1.5">
                  <a
                    href={meta.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-slate-700 dark:text-slate-300 hover:underline"
                  >
                    GitHub <ExternalLink className="h-3 w-3" />
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyGithub}
                    title="Copy link"
                    aria-label="Copy GitHub link"
                    className="inline-flex items-center justify-center rounded p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                  >
                    {copiedLink ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                  </button>
                </span>
                <a
                  href={`mailto:${meta.email}`}
                  className="inline-flex items-center gap-1 text-[#ea580c] dark:text-[#ff5c1b] hover:underline"
                >
                  Email <Mail className="h-3 w-3" />
                </a>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Mentors bar */}
      <div className="grid gap-4 md:grid-cols-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/92 dark:bg-[#0b0f17]/92 p-5 text-sm">
        <div>
          <span className="font-semibold text-slate-900 dark:text-white">Faculty mentor: </span>
          <span className="text-slate-600 dark:text-slate-400">{mentors.faculty}</span>
        </div>
        <div>
          <span className="font-semibold text-slate-900 dark:text-white">Structural sign-off advisors: </span>
          <span className="text-slate-600 dark:text-slate-400">{mentors.advisors}</span>
        </div>
      </div>

      {/* Collapsible Pre-Flight Checklist teaser (Build Guide Ch. 18) */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/92 dark:bg-[#0b0f17]/92 overflow-hidden">
        <button
          type="button"
          onClick={() => setShowChecklist((s) => !s)}
          aria-expanded={showChecklist}
          className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left cursor-pointer"
        >
          <div>
            <p className="font-mono-data text-[11px] text-[#ea580c] dark:text-[#ff5c1b]">
              Build Guide Ch. 18 · Interactive teaser
            </p>
            <p className="text-base font-semibold text-slate-900 dark:text-white">
              Site pre-flight checklist ({checked.filter(Boolean).length} / {PREFLIGHT_CHECKS.length} ticked)
            </p>
          </div>
          <ChevronDown
            className={`h-4 w-4 text-slate-400 transition-transform ${showChecklist ? 'rotate-180 text-[#ff5c1b]' : ''}`}
          />
        </button>
        {showChecklist && (
          <div className="border-t border-slate-200 dark:border-slate-800 px-6 py-4 grid gap-2.5 sm:grid-cols-2 text-xs">
            {PREFLIGHT_CHECKS.map((item, idx) => (
              <label
                key={item}
                className="flex items-start gap-2.5 rounded-lg bg-slate-50 dark:bg-slate-900/60 p-3 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={checked[idx]}
                  onChange={() => toggleCheck(idx)}
                  className="mt-0.5 accent-[#ff5c1b]"
                />
                <span className={checked[idx] ? 'line-through text-slate-400' : 'text-slate-700 dark:text-slate-200'}>
                  {item}
                </span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Contact / Booking form */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/92 dark:bg-[#0b0f17]/92 p-6 sm:p-10">
        <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              Send a demo, pilot audit, or partnership request
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Saved directly to the backend with a unique reference number.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenAdmin}
            className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white underline underline-offset-4 cursor-pointer"
          >
            Admin inquiries inbox
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="t-name" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">Name</label>
              <input id="t-name" type="text" required maxLength={80} value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400" />
            </div>
            <div>
              <label htmlFor="t-email" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">Email</label>
              <input id="t-email" type="email" required maxLength={200} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@organization.com" className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400" />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="t-org" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">Organisation</label>
              <input id="t-org" type="text" maxLength={100} value={org} onChange={(e) => setOrg(e.target.value)} placeholder="Company or institute" className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400" />
            </div>
            <div>
              <label htmlFor="t-topic" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">Topic</label>
              <select id="t-topic" value={topic} onChange={(e) => setTopic(e.target.value)} className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100">
                {TOPICS.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="t-msg" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">Message</label>
            <textarea id="t-msg" required rows={4} maxLength={1000} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Tell us about your structure, timeline, or partnership idea." className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 resize-y" />
          </div>

          <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" value={website} onChange={(e) => setWebsite(e.target.value)} className="sr-only" />

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <button type="submit" disabled={submitting} className="rounded-lg bg-[#ff5c1b] hover:bg-[#e54e10] disabled:opacity-50 px-6 py-2.5 text-sm font-semibold text-white transition-colors cursor-pointer">
              {submitting ? 'Sending...' : 'Send request'}
            </button>
            {feedback && (
              <div role="status" className={`flex flex-wrap items-center gap-3 text-xs font-medium ${feedback.type === 'ok' ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                <span>{feedback.text}</span>
                {feedback.mailtoHref && (
                  <a
                    href={feedback.mailtoHref}
                    className="underline underline-offset-4 text-[#ea580c] dark:text-[#ff5c1b] hover:opacity-80 whitespace-nowrap"
                  >
                    Open email app
                  </a>
                )}
              </div>
            )}
          </div>
        </form>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <button
          type="button"
          onClick={() => onSelectDoor(7)}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 px-5 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Door 07
        </button>
        <button
          type="button"
          onClick={() => onSelectDoor(1)}
          className="inline-flex items-center gap-2 rounded-lg bg-[#ff5c1b] hover:bg-[#e54e10] px-6 py-3 text-sm font-semibold text-white transition-colors cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" />
          Back to Door 01
        </button>
      </div>
    </div>
  );
};
