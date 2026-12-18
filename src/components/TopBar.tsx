import React from 'react';
import { ArrowLeft, MapPin, Plus } from 'lucide-react';

export type ActiveView = 'console' | 'postcodes' | 'assets' | 'history';

interface TopBarProps {
  activeView: ActiveView;
  onSelectView: (view: ActiveView) => void;
  onNewIntake: () => void;
  onBackToOverview: () => void;
  historyCount: number;
  engineModeLabel: string;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeView,
  onSelectView,
  onNewIntake,
  onBackToOverview,
  historyCount,
  engineModeLabel,
}) => {
  const navItems: Array<{ id: ActiveView; label: string }> = [
    { id: 'console', label: 'Dispatch Console' },
    { id: 'postcodes', label: 'Postcode Directory' },
    { id: 'assets', label: 'Responder Assets' },
    {
      id: 'history',
      label:
        historyCount > 0 ? `Incident History (${historyCount})` : 'Incident History',
    },
  ];

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBackToOverview}
            aria-label="Return to HELPME AI overview"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-[#0F172A] hover:bg-slate-100 rounded-md transition-surface whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Overview</span>
          </button>

          <span className="h-5 w-px bg-slate-200 shrink-0" aria-hidden="true" />

          <button
            type="button"
            onClick={() => onSelectView('console')}
            className="inline-flex items-center gap-2 text-base sm:text-lg font-bold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0"
          >
            <span
              aria-hidden="true"
              className="w-7 h-7 rounded-lg bg-[#0F172A] text-white flex items-center justify-center"
            >
              <MapPin className="w-4 h-4 text-[#DC2626]" />
            </span>
            <span>HELPME AI</span>
          </button>

          <span className="hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-100 text-[11px] font-mono text-slate-600 whitespace-nowrap shrink-0">
            <span
              className="w-1.5 h-1.5 rounded-full bg-[#059669]"
              aria-hidden="true"
            />
            {engineModeLabel}
          </span>
        </div>

        <nav
          aria-label="Command console navigation"
          className="hidden md:flex items-center gap-6"
        >
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onSelectView(item.id)}
                className={`relative py-5 text-sm font-medium transition-surface whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'text-[#1E3A8A] font-semibold'
                    : 'text-slate-600 hover:text-[#0F172A]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-0.5 bg-[#1E3A8A]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onNewIntake}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#1E3A8A] rounded-lg hover:bg-[#172E6E] active:scale-[0.98] transition-surface whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            New Intake
          </button>
        </div>
      </div>

      {/* Mobile navigation strip */}
      <nav
        aria-label="Mobile console navigation"
        className="flex md:hidden items-center gap-2 px-4 py-2 border-t border-slate-100 overflow-x-auto"
      >
        {navItems.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onSelectView(item.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-surface ${
                isActive
                  ? 'bg-[#1E3A8A] text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
