import React from 'react';
import { Award, CheckCircle2, Cpu, Radio, ShieldCheck, Layers } from 'lucide-react';

const TRUST_ITEMS = [
  {
    icon: Award,
    label: 'Incubation Centre',
    value: 'Nirma University, Ahmedabad',
  },
  {
    icon: ShieldCheck,
    label: 'Regulatory Class',
    value: 'DGCA Small · Drone Rules 2021',
  },
  {
    icon: CheckCircle2,
    label: 'SITL Safety Suite',
    value: '31 / 34 Checks Passed',
  },
  {
    icon: Cpu,
    label: 'Flight Stack',
    value: 'ArduCopter 4.7 · Pixhawk 6C Mini',
  },
  {
    icon: Layers,
    label: 'Companion Compute',
    value: 'ROS 2 Jazzy · Ubuntu 24.04',
  },
  {
    icon: Radio,
    label: 'Clock Discipline',
    value: 'GNSS Epoch · <= 1 ms Sync',
  },
];

export const TrustStrip: React.FC = () => {
  return (
    <section
      aria-label="Platform verification and institutional standards"
      className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white/80 dark:bg-[#080d18]/90 px-5 py-4 sm:px-7"
    >
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-x-5 gap-y-4">
        {TRUST_ITEMS.map(({ icon: Icon, label, value }) => (
          <div key={label} className="flex items-start gap-2.5 min-w-0">
            <Icon className="h-4 w-4 shrink-0 text-sky-700 dark:text-sky-400 mt-0.5" />
            <div className="min-w-0">
              <p className="font-mono-data text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 truncate">
                {label}
              </p>
              <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                {value}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
