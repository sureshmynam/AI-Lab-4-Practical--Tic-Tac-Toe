import React, { useState } from 'react';
import {
  BarChart3,
  BookOpen,
  CircleDot,
  GitBranch,
  Grid3X3,
  History,
  Layers,
  LayoutDashboard,
  Menu,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useArena } from '../context/ArenaContext';
import { PageId } from '../types/ai';

interface NavGroup {
  label: string;
  items: { id: PageId; label: string; icon: React.ComponentType<{ className?: string }> }[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Overview',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'config', label: 'Game Configuration', icon: SlidersHorizontal },
    ],
  },
  {
    label: 'Playable Games',
    items: [
      { id: 'tic-tac-toe', label: 'Tic-Tac-Toe', icon: Grid3X3 },
      { id: 'connect-four', label: 'Connect Four', icon: CircleDot },
      { id: 'nim', label: 'Nim Game', icon: Layers },
    ],
  },
  {
    label: 'Analysis & Study',
    items: [
      { id: 'explorer', label: 'Algorithm Explorer', icon: GitBranch },
      { id: 'analytics', label: 'Performance Analytics', icon: BarChart3 },
      { id: 'history', label: 'Game History', icon: History },
      { id: 'about', label: 'About Project', icon: BookOpen },
    ],
  },
];

const PAGE_TITLES: Record<PageId, string> = {
  dashboard: 'Dashboard',
  config: 'Game Configuration',
  'tic-tac-toe': 'Tic-Tac-Toe Arena',
  'connect-four': 'Connect Four Arena',
  nim: 'Nim Strategy Arena',
  explorer: 'Algorithm Explorer',
  analytics: 'Performance Analytics',
  history: 'Game History',
  about: 'About Project',
};

export function ArenaLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3 whitespace-nowrap shrink-0">
      <svg
        width="30"
        height="30"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect x="2" y="2" width="28" height="28" rx="6" fill="#111A2E" stroke="#6366F1" strokeWidth="1.5" />
        <path d="M16 7L9 15H23L16 7Z" fill="#06B6D4" />
        <path d="M9 19L16 25L23 19" stroke="#A855F7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="16" cy="17" r="2" fill="#10B981" />
      </svg>
      {!compact && (
        <span className="font-display text-base font-bold tracking-tight text-[#dee2f5]">
          AI Game Arena
        </span>
      )}
    </div>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  const { activePage, setActivePage } = useArena();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (id: PageId) => {
    setActivePage(id);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen lab-grid-bg text-[#dee2f5] flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-[#0b1120]/92 backdrop-blur-xl border-r border-indigo-500/20 z-30">
        <div className="h-16 px-5 flex items-center border-b border-indigo-500/15">
          <button
            type="button"
            onClick={() => handleNavClick('dashboard')}
            className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-md"
          >
            <ArenaLogo />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-6" aria-label="Main navigation">
          {NAV_GROUPS.map((group) => (
            <div key={group.label}>
              <p className="px-3 mb-2 text-xs font-medium text-slate-400">
                {group.label}
              </p>
              <ul className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activePage === item.id;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => handleNavClick(item.id)}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                          isActive
                            ? 'bg-cyan-500/12 text-cyan-300 border border-cyan-500/35 shadow-[0_0_16px_-4px_rgba(6,182,212,0.3)]'
                            : 'text-slate-300 hover:text-white hover:bg-slate-800/60 border border-transparent'
                        }`}
                      >
                        <Icon
                          className={`w-4 h-4 shrink-0 ${
                            isActive ? 'text-cyan-400' : 'text-slate-400'
                          }`}
                        />
                        <span className="truncate">{item.label}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="p-4 border-t border-indigo-500/15">
          <button
            type="button"
            onClick={() => handleNavClick('config')}
            className="w-full py-2.5 px-4 rounded-md bg-gradient-to-r from-indigo-500 to-cyan-500 text-slate-950 font-semibold text-sm hover:brightness-110 transition-all cursor-pointer whitespace-nowrap"
          >
            Configure Match
          </button>
        </div>
      </aside>

      {/* Mobile Header (compact <= 56px) */}
      <header className="lg:hidden sticky top-0 z-40 h-14 px-4 flex items-center justify-between gap-4 bg-[#0b1120]/95 backdrop-blur-xl border-b border-indigo-500/20">
        <button
          type="button"
          onClick={() => handleNavClick('dashboard')}
          className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded"
        >
          <ArenaLogo />
        </button>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => handleNavClick('config')}
            className="px-3 py-1.5 rounded text-xs font-semibold bg-cyan-500 text-slate-950 whitespace-nowrap shrink-0"
          >
            Play
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="p-2 rounded-md text-slate-200 hover:bg-slate-800/80 border border-indigo-500/20"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Slide-Over Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-30 top-14 bg-[#080d1a]/95 backdrop-blur-xl overflow-y-auto p-4">
          <nav className="space-y-5" aria-label="Mobile navigation">
            {NAV_GROUPS.map((group) => (
              <div key={group.label}>
                <p className="px-2 mb-2 text-xs font-medium text-slate-400">
                  {group.label}
                </p>
                <div className="grid grid-cols-1 gap-1.5">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const isActive = activePage === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleNavClick(item.id)}
                        className={`flex items-center gap-3 px-3 py-3 rounded-md text-sm font-medium whitespace-nowrap ${
                          isActive
                            ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/40'
                            : 'text-slate-200 bg-slate-900/60 border border-indigo-500/15'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0 text-cyan-400" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Desktop Top Context Bar */}
        <div className="hidden lg:flex h-16 px-8 items-center justify-between gap-8 border-b border-indigo-500/15 bg-[#0b1120]/60 backdrop-blur-md sticky top-0 z-20">
          <div className="flex items-center gap-2 text-sm text-slate-400 whitespace-nowrap">
            <span>AI Game Arena</span>
            <span aria-hidden="true">/</span>
            <span className="text-[#dee2f5] font-medium">{PAGE_TITLES[activePage]}</span>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={() => handleNavClick('explorer')}
              className="text-sm text-slate-300 hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Tree Explorer
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('analytics')}
              className="text-sm text-slate-300 hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Analytics
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('config')}
              className="px-4 py-2 rounded-md text-xs font-semibold bg-indigo-500 hover:bg-indigo-400 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Start New Match
            </button>
          </div>
        </div>

        <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
