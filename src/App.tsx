import React, { useState, useCallback, lazy, Suspense } from 'react';
import { INITIAL_SQUADS } from './data/officeData';
import type { Squad, Employee, DocumentApprovals } from './types';
import { Navbar } from './components/ui/Navbar';
import { LeftToolbar } from './components/ui/LeftToolbar';
import { PlaybookSidebar } from './components/ui/PlaybookSidebar';
import { MemberDrawer } from './components/ui/MemberDrawer';
import { SquadModal } from './components/ui/SquadModal';
import { BottomControls } from './components/ui/BottomControls';
import { EcoModeOverlay } from './components/ui/EcoModeOverlay';
import { useSoundEffects } from './hooks/useSoundEffects';
import { useEcoMode } from './hooks/useEcoMode';
import { useGraphicMode } from './hooks/useGraphicMode';

// Lazy-load the 3D scene so the Three.js / R3F bundles (the bulk of the app's
// JS) download after the 2D dashboard shell has painted. OfficeScene is a named
// export, so adapt it to the default export React.lazy expects.
const OfficeScene = lazy(() =>
  import('./components/canvas/OfficeScene').then((m) => ({ default: m.OfficeScene }))
);

export const App: React.FC = () => {
  const [squads, setSquads] = useState<Squad[]>(() => INITIAL_SQUADS);
  // Selections are stored by id and looked up in `squads` on every render, so
  // the drawer, sidebar, navbar and modal always show the latest data (e.g.
  // right after a blocker is resolved or an approval is toggled).
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string | null>(null);
  const [selectedSquadId, setSelectedSquadId] = useState<string>(() => INITIAL_SQUADS[0].id);
  const [modalSquadId, setModalSquadId] = useState<string | null>(null);
  const [filterMode, setFilterMode] = useState<'ALL' | 'BLOCKERS' | 'IDLE'>('ALL');
  const [isPlaybookOpen, setIsPlaybookOpen] = useState<boolean>(true);
  // Whether the scene is focused on a single squad (hides other squads'
  // avatars). Toggled on by picking a squad; cleared by Reset View.
  const [isSquadFocused, setIsSquadFocused] = useState<boolean>(false);
  // Bumped on every camera request, so repeating the same request still moves the camera.
  const [squadFocusRequest, setSquadFocusRequest] = useState(0);
  const [resetViewRequest, setResetViewRequest] = useState(0);

  // UI sound effects (click / resolve / alert) with mute toggle
  const { soundEnabled, toggleSound, triggerSound } = useSoundEffects(true);

  // Eco / battery-saver mode: auto-sleep on AFK or when the tab is hidden
  const { isAsleep, wakeUp } = useEcoMode();

  // Synchronize squads during render if stale from HMR/state preservation
  if (squads.length !== INITIAL_SQUADS.length || squads[0]?.id !== INITIAL_SQUADS[0]?.id) {
    setSquads(INITIAL_SQUADS);
  }

  const selectedSquad = squads.find((s) => s.id === selectedSquadId) ?? squads[0];
  const modalSquad = modalSquadId ? squads.find((s) => s.id === modalSquadId) ?? null : null;
  const selectedEmployee = selectedEmployeeId
    ? squads.flatMap((s) => s.members).find((m) => m.id === selectedEmployeeId) ?? null
    : null;

  // Graphic quality preference (performance vs quality) persisted to localStorage
  const [graphicMode, setGraphicMode] = useGraphicMode('quality');

  const handleGraphicModeChange = (mode: typeof graphicMode) => {
    setGraphicMode(mode);
    triggerSound('click');
  };

  // Select employee from 3D scene or UI
  const handleSelectEmployee = useCallback(
    (emp: Employee) => {
      const empSquad = squads.find((s) => s.members.some((m) => m.id === emp.id));
      if (empSquad) setSelectedSquadId(empSquad.id);
      setSelectedEmployeeId(emp.id);
      triggerSound(emp.isBlocker ? 'alert' : 'click');
    },
    [squads, triggerSound]
  );

  const handleSelectEmployeeById = useCallback(
    (empId: string) => {
      for (const sq of squads) {
        const emp = sq.members.find((m) => m.id === empId);
        if (emp) {
          handleSelectEmployee(emp);
          return;
        }
      }
    },
    [squads, handleSelectEmployee]
  );

  // Select squad (from dropdown) -> focus the scene on just that squad
  const handleSelectSquad = useCallback(
    (squad: Squad) => {
      setSelectedSquadId(squad.id);
      setSelectedEmployeeId(null);
      setIsSquadFocused(true);
      setSquadFocusRequest((n) => n + 1);
      triggerSound('click');
    },
    [triggerSound]
  );

  const handleSelectSquadBanner = useCallback(
    (squad: Squad) => {
      setSelectedSquadId(squad.id);
      setModalSquadId(squad.id);
      setIsSquadFocused(true);
      triggerSound('click');
    },
    [triggerSound]
  );

  // Resolve Blocker (selectedEmployee/selectedSquad are derived, so they update too)
  const handleResolveBlocker = (empId: string) => {
    setSquads((prev) =>
      prev.map((squad) => ({
        ...squad,
        members: squad.members.map((m) => {
          if (m.id === empId) {
            return {
              ...m,
              isBlocker: false,
              status: 'active' as const,
              speechBubble: '✅ Blocker resolved! Kembali melanjutkan development.',
            };
          }
          return m;
        }),
      }))
    );

    triggerSound('resolve');
  };

  // Toggle approval step in Squad Modal
  const handleApproveStep = (squadId: string, step: keyof DocumentApprovals) => {
    setSquads((prev) =>
      prev.map((squad) => {
        if (squad.id === squadId) {
          const updatedApprovals: DocumentApprovals = {
            ...squad.metrics.approvals,
            [step]: !squad.metrics.approvals[step],
          };

          const allApproved =
            updatedApprovals.brd &&
            updatedApprovals.sitSignOff &&
            updatedApprovals.uatSignOff &&
            updatedApprovals.secmanSignOff;

          // Stage/health as synced from Jira, so un-approving a step falls back
          // to it instead of staying PROD_READY. A synced PROD_READY with a gate
          // now withdrawn means the squad is back to waiting on final clearance.
          const synced = INITIAL_SQUADS.find((s) => s.id === squadId)?.metrics.pipeline ?? squad.metrics.pipeline;
          const fallbackStage = synced.stage === 'PROD_READY' ? 'SECMAN' : synced.stage;

          const updatedSquad: Squad = {
            ...squad,
            metrics: {
              ...squad.metrics,
              approvals: updatedApprovals,
              pipeline: {
                ...squad.metrics.pipeline,
                stage: allApproved ? 'PROD_READY' : fallbackStage,
                health: allApproved ? 'green' : synced.health,
              },
            },
          };
          return updatedSquad;
        }
        return squad;
      })
    );

    triggerSound('click');
  };

  const handleClearSelection = useCallback(() => {
    setSelectedEmployeeId(null);
  }, []);

  // Reset View: clear the squad focus so every squad's avatars show again,
  // drop any selection/modal, and recenter the camera.
  // Clear only the squad filter (show every squad's avatars again). Unlike
  // Reset View, this keeps the camera, the selected squad and any open drawer.
  const handleClearSquadFilter = () => {
    setIsSquadFocused(false);
    triggerSound('click');
  };

  const handleResetView = () => {
    setSelectedSquadId(INITIAL_SQUADS[0].id);
    setSelectedEmployeeId(null);
    setModalSquadId(null);
    setIsSquadFocused(false);
    setResetViewRequest((n) => n + 1);
    triggerSound('click');
  };

  const handleOpenSquadModal = () => setModalSquadId(selectedSquad.id);

  const activeEmployeeSquad = selectedEmployee
    ? squads.find((s) => s.members.some((m) => m.id === selectedEmployee.id)) || selectedSquad
    : selectedSquad;

  const totalMembers = squads.reduce((sum, s) => sum + s.members.length, 0);
  const totalBlockers = squads.reduce(
    (sum, s) => sum + s.members.filter((m) => m.isBlocker).length,
    0
  );

  return (
    <main className="w-screen h-screen relative overflow-hidden bg-[#07090e] font-sans select-none">
      {/* Top Header: Golden Monospace HQ Title & Squad Selector */}
      <Navbar
        squads={squads}
        activeSquad={selectedSquad}
        onSelectSquad={handleSelectSquad}
        isSquadFiltered={isSquadFocused}
        onClearSquadFilter={handleClearSquadFilter}
        graphicMode={graphicMode}
        onGraphicModeChange={handleGraphicModeChange}
      />

      {/* Left Vertical Toolbar */}
      <LeftToolbar
        onResetView={handleResetView}
        filterMode={filterMode}
        onFilterChange={setFilterMode}
        blockerCount={totalBlockers}
        soundEnabled={soundEnabled}
        onToggleSound={toggleSound}
        isPlaybookOpen={isPlaybookOpen}
        onTogglePlaybooks={() => setIsPlaybookOpen((prev) => !prev)}
        onOpenSquadModal={handleOpenSquadModal}
      />

      {/* Right Headquarters Summary & Playbooks Panel */}
      <PlaybookSidebar
        squads={squads}
        squad={selectedSquad}
        isSquadFiltered={isSquadFocused}
        onSelectSquad={handleSelectSquad}
        onClearSquadFilter={handleClearSquadFilter}
        onOpenSquadModal={handleOpenSquadModal}
        onSelectEmployeeById={handleSelectEmployeeById}
        isOpen={isPlaybookOpen}
        onToggleOpen={() => setIsPlaybookOpen((prev) => !prev)}
      />

      {/* 3D WebGL Canvas: Isometric Headquarters Room (lazy-loaded) */}
      <div className="w-full h-full">
        <Suspense
          fallback={
            <div className="w-full h-full flex flex-col items-center justify-center bg-[#07090e] text-slate-400 gap-3">
              <div className="w-8 h-8 rounded-full border-2 border-slate-700 border-t-sky-400 animate-spin" />
              <span className="text-xs font-mono tracking-wider uppercase">
                Memuat Qlola Space 3D...
              </span>
            </div>
          }
        >
          <OfficeScene
            squads={squads}
            selectedEmployee={selectedEmployee}
            selectedSquad={selectedSquad}
            focusActiveSquad={isSquadFocused}
            onSelectEmployee={handleSelectEmployee}
            onSelectSquad={handleSelectSquadBanner}
            onClearSelection={handleClearSelection}
            filterMode={filterMode}
            isAsleep={isAsleep}
            graphicMode={graphicMode}
            squadFocusRequest={squadFocusRequest}
            resetViewRequest={resetViewRequest}
          />
        </Suspense>
      </div>

      {/* Slide-out Employee Detail Drawer (Jira, Bitbucket, Blocker) */}
      <MemberDrawer
        employee={selectedEmployee}
        squad={activeEmployeeSquad}
        onClose={handleClearSelection}
        onResolveBlocker={handleResolveBlocker}
      />

      {/* Squad Approval & Governance Modal */}
      <SquadModal
        squad={modalSquad}
        syncedApprovals={
          modalSquad ? INITIAL_SQUADS.find((s) => s.id === modalSquad.id)?.metrics.approvals : undefined
        }
        onClose={() => setModalSquadId(null)}
        onApproveStep={handleApproveStep}
      />

      {/* Bottom Minimalist Status Bar */}
      <BottomControls
        squadCount={squads.length}
        memberCount={totalMembers}
        blockerCount={totalBlockers}
        onResetView={handleResetView}
        onOpenSquadModal={handleOpenSquadModal}
      />

      {/* Eco Mode Frosted Blur Overlay when Asleep */}
      <EcoModeOverlay isAsleep={isAsleep} onWakeUp={wakeUp} />
    </main>
  );
};

export default App;
