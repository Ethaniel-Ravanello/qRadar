import React from 'react';
import { ShieldCheck, RotateCcw, Users, AlertTriangle } from 'lucide-react';
import { latestSyncIso } from '../../data/jiraData';

interface BottomControlsProps {
  squadCount: number;
  memberCount: number;
  blockerCount: number;
  onResetView: () => void;
  onOpenSquadModal?: () => void;
}

export const BottomControls: React.FC<BottomControlsProps> = ({
  squadCount,
  memberCount,
  blockerCount,
  onResetView,
  onOpenSquadModal,
}) => {
  const syncLabel = latestSyncIso
    ? `JIRA SYNC ${new Date(latestSyncIso).toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
      })}`
    : 'TEMPLATE DATA';

  return (
    <footer className="fixed bottom-4 left-6 right-6 z-20 pointer-events-none flex items-center justify-between gap-2 font-mono text-[10px]">
      {/* Left: Live Floor Telemetry Chips */}
      <div className="flex items-center gap-2 bg-[#0e111a]/85 backdrop-blur-xl px-3 py-1.5 rounded-xl border border-slate-800/80 shadow-2xl pointer-events-auto text-slate-400">
        <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span>{syncLabel}</span>
        </div>
        <span className="text-slate-700">•</span>
        <div className="flex items-center gap-1 text-slate-300">
          <Users className="w-3 h-3 text-sky-400" aria-hidden="true" />
          <span>
            {squadCount} SQUAD · {memberCount} ORANG
          </span>
        </div>
        {blockerCount > 0 && (
          <>
            <span className="text-slate-700">•</span>
            <div className="flex items-center gap-1 text-red-400 font-bold">
              <AlertTriangle className="w-3 h-3" aria-hidden="true" />
              <span>{blockerCount} BLOCKER</span>
            </div>
          </>
        )}
      </div>

      {/* Right: Reset View + Quick Governance Trigger */}
      <div className="flex items-center gap-2 pointer-events-auto">
        <button
          type="button"
          onClick={onResetView}
          title="Reset View: tampilkan semua squad & recenter kamera"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700/80 shadow-2xl font-bold tracking-wider transition backdrop-blur-xl group cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5 text-amber-400 group-hover:-rotate-90 transition-transform" aria-hidden="true" />
          <span>RESET VIEW</span>
        </button>

        {onOpenSquadModal && (
          <button
            type="button"
            onClick={onOpenSquadModal}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700/80 shadow-2xl font-bold tracking-wider transition backdrop-blur-xl group cursor-pointer"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-sky-400 group-hover:rotate-12 transition-transform" aria-hidden="true" />
            <span>SIGN-OFF MATRIX</span>
          </button>
        )}
      </div>
    </footer>
  );
};
