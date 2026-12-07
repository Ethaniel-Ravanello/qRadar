import React, { useMemo, useRef, useState } from 'react';
import {
  ShieldCheck,
  Activity,
  Calendar,
  AlertCircle,
  ChevronRight,
  ChevronLeft,
  Copy,
  Check,
  FileSpreadsheet,
  Users,
  Bug,
  Layers,
  FileCheck2,
  Sparkles,
} from 'lucide-react';
import type { Employee, Squad } from '../../types';

interface PlaybookSidebarProps {
  squads: Squad[];
  squad: Squad;
  isSquadFiltered: boolean;
  onSelectSquad: (squad: Squad) => void;
  onClearSquadFilter: () => void;
  onOpenSquadModal: () => void;
  onSelectEmployeeById: (empId: string) => void;
  isOpen: boolean;
  onToggleOpen: () => void;
}

type TabId = 'SUMMARY' | 'ALERTS' | 'PLAYBOOKS';

interface RunLog {
  id: string;
  time: string;
  title: string;
  scope: string;
  body: string;
}

const openDefectsOf = (s: Squad) => s.metrics.defects.p1 + s.metrics.defects.p2 + s.metrics.defects.p3;

const fallbackCopy = (text: string): boolean => {
  const prev = document.activeElement as HTMLElement | null;
  const field = Object.assign(document.createElement('textarea'), { value: text });
  field.setAttribute('readonly', '');
  field.style.cssText = 'position:fixed;inset-block-start:0;opacity:0';
  document.body.append(field);
  field.select();
  try {
    return document.execCommand('copy');
  } finally {
    field.remove();
    prev?.focus({ preventScroll: true });
  }
};

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return fallbackCopy(text);
  }
}

