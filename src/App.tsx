import { useCallback, useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import type { ProjectData, TelemetrySample } from './types';
import { DEFAULT_PROJECT_DATA } from './data/defaultData';
import { AmbientBackground } from './components/AmbientBackground';
import { CookieConsent } from './components/CookieConsent';
import { HangarLoader } from './components/HangarLoader';
import { Header } from './components/Header';
import { HomePage } from './components/pages/HomePage';
import { MissionPage } from './components/pages/MissionPage';
import { TechnologyPage } from './components/pages/TechnologyPage';
import { EngineeringPage } from './components/pages/EngineeringPage';
import { SoftwarePage } from './components/pages/SoftwarePage';
import { DevelopmentPage } from './components/pages/DevelopmentPage';
import { ResourcesPage } from './components/pages/ResourcesPage';
import { TeamPage } from './components/pages/TeamPage';

export default function App() {
  const [data, setData] = useState<ProjectData>(DEFAULT_PROJECT_DATA);
  const [dark, setDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('tridar-theme');
      return saved ? saved === 'dark' : true;
    } catch {
      return true;
    }
  });
  const [currentSection, setCurrentSection] = useState<number>(() => {
    const match = window.location.hash.match(/^#(?:door|section)-([1-8])$/);
    return match ? Number(match[1]) : 1;
  });
  const [cookieChoice, setCookieChoice] = useState<'accepted' | 'declined' | null>(() => {
    try {
      const saved = localStorage.getItem('tridar-cookies');
      return saved === 'accepted' || saved === 'declined' ? saved : null;
    } catch {
      return null;
    }
  });
  const [telemetry, setTelemetry] = useState<TelemetrySample | null>(null);
  const [streamStatus, setStreamStatus] = useState<'live' | 'local'>('local');
  const [hangarEntered, setHangarEntered] = useState<boolean>(false);
  const [doorFlashKey, setDoorFlashKey] = useState<number>(0);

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

  useEffect(() => {
    let cancelled = false;
    fetch('/api/health')
      .then((r) => (r.ok ? r.json() : null))
      .then((h) => {
        if (h?.ok) {
          return fetch('/api/project').then((pr) => (pr.ok ? pr.json() : null));
        }
        return null;
      })
      .then((proj: ProjectData | null) => {
        if (!cancelled && proj?.meta?.name && Array.isArray(proj.components) && proj.missionContext) {
          setData(proj);
        }
      })
      .catch(() => {
        // Keep bundled sanitized Edition 2 project data when static/offline
      });
    return () => {
      cancelled = true;
    };
  }, []);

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

  const selectSection = useCallback((num: number) => {
    if (num < 1 || num > 8) return;
    setCurrentSection(num);
    setDoorFlashKey((k) => k + 1);
    window.history.replaceState(null, '', `#section-${num}`);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (document.activeElement?.tagName || '').toUpperCase();
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag) || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'ArrowRight' && currentSection < 8) selectSection(currentSection + 1);
      else if (e.key === 'ArrowLeft' && currentSection > 1) selectSection(currentSection - 1);
      else if (/^[1-8]$/.test(e.key)) selectSection(Number(e.key));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [currentSection, selectSection]);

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
      {!hangarEntered && (
        <HangarLoader onEntered={() => setHangarEntered(true)} />
      )}

      {/* Fast split-door opening reveal when switching sections */}
      {hangarEntered && doorFlashKey > 0 && (
        <div
          key={doorFlashKey}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-40 overflow-hidden"
        >
          <div className="absolute inset-y-0 left-0 w-1/2 border-r border-sky-400/35 bg-[#05080f]/92 page-door-left" />
          <div className="absolute inset-y-0 right-0 w-1/2 border-l border-sky-400/35 bg-[#05080f]/92 page-door-right" />
        </div>
      )}

      <AmbientBackground dark={dark} />

      <div className="relative z-10 flex min-h-screen flex-col">
        <Header
          currentDoor={currentSection}
          dark={dark}
          onToggleTheme={() => setDark((d) => !d)}
          onSelectDoor={selectSection}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 px-5 sm:px-6 lg:px-8 pt-8 sm:pt-10 pb-16">
          {currentSection === 1 && (
            <HomePage data={data} dark={dark} onSelectSection={selectSection} />
          )}
          {currentSection === 2 && (
            <MissionPage data={data} onSelectSection={selectSection} />
          )}
          {currentSection === 3 && (
            <TechnologyPage
              data={data}
              dark={dark}
              telemetry={telemetry}
              streamStatus={streamStatus}
              onSelectSection={selectSection}
            />
          )}
          {currentSection === 4 && (
            <EngineeringPage
              components={data.components}
              dark={dark}
              onSelectSection={selectSection}
            />
          )}
          {currentSection === 5 && (
            <SoftwarePage
              fusionSteps={data.fusionSteps}
              onSelectSection={selectSection}
            />
          )}
          {currentSection === 6 && (
            <DevelopmentPage
              roadmap={data.roadmap}
              testLadder={data.testLadder}
              videos={data.demoVideos}
              onSelectSection={selectSection}
            />
          )}
          {currentSection === 7 && (
            <ResourcesPage
              faq={data.faq}
              onSelectSection={selectSection}
            />
          )}
          {currentSection === 8 && (
            <TeamPage
              meta={data.meta}
              team={data.team}
              mentors={data.mentors}
              onSelectSection={selectSection}
            />
          )}
        </main>

        {/* Authoritative multi-column site footer */}
        <footer className="border-t border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#04070d]">
          <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8 py-14 space-y-12">
            <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
              {/* Brand column */}
              <div className="lg:col-span-5 space-y-4">
                <button
                  type="button"
                  onClick={() => selectSection(1)}
                  className="font-display text-2xl font-extrabold tracking-[0.06em] text-slate-900 dark:text-white cursor-pointer"
                >
                  TRIDAR
                </button>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-sm">
                  Multi-sensor structural inspection drone platform fusing 3D LiDAR, 12.3 MP RGB imaging, and radiometric thermal data on one GPS-locked clock.
                </p>
                <div className="flex flex-wrap items-center gap-3 text-xs font-mono-data text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1.5 text-sky-700 dark:text-sky-400 font-semibold">
                    <span className="h-1.5 w-1.5 rounded-full bg-sky-500 dark:bg-sky-400" />
                    {data.meta.status}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{data.meta.edition}</span>
                  <span aria-hidden="true">·</span>
                  <span>{data.meta.category}</span>
                </div>
              </div>

              {/* Platform navigation */}
              <div className="lg:col-span-2 space-y-3">
                <h3 className="font-mono-data text-[11px] font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                  Platform
                </h3>
                <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
                  {[
                    [1, '01 · Home'],
                    [2, '02 · Mission'],
                    [3, '03 · Technology'],
                    [4, '04 · Engineering'],
                  ].map(([num, label]) => (
                    <li key={num}>
                      <button
                        type="button"
                        onClick={() => selectSection(Number(num))}
                        className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
                      >
                        {label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Documentation navigation */}
              <div className="lg:col-span-2 space-y-3">
                <h3 className="font-mono-data text-[11px] font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                  Documentation
                </h3>
                <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
                  {[
                    [5, '05 · Software'],
                    [6, '06 · Development'],
                    [7, '07 · Resources'],
                    [8, '08 · Team'],
                  ].map(([num, label]) => (
                    <li key={num}>
                      <button
                        type="button"
                        onClick={() => selectSection(Number(num))}
                        className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
                      >
                        {label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Institution & Preferences */}
              <div className="lg:col-span-3 space-y-3">
                <h3 className="font-mono-data text-[11px] font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                  Institution &amp; Settings
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {data.meta.org}
                  <br />
                  {data.meta.location}
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setDark((d) => !d)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-white/[0.14] px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors cursor-pointer"
                  >
                    {dark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
                    <span>{dark ? 'Light Mode' : 'Dark Mode'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setCookieChoice(null)}
                    className="rounded-lg border border-slate-300 dark:border-white/[0.14] px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors cursor-pointer"
                  >
                    Cookies
                  </button>
                  <button
                    type="button"
                    onClick={() => setHangarEntered(false)}
                    className="rounded-lg border border-slate-300 dark:border-white/[0.14] px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors cursor-pointer"
                  >
                    Hangar Door
                  </button>
                </div>
              </div>
            </div>

            {/* Bottom Legal & Copyright Strip */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-t border-slate-200 dark:border-white/[0.08] pt-6 text-xs text-slate-500 dark:text-slate-400">
              <p>© 2026 TRIDAR. All rights reserved.</p>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                <span>Research &amp; Engineering Documentation</span>
                <span aria-hidden="true" className="hidden sm:inline opacity-40">·</span>
                <span>DGCA Drone Rules 2021 (Small Category)</span>
                <span aria-hidden="true" className="hidden sm:inline opacity-40">·</span>
                <button
                  type="button"
                  onClick={() => selectSection(8)}
                  className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
                >
                  Contact Team
                </button>
              </div>
            </div>
          </div>
        </footer>
      </div>

      <CookieConsent
        visible={cookieChoice === null}
        onAccept={handleCookieAccept}
        onDecline={handleCookieDecline}
      />
    </div>
  );
}
