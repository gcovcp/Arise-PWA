import { useState, type ReactNode } from 'react';
import { Activity, Database, ShieldCheck, Terminal } from 'lucide-react';
import type { AppSectionId, NavItemConfig } from '../types';
import { SystemDataModal } from './SystemDataModal';
import { SystemStatusIndicator } from './SystemStatusIndicator';

const NAV_ITEMS: (NavItemConfig & { icon: typeof Terminal })[] = [
  {
    id: 'protocols',
    label: 'Protocols',
    code: 'MOD-01',
    description: 'Daily habits & execution',
    icon: Terminal,
  },
  {
    id: 'self-esteem',
    label: 'Self-Esteem',
    code: 'MOD-02',
    description: 'Wins, proof & reflections',
    icon: ShieldCheck,
  },
];

export interface AppShellProps {
  activeSection: AppSectionId;
  onSelectSection: (section: AppSectionId) => void;
  /**
   * Hides the mobile top bar and bottom navigation bar during full-screen
   * sub-flows (e.g., `AddProtocolView` / `AddEvidenceView`) for a distraction-free mobile feel.
   */
  hideMobileNavigation?: boolean;
  children: ReactNode;
}

export function AppShell({
  activeSection,
  onSelectSection,
  hideMobileNavigation = false,
  children,
}: AppShellProps) {
  const [isDataModalOpen, setIsDataModalOpen] = useState(false);

  const ambientGlowClass =
    activeSection === 'self-esteem'
      ? 'ambient-glow-self-esteem'
      : 'ambient-glow-protocols';

  return (
    <div className="system-grid-bg relative flex min-h-dvh flex-col bg-system-bg text-slate-100 md:flex-row">
      {/* Desktop Sidebar Navigation */}
      <aside
        aria-label="System Sidebar"
        className="hidden md:sticky md:top-0 md:z-20 md:flex md:h-dvh md:w-64 md:shrink-0 md:flex-col md:border-r md:border-white/[0.08] md:bg-[#0F131F]/85 md:backdrop-blur-md lg:w-72"
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-md border border-system-primary/40 bg-system-bg shadow-[0_0_16px_rgba(0,229,255,0.16)]">
              <Activity
                className="h-4 w-4 text-system-primary"
                aria-hidden="true"
              />
            </div>
            <div>
              <div className="font-mono text-base font-bold tracking-[0.2em] text-slate-100">
                ARISE
              </div>
              <div className="font-mono text-[10px] tracking-[0.16em] text-system-primary/80 uppercase">
                SYSTEM // OS V2.4
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsDataModalOpen(true)}
            aria-label="Open System Data backup and restore"
            title="SYSTEM // DATA"
            className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-transparent text-slate-400 transition-colors hover:border-white/[0.08] hover:bg-system-bg/80 hover:text-system-primary active:scale-95"
          >
            <Database className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav
          aria-label="Primary Navigation"
          className="flex-1 space-y-1.5 px-3 py-5"
        >
          <div className="mb-2 px-3 font-mono text-[10px] font-medium tracking-[0.2em] text-slate-500 uppercase">
            MODULES
          </div>

          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSection(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`group relative flex w-full cursor-pointer items-center gap-3 rounded-lg border px-3.5 py-3 text-left transition-all duration-200 ${
                  isActive
                    ? 'border-system-primary/35 bg-system-primary/10 text-slate-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_0_20px_rgba(0,229,255,0.08)]'
                    : 'border-transparent text-slate-400 hover:border-white/[0.08] hover:bg-system-bg/50 hover:text-slate-200'
                }`}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-2 left-0 w-0.5 rounded-r bg-cyan-400 shadow-[0_0_8px_#00E5FF]"
                  />
                )}
                <Icon
                  aria-hidden="true"
                  className={`h-4 w-4 shrink-0 transition-colors ${
                    isActive
                      ? 'text-system-primary'
                      : 'text-slate-500 group-hover:text-slate-300'
                  }`}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold tracking-wider uppercase">
                      {item.label}
                    </span>
                    <span
                      className={`font-mono text-[10px] ${
                        isActive ? 'text-system-primary/80' : 'text-slate-600'
                      }`}
                    >
                      {item.code}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate font-sans text-xs text-slate-500">
                    {item.description}
                  </p>
                </div>
              </button>
            );
          })}
        </nav>

        {/* Sidebar Telemetry Footer */}
        <div className="border-t border-white/[0.08] px-5 py-4">
          <div className="flex flex-col gap-2">
            <span className="font-mono text-[10px] tracking-[0.16em] text-slate-500 uppercase">
              TELEMETRY
            </span>
            <div>
              <SystemStatusIndicator />
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Top Header (hidden during full-screen mobile views) */}
      {!hideMobileNavigation && (
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-white/[0.08] bg-[#0A0A0F]/85 pr-2 pl-4 backdrop-blur-md md:hidden">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded border border-system-primary/40 bg-system-surface shadow-[0_0_12px_rgba(0,229,255,0.16)]">
              <Activity
                className="h-3.5 w-3.5 text-system-primary"
                aria-hidden="true"
              />
            </div>
            <span className="font-mono text-sm font-bold tracking-[0.22em] text-slate-100">
              ARISE
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <SystemStatusIndicator compact />
            <button
              type="button"
              onClick={() => setIsDataModalOpen(true)}
              aria-label="Open System Data backup and restore"
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-system-surface hover:text-system-primary active:scale-95"
            >
              <Database className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </header>
      )}

      {/* Main Content Area with Section-Aware Ambient Top Glow */}
      <div className="relative flex flex-1 flex-col">
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 top-0 h-[420px] transition-all duration-500 ${ambientGlowClass}`}
        />

        <main
          className={
            hideMobileNavigation
              ? 'relative z-10 mx-auto w-full max-w-4xl flex-1 p-0 md:px-10 md:py-10'
              : 'relative z-10 mx-auto w-full max-w-4xl flex-1 px-4 pt-6 pb-24 sm:px-6 md:px-10 md:py-10'
          }
        >
          {children}
        </main>
      </div>

      {/* Mobile Minimal Bottom Navigation Bar (hidden during full-screen mobile views) */}
      {!hideMobileNavigation && (
        <nav
          aria-label="Mobile Navigation"
          className="fixed inset-x-0 bottom-0 z-40 border-t border-white/[0.08] bg-[#0F131F]/90 pb-[env(safe-area-inset-bottom)] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] backdrop-blur-md md:hidden"
        >
          <div className="mx-auto grid h-16 max-w-md grid-cols-2">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectSection(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative flex cursor-pointer flex-col items-center justify-center gap-1 transition-colors duration-200 ${
                    isActive
                      ? 'bg-cyan-400/[0.04] text-system-primary'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {isActive && (
                    <>
                      <span
                        aria-hidden="true"
                        className="absolute top-0 h-0.5 w-12 rounded-b bg-cyan-400 shadow-[0_0_10px_#00E5FF]"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute inset-y-3 left-0 w-0.5 rounded-r bg-cyan-400 shadow-[0_0_8px_#00E5FF]"
                      />
                    </>
                  )}
                  <Icon className="h-5 w-5" aria-hidden="true" />
                  <span className="font-mono text-[11px] font-medium tracking-wider uppercase">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      )}

      {/* System Data Backup & Restore Modal */}
      <SystemDataModal
        isOpen={isDataModalOpen}
        onClose={() => setIsDataModalOpen(false)}
      />
    </div>
  );
}