export const PlaybookSidebar: React.FC<PlaybookSidebarProps> = ({
  squads,
  squad,
  isSquadFiltered,
  onSelectSquad,
  onClearSquadFilter,
  onOpenSquadModal,
  onSelectEmployeeById,
  isOpen,
  onToggleOpen,
}) => {
  const [activeTab, setActiveTab] = useState<TabId>('SUMMARY');
  const [scopeOverride, setScopeOverride] = useState<'AUTO' | 'ALL' | 'SQUAD'>('AUTO');
  const [latestReport, setLatestReport] = useState<RunLog | null>(null);
  const [history, setHistory] = useState<RunLog[]>([]);
  const [copyFeedback, setCopyFeedback] = useState<{ key: string; msg: string } | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const lastAnnouncedRef = useRef<string>('');

  const showAllSquads = scopeOverride === 'ALL' ? true : scopeOverride === 'SQUAD' ? false : !isSquadFiltered;
  const targetSquads = useMemo(() => (showAllSquads ? squads : [squad]), [showAllSquads, squads, squad]);
  const scopeLabel = showAllSquads ? `Semua Squad (${squads.length})` : `Squad ${squad.alias}`;

  const summary = useMemo(() => {
    let storiesTotal = 0;
    let storiesDone = 0;
    let spTotal = 0;
    let spDone = 0;
    let subtasksTotal = 0;
    let subtasksDone = 0;
    let p1 = 0;
    let p2 = 0;
    let p3 = 0;
    let unlabeled = 0;
    let epicsTotal = 0;
    let epicsWithDoc = 0;
    let testCases = 0;
    const blockers: Array<{ emp: Employee; squad: Squad }> = [];
    let idleCount = 0;
    let totalMembers = 0;

    targetSquads.forEach((s) => {
      const m = s.metrics;
      storiesTotal += m.totalStories ?? 0;
      storiesDone += m.completedStories ?? 0;
      spTotal += m.totalStoryPoints;
      spDone += m.completedStoryPoints;
      subtasksTotal += m.totalSubtasks ?? 0;
      subtasksDone += m.completedSubtasks ?? 0;
      p1 += m.defects.p1;
      p2 += m.defects.p2;
      p3 += m.defects.p3;
      unlabeled += m.unlabeledDefects ?? 0;
      epicsTotal += m.epicsTotal ?? 0;
      epicsWithDoc += m.epicsWithConfluence ?? 0;
      testCases += m.totalTestCases ?? 0;
      s.members.forEach((emp) => {
        totalMembers += 1;
        if (emp.isBlocker) blockers.push({ emp, squad: s });
        if (emp.status === 'idle') idleCount += 1;
      });
    });

    const openDefects = p1 + p2 + p3;
    const subtaskPct = subtasksTotal > 0 ? Math.round((subtasksDone / subtasksTotal) * 100) : null;
    const spPct = spTotal > 0 ? Math.round((spDone / spTotal) * 100) : 0;
    const missingDocs = Math.max(0, epicsTotal - epicsWithDoc);

    return {
      storiesTotal,
      storiesDone,
      spTotal,
      spDone,
      spPct,
      subtasksTotal,
      subtasksDone,
      subtaskPct,
      openDefects,
      p1,
      p2,
      p3,
      unlabeled,
      epicsTotal,
      epicsWithDoc,
      missingDocs,
      testCases,
      blockers,
      idleCount,
      totalMembers,
    };
  }, [targetSquads]);

  const triggerCopy = async (key: string, text: string) => {
    const ok = await copyText(text);
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    let msg = ok ? 'Disalin!' : 'Gagal salin';
    if (msg === lastAnnouncedRef.current) msg += '\u00A0';
    lastAnnouncedRef.current = msg;
    setCopyFeedback({ key, msg });
    copyTimerRef.current = window.setTimeout(() => setCopyFeedback(null), 2200);
  };

  const buildDigestText = (kind: 'STANDUP' | 'HYGIENE' | 'CONFLUENCE' | 'WORKLOAD') => {
    const stamp = new Date().toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });

    if (kind === 'STANDUP') {
      const header = showAllSquads
        ? `📊 *BRI QLola HQ Briefing (${squads.length} Squad)* — ${stamp}`
        : `📊 *Daily Standup · Squad ${squad.alias}* (${squad.sprint}) — ${stamp}`;
      const progressLine =
        summary.subtaskPct !== null
          ? `• Sub-task: ${summary.subtasksDone}/${summary.subtasksTotal} selesai (${summary.subtaskPct}%)`
          : `• Story Points: ${summary.spDone}/${summary.spTotal} SP (${summary.spPct}%)`;
      const storyLine =
        summary.storiesTotal > 0
          ? `• Story: ${summary.storiesDone}/${summary.storiesTotal} Done (${summary.spDone}/${summary.spTotal} SP)`
          : `• Story Points: ${summary.spDone}/${summary.spTotal} SP (${summary.spPct}%)`;
      const defectLine = `• Open Defect: ${summary.openDefects} (${summary.p1} High/Crit, ${summary.p2} SIT/UAT, ${summary.unlabeled} tanpa label)`;
      const blockerLines =
        summary.blockers.length > 0
          ? [
              `• ⚠️ Blocker Aktif (${summary.blockers.length}):`,
              ...summary.blockers
                .slice(0, 6)
                .map(({ emp, squad: sq }) => `  - [${sq.alias}] ${emp.name} (${emp.role}): ${emp.speechBubble}`),
            ].join('\n')
          : '• ✅ Blocker: Tidak ada blocker kritis saat ini.';
      return [header, storyLine, progressLine, defectLine, blockerLines].join('\n');
    }

    if (kind === 'HYGIENE') {
      const rows = targetSquads
        .map((s) => ({
          alias: s.alias,
          open: openDefectsOf(s),
          p1: s.metrics.defects.p1,
          unlabeled: s.metrics.unlabeledDefects ?? 0,
        }))
        .filter((r) => r.open > 0)
        .sort((a, b) => b.open - a.open);
      return [
        `🐞 *Audit Defect & Hygiene QA (${scopeLabel})* — ${stamp}`,
        `• Total Open Defect: ${summary.openDefects} (${summary.p1} High/Crit)`,
        `• Defect Tanpa Label SIT/UAT: ${summary.unlabeled}`,
        rows.length
          ? rows.map((r) => `  - Squad ${r.alias}: ${r.open} open (${r.p1} High, ${r.unlabeled} no-label)`).join('\n')
          : '• Semua squad 0 open defect.',
      ].join('\n');
    }

    if (kind === 'CONFLUENCE') {
      const rows = targetSquads.map((s) => {
        const tot = s.metrics.epicsTotal ?? 0;
        const ok = s.metrics.epicsWithConfluence ?? 0;
        const tc = s.metrics.totalTestCases ?? 0;
        return `  - Squad ${s.alias}: ${ok}/${tot} epic terdokumentasi (${tc} TC) · Stage ${s.metrics.pipeline.stage}`;
      });
      return [
        `📑 *Kesiapan Dokumen QA Confluence (${scopeLabel})* — ${stamp}`,
        `• Cakupan Epic: ${summary.epicsWithDoc}/${summary.epicsTotal} epic memiliki halaman fase QA`,
        `• Total Test Case Terekam: ${summary.testCases} TC`,
        ...rows,
      ].join('\n');
    }

    // WORKLOAD
    return [
      `👥 *Distribusi Beban Kerja (${scopeLabel})* — ${stamp}`,
      `• Personil Terpantau: ${summary.totalMembers} orang`,
      `• Blocker / Overload: ${summary.blockers.length} orang`,
      `• Standby / Idle (siap bantu): ${summary.idleCount} orang`,
      ...(summary.blockers.length
        ? summary.blockers.slice(0, 5).map(({ emp, squad: sq }) => `  - Perlu bantuan: ${emp.name} (${sq.alias})`)
        : []),
    ].join('\n');
  };

  const runPlaybook = (title: string, kind: 'STANDUP' | 'HYGIENE' | 'CONFLUENCE' | 'WORKLOAD' | 'GOVERNANCE') => {
    if (kind === 'GOVERNANCE') {
      onOpenSquadModal();
      return;
    }
    const body = buildDigestText(kind);
    const time = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const entry: RunLog = {
      id: `${Date.now()}-${kind}`,
      time,
      title,
      scope: scopeLabel,
      body,
    };
    setLatestReport(entry);
    setHistory((prev) => [entry, ...prev].slice(0, 8));
  };

  const alertCount = summary.blockers.length + (summary.unlabeled > 0 ? 1 : 0) + (summary.missingDocs > 0 ? 1 : 0);

  return (
    <aside
      aria-label="Panel Headquarters dan Ringkasan Squad"
      className={`fixed top-0 right-0 h-full z-40 flex pointer-events-auto transition-transform duration-300 ease-in-out font-mono ${
        isOpen ? 'translate-x-0' : 'translate-x-[calc(100%-28px)]'
      }`}
    >
      {/* Collapse / Expand Handle */}
      <button
        type="button"
        onClick={onToggleOpen}
        aria-expanded={isOpen}
        className="w-7 h-36 self-center -mr-[1px] bg-[#121520]/95 hover:bg-[#1a1f30] border-y border-l border-slate-700/80 rounded-l-xl text-[10px] font-bold text-sky-400 flex flex-col items-center justify-center gap-2 cursor-pointer shadow-2xl transition group select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        title={isOpen ? 'Tutup Panel Headquarters' : 'Buka Ringkasan Headquarters'}
      >
        <span className="[writing-mode:vertical-rl] tracking-widest text-[9px] uppercase group-hover:text-white">
          {isOpen ? 'COLLAPSE HQ' : 'SUMMARY HQ'}
        </span>
        {isOpen ? (
          <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-white" aria-hidden="true" />
        ) : (
          <ChevronLeft className="w-3.5 h-3.5 text-slate-400 group-hover:text-white" aria-hidden="true" />
        )}
      </button>

      {/* Main Sidebar Panel */}
      <div className="w-84 sm:w-96 h-full bg-[#0b0e17]/95 border-l border-slate-800/80 backdrop-blur-2xl flex flex-col shadow-2xl text-slate-300">
        {/* Top Header + Scope Toggle */}
        <div className="p-4 border-b border-slate-800/80 shrink-0 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-xs font-black tracking-[0.2em] text-[#38bdf8] uppercase">HEADQUARTERS</h2>
              <p className="text-[11px] text-slate-400 font-sans mt-0.5">
                Executive summary, blocker radar & standup digest.
              </p>
            </div>
            <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 rounded-lg p-0.5 text-[10px]">
              <button
                type="button"
                onClick={() => {
                  setScopeOverride('ALL');
                  if (isSquadFiltered) onClearSquadFilter();
                }}
                aria-pressed={showAllSquads}
                className={`px-2 py-1 rounded-md font-bold transition cursor-pointer ${
                  showAllSquads ? 'bg-sky-500/20 text-sky-300' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                10 Squad
              </button>
              <button
                type="button"
                onClick={() => setScopeOverride('SQUAD')}
                aria-pressed={!showAllSquads}
                className={`px-2 py-1 rounded-md font-bold transition truncate max-w-[92px] cursor-pointer ${
                  !showAllSquads ? 'bg-sky-500/20 text-sky-300' : 'text-slate-400 hover:text-slate-200'
                }`}
                title={`Fokus ${squad.name}`}
              >
                {squad.alias}
              </button>
            </div>
          </div>

          {/* Accessible Tabs: SUMMARY | ALERTS | PLAYBOOKS */}
          <div
            role="tablist"
            aria-label="Menu Headquarters"
            className="flex items-center gap-1 bg-slate-900/90 p-1 rounded-xl border border-slate-800 text-[11px]"
          >
            {(['SUMMARY', 'ALERTS', 'PLAYBOOKS'] as const).map((t) => {
              const selected = activeTab === t;
              return (
                <button
                  key={t}
                  id={`hq-tab-${t}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls={`hq-panel-${t}`}
                  onClick={() => setActiveTab(t)}
                  className={`flex-1 py-1.5 rounded-lg text-center font-bold tracking-wider transition cursor-pointer flex items-center justify-center gap-1.5 ${
                    selected
                      ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40 shadow'
                      : 'text-slate-400 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  <span>{t}</span>
                  {t === 'ALERTS' && alertCount > 0 && (
                    <span className="px-1.5 py-px rounded-full text-[9px] bg-red-500/25 text-red-300 tabular-nums">
                      {alertCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Live polite region for clipboard feedback (kept outside buttons per a11y best practices) */}
        <span role="status" className="sr-only">
          {copyFeedback?.msg ?? ''}
        </span>

        {/* Tab Body */}
        <div
          id={`hq-panel-${activeTab}`}
          role="tabpanel"
          aria-labelledby={`hq-tab-${activeTab}`}
          className="flex-1 overflow-y-auto p-4 space-y-4 font-sans text-xs"
        >
          {activeTab === 'SUMMARY' && (
            <>
              {/* Active Scope Banner + Copy Summary CTA */}
              <div className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-sky-400">
                      {showAllSquads ? 'RINGKASAN LANTAI BRI' : `RINGKASAN SQUAD · ${squad.metrics.pipeline.stage}`}
                    </div>
                    <div className="text-sm font-bold text-white truncate mt-0.5">
                      {showAllSquads ? `${squads.length} Squad QLola (${summary.totalMembers} Personil)` : squad.name}
                    </div>
                    {!showAllSquads && (
                      <div className="text-[11px] text-slate-400 truncate mt-0.5">
                        {squad.sprint}
                        {squad.metrics.sprintDaysLeft != null && ` · ${squad.metrics.sprintDaysLeft} hari tersisa`}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => triggerCopy('summary-top', buildDigestText('STANDUP'))}
                    className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/40 text-sky-300 font-mono font-bold text-[10px] cursor-pointer transition"
                  >
                    {copyFeedback?.key === 'summary-top' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                        <span className="text-emerald-300">DISALIN</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>SALIN WA/TEAMS</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Progress Bar (Sub-task % when available, fallback SP %) */}
                {(() => {
                  const pct = summary.subtaskPct ?? summary.spPct;
                  return (
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] text-slate-400">
                        <span>{summary.subtaskPct !== null ? 'Penyelesaian Sub-task Sprint' : 'Progress Story Points'}</span>
                        <span className="font-mono font-bold text-slate-200 tabular-nums">{pct}%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-sky-500 to-emerald-400 transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* 4-KPI Grid */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 space-y-1">
                  <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase text-slate-400">
                    <Layers className="w-3.5 h-3.5 text-cyan-400" aria-hidden="true" />
                    <span>Story & SP</span>
                  </div>
                  <div className="text-lg font-bold text-white tabular-nums">
                    {summary.storiesTotal > 0 ? `${summary.storiesDone}/${summary.storiesTotal}` : `${summary.spDone}/${summary.spTotal}`}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate">
                    {summary.spDone}/{summary.spTotal} SP selesai
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 space-y-1">
                  <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase text-slate-400">
                    <Bug className="w-3.5 h-3.5 text-red-400" aria-hidden="true" />
                    <span>Open Defect</span>
                  </div>
                  <div className="text-lg font-bold text-white tabular-nums">{summary.openDefects}</div>
                  <div className="text-[11px] text-slate-400 truncate">
                    {summary.p1} High · {summary.unlabeled} tanpa label
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 space-y-1">
                  <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase text-slate-400">
                    <FileCheck2 className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                    <span>QA Confluence</span>
                  </div>
                  <div className="text-lg font-bold text-white tabular-nums">
                    {summary.epicsTotal > 0 ? `${summary.epicsWithDoc}/${summary.epicsTotal}` : '-'}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate">{summary.testCases} TC terekam</div>
                </div>

                <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 space-y-1">
                  <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase text-slate-400">
                    <Users className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                    <span>Status Tim</span>
                  </div>
                  <div className="text-lg font-bold text-white tabular-nums">
                    <span className={summary.blockers.length > 0 ? 'text-red-400' : 'text-emerald-400'}>
                      {summary.blockers.length} blocker
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 truncate">{summary.idleCount} standby · {summary.totalMembers} total</div>
                </div>
              </div>

              {/* Actionable Hygiene & Risk Highlights */}
              {(summary.blockers.length > 0 || summary.unlabeled > 0 || summary.missingDocs > 0) && (
                <div className="space-y-2">
                  <h3 className="font-mono text-[10px] tracking-wider text-amber-400 uppercase font-bold flex items-center gap-1.5">
                    <Sparkles className="w-3 h-3" aria-hidden="true" />
                    <span>Perlu Perhatian Team Lead</span>
                  </h3>
                  <div className="space-y-1.5">
                    {summary.blockers.slice(0, 3).map(({ emp, squad: sq }) => (
                      <button
                        key={emp.id}
                        type="button"
                        onClick={() => onSelectEmployeeById(emp.id)}
                        className="w-full p-2.5 rounded-xl bg-red-950/35 hover:bg-red-950/55 border border-red-500/35 text-left transition cursor-pointer"
                      >
                        <div className="flex items-center justify-between text-[11px] font-semibold text-red-300">
                          <span className="truncate">{emp.name} · Squad {sq.alias}</span>
                          <span className="font-mono text-[10px] shrink-0">{emp.role}</span>
                        </div>
                        <p className="text-[11px] text-slate-300 mt-0.5 truncate">{emp.speechBubble}</p>
                      </button>
                    ))}
                    {summary.unlabeled > 0 && (
                      <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-200">
                        ⚠️ <strong>{summary.unlabeled} open defect</strong> belum memiliki label fase{' '}
                        <code className="font-mono">SIT</code> / <code className="font-mono">UAT</code> di Jira.
                      </div>
                    )}
                    {summary.missingDocs > 0 && (
                      <div className="p-2.5 rounded-xl bg-sky-500/10 border border-sky-500/30 text-[11px] text-sky-200">
                        📄 <strong>{summary.missingDocs} epic</strong> belum memiliki halaman metrik Test Case di Confluence.
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Squad Leaderboard (10-Squad View) OR Member List (Single-Squad View) */}
              {showAllSquads ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="font-mono text-[10px] tracking-wider text-slate-400 uppercase font-bold">
                      Peta Kesehatan 10 Squad (Klik untuk Fokus)
                    </h3>
                  </div>
                  <ul className="space-y-1.5">
                    {[...squads]
                      .sort((a, b) => openDefectsOf(b) - openDefectsOf(a))
                      .map((s) => {
                        const openDef = openDefectsOf(s);
                        const sqBlockers = s.members.filter((m) => m.isBlocker).length;
                        const healthBadge =
                          s.metrics.pipeline.health === 'red'
                            ? 'bg-red-500/20 text-red-300 border-red-500/40'
                            : s.metrics.pipeline.health === 'yellow'
                            ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                            : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
                        return (
                          <li key={s.id}>
                            <button
                              type="button"
                              onClick={() => {
                                setScopeOverride('SQUAD');
                                onSelectSquad(s);
                              }}
                              className="w-full p-2.5 rounded-xl bg-slate-900/70 hover:bg-slate-800/90 border border-slate-800 hover:border-slate-700 flex items-center justify-between gap-2 text-left transition cursor-pointer"
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <span
                                    className="w-2 h-2 rounded-full shrink-0"
                                    style={{ backgroundColor: s.zoneColor }}
                                  />
                                  <span className="font-semibold text-slate-100 truncate">{s.alias}</span>
                                  <span className="text-[10px] font-mono text-slate-500">{s.metrics.pipeline.stage}</span>
                                </div>
                                <div className="text-[11px] text-slate-400 mt-0.5 truncate">
                                  {s.members.length} personil · {s.metrics.pipeline.sonarCoverage}% task done
                                  {sqBlockers > 0 && ` · ${sqBlockers} blocker`}
                                </div>
                              </div>
                              <span className={`shrink-0 px-2 py-0.5 rounded-md border font-mono text-[10px] font-bold tabular-nums ${healthBadge}`}>
                                {openDef} bug
                              </span>
                            </button>
                          </li>
                        );
                      })}
                  </ul>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="font-mono text-[10px] tracking-wider text-slate-400 uppercase font-bold">
                      Personil Squad {squad.alias} ({squad.members.length})
                    </h3>
                    <button
                      type="button"
                      onClick={onOpenSquadModal}
                      className="text-[10px] font-mono font-bold text-sky-400 hover:text-sky-300 cursor-pointer"
                    >
                      Buka RFC Matrix →
                    </button>
                  </div>
                  <ul className="space-y-1.5">
                    {squad.members.map((m) => (
                      <li key={m.id}>
                        <button
                          type="button"
                          onClick={() => onSelectEmployeeById(m.id)}
                          className="w-full p-2.5 rounded-xl bg-slate-900/70 hover:bg-slate-800/90 border border-slate-800 hover:border-slate-700 flex items-start justify-between gap-2 text-left transition cursor-pointer"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono text-[10px] px-1.5 py-px rounded bg-slate-800 text-sky-300 font-bold">
                                {m.role}
                              </span>
                              <span className="font-semibold text-slate-100 truncate">{m.name}</span>
                            </div>
                            <p className="text-[11px] text-slate-400 mt-0.5 truncate">{m.speechBubble}</p>
                          </div>
                          <span
                            className={`mt-1 w-2 h-2 rounded-full shrink-0 ${
                              m.isBlocker
                                ? 'bg-red-400 animate-ping'
                                : m.status === 'idle'
                                ? 'bg-amber-400'
                                : m.status === 'testing'
                                ? 'bg-cyan-400'
                                : 'bg-emerald-400'
                            }`}
                          />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}

          {activeTab === 'ALERTS' && (
            <div className="space-y-3">
              <div className="font-mono text-[10px] tracking-wider text-slate-400 uppercase font-bold">
                Blocker & Anomali Aktif · {scopeLabel}
              </div>

              {summary.blockers.length === 0 && summary.unlabeled === 0 && summary.missingDocs === 0 ? (
                <div className="p-4 rounded-2xl bg-emerald-950/25 border border-emerald-500/30 text-emerald-300 text-center">
                  ✅ Tidak ada blocker atau anomali QA aktif pada {scopeLabel}.
                </div>
              ) : (
                <div className="space-y-2">
                  {summary.blockers.map(({ emp, squad: sq }) => (
                    <button
                      key={emp.id}
                      type="button"
                      onClick={() => onSelectEmployeeById(emp.id)}
                      className="w-full p-3 rounded-xl bg-red-950/40 border border-red-500/40 hover:border-red-400 text-left transition cursor-pointer"
                    >
                      <div className="flex items-center justify-between text-red-300 text-[11px] font-bold font-mono">
                        <span>⚠️ BLOCKER · SQUAD {sq.alias.toUpperCase()}</span>
                        <span>{emp.role}</span>
                      </div>
                      <p className="text-[12px] text-slate-100 mt-1">{emp.speechBubble}</p>
                      <div className="text-[10px] text-slate-400 mt-1.5 font-mono">
                        {emp.name} (PN {emp.pn}) · Klik untuk inspeksi meja
                      </div>
                    </button>
                  ))}

                  {targetSquads
                    .filter((s) => (s.metrics.unlabeledDefects ?? 0) > 0)
                    .map((s) => (
                      <button
                        key={`${s.id}-unlabeled`}
                        type="button"
                        onClick={() => {
                          setScopeOverride('SQUAD');
                          onSelectSquad(s);
                        }}
                        className="w-full p-3 rounded-xl bg-amber-950/30 border border-amber-500/35 hover:border-amber-400 text-left transition cursor-pointer"
                      >
                        <div className="text-amber-300 text-[11px] font-bold font-mono">
                          🏷️ DEFECT TANPA LABEL · SQUAD {s.alias.toUpperCase()}
                        </div>
                        <p className="text-[11px] text-slate-200 mt-1">
                          {s.metrics.unlabeledDefects} open defect belum diberi label SIT/UAT di Jira ({s.sprint}).
                        </p>
                      </button>
                    ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'PLAYBOOKS' && (
            <div className="space-y-4">
              <div>
                <h3 className="font-mono text-xs font-bold text-slate-200 tracking-wider">ONE-CLICK TL PLAYBOOKS</h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Klik playbook untuk men-generate laporan nyata dari Jira & Confluence ({scopeLabel}).
                </p>
              </div>

              {/* Generated Live Output Box */}
              {latestReport && (
                <div className="p-3 rounded-2xl bg-slate-900 border border-sky-500/40 space-y-2 shadow-xl">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-bold uppercase text-sky-400 truncate">
                      {latestReport.time} · {latestReport.title}
                    </span>
                    <button
                      type="button"
                      onClick={() => triggerCopy('playbook-out', latestReport.body)}
                      className="shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-md bg-sky-500/20 hover:bg-sky-500/30 text-sky-200 font-mono text-[10px] font-bold cursor-pointer"
                    >
                      {copyFeedback?.key === 'playbook-out' ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-400" aria-hidden="true" />
                          <span>DISALIN</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" aria-hidden="true" />
                          <span>SALIN</span>
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="whitespace-pre-wrap break-words font-mono text-[11px] text-slate-200 bg-slate-950/80 p-2.5 rounded-xl border border-slate-800 max-h-48 overflow-y-auto">
                    {latestReport.body}
                  </pre>
                </div>
              )}

              {/* Actionable Playbook Cards */}
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => runPlaybook('Daily Morning Briefing', 'STANDUP')}
                  className="w-full text-left p-3.5 rounded-2xl bg-slate-900/80 hover:bg-slate-800/90 border border-slate-800 hover:border-slate-700 transition cursor-pointer group"
                >
                  <div className="font-mono text-xs font-bold text-amber-400 group-hover:text-amber-300 flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>DAILY MORNING BRIEFING</span>
                  </div>
                  <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                    Generate ringkasan standup siap kirim: progress sprint, {summary.blockers.length} blocker aktif, &{' '}
                    {summary.openDefects} open defect.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => runPlaybook('QA & Defect Hygiene Audit', 'HYGIENE')}
                  className="w-full text-left p-3.5 rounded-2xl bg-slate-900/80 hover:bg-slate-800/90 border border-slate-800 hover:border-slate-700 transition cursor-pointer group"
                >
                  <div className="font-mono text-xs font-bold text-rose-400 group-hover:text-rose-300 flex items-center gap-2">
                    <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>QA & DEFECT HYGIENE AUDIT</span>
                  </div>
                  <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                    Cek distribusi defect per squad ({summary.p1} High/Crit) & temukan {summary.unlabeled} defect tanpa label SIT/UAT.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => runPlaybook('Confluence TC Readiness', 'CONFLUENCE')}
                  className="w-full text-left p-3.5 rounded-2xl bg-slate-900/80 hover:bg-slate-800/90 border border-slate-800 hover:border-slate-700 transition cursor-pointer group"
                >
                  <div className="font-mono text-xs font-bold text-sky-400 group-hover:text-sky-300 flex items-center gap-2">
                    <FileSpreadsheet className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>CONFLUENCE TC READINESS</span>
                  </div>
                  <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                    Rekap kelengkapan dokumen QA Confluence ({summary.epicsWithDoc}/{summary.epicsTotal} epic · {summary.testCases} TC).
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => runPlaybook('Workload & Standby Scan', 'WORKLOAD')}
                  className="w-full text-left p-3.5 rounded-2xl bg-slate-900/80 hover:bg-slate-800/90 border border-slate-800 hover:border-slate-700 transition cursor-pointer group"
                >
                  <div className="font-mono text-xs font-bold text-emerald-400 group-hover:text-emerald-300 flex items-center gap-2">
                    <Activity className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>WORKLOAD & STANDBY SCAN</span>
                  </div>
                  <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                    Identifikasi anggota overload vs {summary.idleCount} personil standby untuk pemerataan tugas.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => runPlaybook('RFC CAB Governance', 'GOVERNANCE')}
                  className="w-full text-left p-3.5 rounded-2xl bg-slate-900/80 hover:bg-slate-800/90 border border-slate-800 hover:border-slate-700 transition cursor-pointer group"
                >
                  <div className="font-mono text-xs font-bold text-purple-400 group-hover:text-purple-300 flex items-center gap-2">
                    <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>RFC & CAB RELEASE MATRIX</span>
                  </div>
                  <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                    Buka matriks sign-off BRD, SIT, UAT, Secman & RFC untuk Squad {squad.alias}.
                  </p>
                </button>
              </div>

              {/* Real Session Run History */}
              {history.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-slate-800">
                  <span className="font-mono text-[10px] tracking-wider text-slate-500 uppercase font-bold">
                    RIWAYAT EKSEKUSI SESI INI ({history.length})
                  </span>
                  <ul className="space-y-1.5">
                    {history.map((h) => (
                      <li key={h.id}>
                        <button
                          type="button"
                          onClick={() => setLatestReport(h)}
                          className="w-full p-2 rounded-xl bg-slate-900/60 hover:bg-slate-800 border border-slate-800 text-left transition cursor-pointer"
                        >
                          <div className="text-emerald-400 font-mono font-bold text-[10px]">
                            {h.time} · {h.title}
                          </div>
                          <div className="text-slate-400 text-[11px] truncate">{h.scope}</div>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};
