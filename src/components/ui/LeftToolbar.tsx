import React from 'react';
import {
  Home,
  AlertTriangle,
  Clock,
  ShieldCheck,
  Briefcase,
  Volume2,
  VolumeX,
} from 'lucide-react';

interface LeftToolbarProps {
  onResetView: () => void;
  filterMode: 'ALL' | 'BLOCKERS' | 'IDLE';
  onFilterChange: (mode: 'ALL' | 'BLOCKERS' | 'IDLE') => void;
  blockerCount: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  isPlaybookOpen: boolean;
  onTogglePlaybooks: () => void;
  onOpenSquadModal: () => void;
}

export const LeftToolbar: React.FC<LeftToolbarProps> = ({
  onResetView,
  filterMode,
  onFilterChange,
  blockerCount,
  soundEnabled,
  onToggleSound,
  isPlaybookOpen,
  onTogglePlaybooks,
  onOpenSquadModal,
}) => {
  return (
    <aside className="fixed top-6 left-6 z-30 pointer-events-auto flex flex-col items-center gap-2">
      <div
        role="toolbar"
        aria-orientation="vertical"
        aria-label="Kontrol tampilan lantai 3D"
        className="bg-[#0e111a]/90 backdrop-blur-xl border border-slate-800/80 p-1.5 rounded-2xl shadow-2xl flex flex-col items-center gap-2"
      >
        {/* 1. Reset Camera & Show All Squads */}
        <button
          type="button"
          onClick={onResetView}
          aria-label="Reset kamera ke tampilan semua squad"
          title="Overview Semua Squad (Reset View)"
          className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/80 transition cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        >
          <Home className="w-4 h-4" aria-hidden="true" />
        </button>

        {/* 2. Filter Blockers Only */}
        <button
          type="button"
          onClick={() => onFilterChange(filterMode === 'BLOCKERS' ? 'ALL' : 'BLOCKERS')}
          aria-pressed={filterMode === 'BLOCKERS'}
          aria-label="Filter anggota dengan blocker"
          title={filterMode === 'BLOCKERS' ? 'Tampilkan semua anggota' : `Filter Blocker (${blockerCount} aktif)`}
          className={`relative p-2 rounded-xl transition cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
            filterMode === 'BLOCKERS'
              ? 'bg-red-500/20 text-red-400 border border-red-500/40'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/80 border border-transparent'
          }`}
        >
          <AlertTriangle
            className={`w-4 h-4 ${blockerCount > 0 ? 'text-red-400' : ''}`}
            aria-hidden="true"
          />
          {blockerCount > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-red-500 text-[9px] font-mono font-bold text-white flex items-center justify-center">
              {blockerCount}
            </span>
          )}
        </button>

        {/* 3. Filter Standby / Idle Members */}
        <button
          type="button"
          onClick={() => onFilterChange(filterMode === 'IDLE' ? 'ALL' : 'IDLE')}
          aria-pressed={filterMode === 'IDLE'}
          aria-label="Filter anggota standby"
          title={filterMode === 'IDLE' ? 'Tampilkan semua anggota' : 'Filter Anggota Standby (Idle)'}
          className={`p-2 rounded-xl transition cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
            filterMode === 'IDLE'
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/80 border border-transparent'
          }`}
        >
          <Clock className="w-4 h-4" aria-hidden="true" />
        </button>

        {/* 4. Open Squad Governance & Sign-Off Matrix */}
        <button
          type="button"
          onClick={onOpenSquadModal}
          aria-label="Buka matriks governance dan sign-off rilis"
          title="Buka Governance & Sign-Off Matrix"
          className="p-2 rounded-xl text-slate-400 hover:text-sky-300 hover:bg-slate-800/80 transition cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        >
          <ShieldCheck className="w-4 h-4" aria-hidden="true" />
        </button>

        {/* 5. Toggle Headquarters Summary Sidebar */}
        <button
          type="button"
          onClick={onTogglePlaybooks}
          aria-pressed={isPlaybookOpen}
          aria-label="Toggle panel ringkasan Headquarters"
          title={isPlaybookOpen ? 'Tutup Panel Headquarters' : 'Buka Ringkasan Headquarters'}
          className={`p-2.5 rounded-xl transition shadow-lg cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
            isPlaybookOpen
              ? 'bg-amber-500/20 border border-amber-500/40 text-amber-400 hover:bg-amber-500/30'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/80 border border-transparent'
          }`}
        >
          <Briefcase className="w-4 h-4" aria-hidden="true" />
        </button>

        {/* 6. Sound Toggle */}
        <button
          type="button"
          onClick={onToggleSound}
          aria-pressed={soundEnabled}
          aria-label="Efek suara antarmuka"
          title={soundEnabled ? 'Matikan Suara' : 'Aktifkan Suara'}
          className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/80 transition cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        >
          {soundEnabled ? (
            <Volume2 className="w-4 h-4 text-sky-400" aria-hidden="true" />
          ) : (
            <VolumeX className="w-4 h-4 text-slate-600" aria-hidden="true" />
          )}
        </button>
      </div>
    </aside>
  );
};
