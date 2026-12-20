import { useCallback, useEffect, useState } from 'react';
import type { ProjectData, TelemetrySample } from './types';
import { DEFAULT_PROJECT_DATA } from './data/defaultData';
import { AmbientBackground } from './components/AmbientBackground';
import { DoorGate } from './components/DoorGate';
import { DoorTransition } from './components/DoorTransition';
import { CookieConsent } from './components/CookieConsent';
import { DoorDock, DOORS } from './components/DoorDock';
import { Header } from './components/Header';
import { AdminInquiriesModal } from './components/AdminInquiriesModal';
import { HomePage } from './components/pages/HomePage';
import { SimVideoPage } from './components/pages/SimVideoPage';
import { HardwarePage } from './components/pages/HardwarePage';
import { SyncPage } from './components/pages/SyncPage';
import { BudgetMarketPage } from './components/pages/BudgetMarketPage';
import { DroneMechanismPage } from './components/pages/DroneMechanismPage';
import { CadDrawingsPage } from './components/pages/CadDrawingsPage';
import { TeamPage } from './components/pages/TeamPage';

export default function App() {
  const [data, setData] = useState<ProjectData>(DEFAULT_PROJECT_DATA);
  const [dark, setDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('tridar-theme');
      return saved ? saved === 'dark' : true; // Default to sleek obsidian Gen-Z dark mode
    } catch {
      return true;
    }
  });
  const [currentDoor, setCurrentDoor] = useState<number>(() => {
    const match = window.location.hash.match(/^#door-([1-8])$/);
    return match ? Number(match[1]) : 1;
  });
  const [gateOpen, setGateOpen] = useState<boolean>(() => {
    // Show the entrance door by default on first visit unless deep-linked to a specific door
    return !window.location.hash.match(/^#door-([1-8])$/);
  });
  const [transition, setTransition] = useState<{ active: boolean; num: number; title: string }>({
    active: false,
    num: 1,
    title: DOORS[0].title,
  });
  const [cookieChoice, setCookieChoice] = useState<'accepted' | 'declined' | null>(() => {
    try {
      const saved = localStorage.getItem('tridar-cookies');
      return saved === 'accepted' || saved === 'declined' ? saved : null;
    } catch {
      return null;
    }
  });
  const [apiOnline, setApiOnline] = useState<boolean | null>(null);
  const [telemetry, setTelemetry] = useState<TelemetrySample | null>(null);
  const [streamStatus, setStreamStatus] = useState<'live' | 'local'>('local');
  const [adminOpen, setAdminOpen] = useState(false);

  // Sync Tailwind v4 dark class
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    if (cookieChoice === 'accepted') {
      try {
        localStorage.setItem('tridar-theme', dark ? 'dark' : 'light');
      } catch {
        // ignore storage errors
      }
    }
  }, [dark, cookieChoice]);

  // Real backend health check + project data hydration
  useEffect(() => {
    let cancelled = false;
    fetch('/api/health')
      .then((r) => (r.ok ? r.json() : null))
      .then((h) => {
        if (!cancelled) setApiOnline(Boolean(h?.ok));
        if (h?.ok) {
          return fetch('/api/project').then((pr) => (pr.ok ? pr.json() : null));
        }
        return null;
      })
      .then((proj: ProjectData | null) => {
        if (!cancelled && proj?.meta?.name && Array.isArray(proj.components)) {
          setData(proj);
        }
      })
      .catch(() => {
        if (!cancelled) setApiOnline(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Connect live SSE telemetry stream with seamless local simulation fallback
  useEffect(() => {
    let localTimer: number | undefined;
    let source: EventSource | null = null;
    const startLocal = () => {
      if (localTimer) return;
      setStreamStatus('local');
      const startTime = Date.now();
      const tick = () => {
        const s = (Date.now() - startTime) / 1000;
        const j = (a: number) => (Math.random() - 0.5) * a;
        setTelemetry({
          t: Date.now(),
          alt: Number((14.2 + Math.sin(s * 0.8) * 0.3).toFixed(2)),
          sats: 19 + Math.round(Math.sin(s * 0.21) * 2),
          pps: 'LOCK',
          thermalC: Number((31.5 + Math.sin(s * 0.35) * 2.2 + j(0.2)).toFixed(1)),
          lidarPps: Math.round(64000 + j(600)),
          driftPpb: Number((Math.abs(Math.sin(s * 0.17)) * 4 + 0.5).toFixed(1)),
          simulated: true,
        });
      };
      tick();
      localTimer = window.setInterval(tick, 1000);
    };

    try {
      source = new EventSource('/api/telemetry');
      source.onopen = () => setStreamStatus('live');
      source.onmessage = (event) => {
        try {
          setTelemetry(JSON.parse(event.data));
          setStreamStatus('live');
        } catch {
          // ignore malformed tick
        }
      };
      source.onerror = () => {
        source?.close();
        source = null;
        startLocal();
      };
    } catch {
      startLocal();
    }

    return () => {
      source?.close();
      if (localTimer) window.clearInterval(localTimer);
    };
  }, []);

  const selectDoor = useCallback(
    (num: number) => {
      if (num < 1 || num > 8 || num === currentDoor || transition.active) return;
      const targetMeta = DOORS.find((d) => d.num === num) || DOORS[0];
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (reduceMotion) {
        setCurrentDoor(num);
        window.history.replaceState(null, '', `#door-${num}`);
        window.scrollTo({ top: 0, behavior: 'auto' });
        return;
      }

      setTransition({ active: true, num, title: targetMeta.title });
      window.setTimeout(() => {
        setCurrentDoor(num);
        window.history.replaceState(null, '', `#door-${num}`);
        window.scrollTo({ top: 0, behavior: 'auto' });
      }, 390);
      window.setTimeout(() => {
        setTransition((t) => ({ ...t, active: false }));
      }, 740);
    },
    [currentDoor, transition.active]
  );

  // Keyboard shortcuts: 1-8 and ArrowLeft / ArrowRight when inside the hangar
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (gateOpen || adminOpen) return;
      const tag = (document.activeElement?.tagName || '').toUpperCase();
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag) || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'ArrowRight') selectDoor(currentDoor + 1);
      else if (e.key === 'ArrowLeft') selectDoor(currentDoor - 1);
      else if (/^[1-8]$/.test(e.key)) selectDoor(Number(e.key));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [gateOpen, adminOpen, currentDoor, selectDoor]);

  const handleCookieAccept = () => {
    setCookieChoice('accepted');
    try {
      localStorage.setItem('tridar-cookies', 'accepted');
      localStorage.setItem('tridar-theme', dark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  };

  const handleCookieDecline = () => {
    setCookieChoice('declined');
    try {
      localStorage.removeItem('tridar-theme');
      localStorage.setItem('tridar-cookies', 'declined');
    } catch {
      // ignore
    }
  };

  return (
    <div className="relative min-h-screen flex flex-col">
      <AmbientBackground dark={dark} />

      <DoorGate
        open={gateOpen}
        apiOnline={apiOnline}
        onEnter={() => setGateOpen(false)}
      />

      <DoorTransition
        active={transition.active}
        doorNumber={transition.num}
        doorTitle={transition.title}
      />

      <div className="relative z-10 flex min-h-screen flex-col">
        <Header currentDoor={currentDoor} onSelectDoor={selectDoor} />

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 sm:px-6 lg:px-8 pt-8 pb-28">
          {currentDoor === 1 && (
            <HomePage data={data} dark={dark} onSelectDoor={selectDoor} />
          )}
          {currentDoor === 2 && (
            <SimVideoPage
              dark={dark}
              videos={data.demoVideos}
              faults={data.faults}
              telemetry={telemetry}
              streamStatus={streamStatus}
              onSelectDoor={selectDoor}
            />
          )}
          {currentDoor === 3 && (
            <HardwarePage
              components={data.components}
              variantRules={data.variantRules}
              onSelectDoor={selectDoor}
            />
          )}
          {currentDoor === 4 && (
            <SyncPage
              fusionSteps={data.fusionSteps}
              testLadder={data.testLadder}
              onSelectDoor={selectDoor}
            />
          )}
          {currentDoor === 5 && (
            <BudgetMarketPage data={data} onSelectDoor={selectDoor} />
          )}
          {currentDoor === 6 && (
            <DroneMechanismPage dark={dark} onSelectDoor={selectDoor} />
          )}
          {currentDoor === 7 && (
            <CadDrawingsPage onSelectDoor={selectDoor} />
          )}
          {currentDoor === 8 && (
            <TeamPage
              meta={data.meta}
              team={data.team}
              mentors={data.mentors}
              onSelectDoor={selectDoor}
              onOpenAdmin={() => setAdminOpen(true)}
            />
          )}
        </main>

        <footer className="border-t border-slate-200/80 dark:border-slate-800/80 bg-white/75 dark:bg-[#05070a]/75 backdrop-blur-md pb-24 pt-8">
          <div className="mx-auto max-w-7xl px-6 lg:px-8 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
            <div>
              <span className="font-display font-bold text-slate-900 dark:text-white mr-2">TRIDAR</span>
              <span>{data.meta.org} · {data.meta.location}</span>
            </div>
            <div className="flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => selectDoor(8)}
                className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
              >
                Team &amp; links (Door 08)
              </button>
              <button
                type="button"
                onClick={() => setCookieChoice(null)}
                className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
              >
                Cookie settings ({cookieChoice === 'accepted' ? 'Accepted' : cookieChoice === 'declined' ? 'Declined' : 'Choose'})
              </button>
              <button
                type="button"
                onClick={() => setAdminOpen(true)}
                className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
              >
                Admin
              </button>
            </div>
          </div>
        </footer>
      </div>

      <DoorDock
        currentDoor={currentDoor}
        dark={dark}
        onSelectDoor={selectDoor}
        onToggleTheme={() => setDark((d) => !d)}
        onLockDoor={() => setGateOpen(true)}
      />

      <CookieConsent
        visible={!gateOpen && cookieChoice === null}
        onAccept={handleCookieAccept}
        onDecline={handleCookieDecline}
      />

      <AdminInquiriesModal open={adminOpen} onClose={() => setAdminOpen(false)} />
    </div>
  );
}
