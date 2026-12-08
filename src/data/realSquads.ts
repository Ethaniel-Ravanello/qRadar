import type {
  Employee,
  JiraIssue,
  JiraSprintExport,
  JiraTicket,
  Role,
  Squad,
  SquadMetrics,
} from '../types';
import { getConfluenceEpic, getPrimarySprint } from './jiraData';
import { isMine, phasesOf, stageOf } from './sprintBreakdown';

// =============================================================================
// Real QLA squads, built from scripts/atlassian/squads.json (order, board,
// testers), output/roster.json (testers resolved in Jira by sync_qla.py),
// output/sprint_*.json (whole-sprint stories, sub-tasks, defects & assignees),
// and output/confluence.json (QA phase test-case & critical-defect metrics).
// Without squads.json the app falls back to the mock squads.
// =============================================================================

interface TesterConfig {
  name: string;
  pn?: string | null;
}
interface SquadConfig {
  name: string;
  boardId: number;
  testers: TesterConfig[];
}
interface RosterTester {
  name: string;
  pn: string | null;
  displayName: string | null;
  status: 'ok' | 'not_found' | 'ambiguous' | 'error';
  reason?: string;
}
interface Roster {
  squads: Array<{ name: string; testers: RosterTester[] }>;
}

const firstOf = <T,>(modules: Record<string, T>) => Object.values(modules)[0];
const config = firstOf(
  import.meta.glob<{ squads: SquadConfig[] }>('/scripts/atlassian/squads.json', { eager: true, import: 'default' })
);
const roster = firstOf(
  import.meta.glob<Roster>('/scripts/atlassian/output/roster.json', { eager: true, import: 'default' })
);

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// -----------------------------------------------------------------------------
// Floor rows. Row 1 = front (north). Rows that have a template squad keep its
// seats; rows beyond the templates use the outer pod only (the inner pod around
// z = 0 holds the pantry table).
// -----------------------------------------------------------------------------
const ROW_Z = [18.9, 14.7, 10.5, 6.3, 2.1, -2.1, -6.3, -10.5, -14.7, -18.9];
const OUTER_POD_X = [10.6, 12.2, 13.8, 15.4];
const OUTER_ZONE_X = 13;
const FACING_OFFSET = 0.41;
/** One distinct colour per row, so neighbouring squads never share a colour. */
const ROW_COLORS = [
  '#0284c7',
  '#10b981',
  '#ef4444',
  '#8b5cf6',
  '#f59e0b',
  '#6366f1',
  '#ec4899',
  '#14b8a6',
  '#3b82f6',
  '#a855f7',
];
const AVATAR_PALETTE = ['#0ea5e9', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#14b8a6', '#3b82f6', '#f97316'];

const DAY_MS = 24 * 60 * 60 * 1000;

/** Template for a row without a mock squad: outer-pod seats, mock metrics from `base`. */
const syntheticRow = (row: number, base: Squad): Squad => {
  const z = ROW_Z[row];
  const sides: Array<[number, number]> = [
    [z - FACING_OFFSET, Math.PI],
    [z + FACING_OFFSET, 0],
  ];
  const seat = base.members[0];
  return {
    ...base,
    zoneCenter: [OUTER_ZONE_X, 0, z],
    members: sides.flatMap(([dz, rotationY]) =>
      OUTER_POD_X.map((x) => ({ ...seat, deskPosition: [x, 0, dz] as [number, number, number], rotationY }))
    ),
  };
};

/** PN placeholder for testers not (yet) found in Jira. */
export const UNKNOWN_PN = '-';

const isHighPriority = (issue: JiraIssue) => {
  const p = (issue.priority ?? '').toLowerCase();
  return p === 'highest' || p === 'high' || p === 'critical' || p === 'blocker';
};

const toJiraTicket = (issue: JiraIssue): JiraTicket => {
  const st = stageOf(issue);
  const status: JiraTicket['status'] =
    st === 'Done'
      ? 'Done'
      : st === 'To Do'
      ? 'To Do'
      : st === 'SIT' || st === 'UAT' || st === 'Ready for Testing'
      ? 'In Review'
      : 'In Progress';
  const p = (issue.priority ?? '').toLowerCase();
  const priority: JiraTicket['priority'] =
    p === 'highest' ? 'Highest' : p === 'high' ? 'High' : p === 'low' ? 'Low' : 'Medium';
  return {
    key: issue.key,
    title: issue.summary ?? issue.key,
    status,
    storyPoints: issue.storyPoints ?? 0,
    priority,
  };
};

/** Auto-discover non-QA contributors assigned to issues in the squad's sprint. */
function discoverDevelopers(sprintExport: JiraSprintExport | undefined, excludePns: Set<string>) {
  if (!sprintExport) return [];
  const byPn = new Map<string, { pn: string; name: string; stories: number; issues: number }>();

  const record = (issue: JiraIssue, isStory: boolean) => {
    const a = issue.assignee;
    const pn = a?.username?.trim();
    if (!pn || excludePns.has(pn)) return;
    const cur = byPn.get(pn) ?? { pn, name: a?.displayName?.trim() || pn, stories: 0, issues: 0 };
    cur.issues += 1;
    if (isStory) cur.stories += 1;
    byPn.set(pn, cur);
  };

  sprintExport.stories.forEach((s) => record(s, true));
  sprintExport.subtasks.forEach((s) => record(s, false));
  sprintExport.defects.forEach((d) => record(d, false));

  return [...byPn.values()].sort((a, b) => b.stories - a.stories || b.issues - a.issues);
}

/** Derive live 3D status, blocker alert, speech bubble, and fallback tickets for one person. */
function derivePersonTelemetry(
  pn: string,
  role: Role,
  squadName: string,
  sprintExport: JiraSprintExport | undefined,
  fallbackReason?: string
): Pick<Employee, 'status' | 'isBlocker' | 'speechBubble' | 'jiraTickets'> {
  if (pn === UNKNOWN_PN) {
    return {
      status: 'idle',
      isBlocker: false,
      speechBubble: fallbackReason ?? 'PN belum diketahui. Jalankan sync_qla.py untuk mencari berdasarkan nama.',
      jiraTickets: [],
    };
  }
  if (!sprintExport) {
    return {
      status: 'active',
      isBlocker: false,
      speechBubble: `${role} · Squad ${squadName}`,
      jiraTickets: [],
    };
  }

  const childParents = new Set(
    [...sprintExport.subtasks, ...sprintExport.defects]
      .filter((c) => isMine(c, pn) && c.parent)
      .map((c) => c.parent!)
  );
  const myStories = sprintExport.stories.filter(
    (s) => s.assignee?.username === pn || childParents.has(s.key)
  );
  const openStories = myStories.filter((s) => stageOf(s) !== 'Done');
  const mySubtasks = sprintExport.subtasks.filter((s) => isMine(s, pn));
  const openSubtasks = mySubtasks.filter((s) => stageOf(s) !== 'Done');
  const doneSubtasks = mySubtasks.length - openSubtasks.length;
  const openDefects = sprintExport.defects.filter((d) => isMine(d, pn) && stageOf(d) !== 'Done');
  // Only defects assigned to the person are work waiting on them. Reporting a
  // defect (what testers do) must not make the reporter a blocker, and this
  // way each open defect counts against one person only.
  const assignedDefects = openDefects.filter((d) => d.assignee?.username === pn);

  const highDefects = assignedDefects.filter(isHighPriority);
  const sitDefects = assignedDefects.filter((d) => phasesOf(d).includes('SIT')).length;
  const uatDefects = assignedDefects.filter((d) => phasesOf(d).includes('UAT')).length;

  // Blocker: any open High/Highest defect, or >= 3 open defects stacked on one person.
  const isBlocker = highDefects.length > 0 || assignedDefects.length >= 3;

  const inQaTesting = openStories.some((s) => {
    const st = stageOf(s);
    return st === 'Ready for Testing' || st === 'SIT' || st === 'UAT';
  });
  const totalOpenWork = openStories.length + openSubtasks.length + openDefects.length;

  const status: Employee['status'] = isBlocker
    ? 'blocked'
    : totalOpenWork === 0 && (myStories.length > 0 || mySubtasks.length > 0 || sprintExport.stories.length > 0)
    ? 'idle'
    : role === 'QA' && (inQaTesting || openDefects.length > 0)
    ? 'testing'
    : 'active';

  let speechBubble: string;
  if (isBlocker) {
    const topDefect = highDefects[0] ?? assignedDefects[0];
    const phaseNote =
      sitDefects || uatDefects ? ` (${[sitDefects && `${sitDefects} SIT`, uatDefects && `${uatDefects} UAT`].filter(Boolean).join(', ')})` : '';
    speechBubble = `Blocker: ${assignedDefects.length} open defect${phaseNote} · fokus ${topDefect.key}`;
  } else if (status === 'idle') {
    speechBubble =
      myStories.length || mySubtasks.length
        ? `Standby · Semua tugas selesai (${doneSubtasks}/${mySubtasks.length} sub-task done)`
        : `Standby · Belum ada tiket aktif di sprint ini`;
  } else if (status === 'testing') {
    speechBubble = `QA Testing · ${openStories.length} story aktif${
      openDefects.length ? ` · ${openDefects.length} open defect` : ' · 0 open defect'
    }`;
  } else {
    speechBubble = `${openStories.length} story aktif · ${doneSubtasks}/${mySubtasks.length} sub-task done${
      openDefects.length ? ` · ${openDefects.length} open defect` : ''
    }`;
  }

  return {
    status,
    isBlocker,
    speechBubble,
    jiraTickets: myStories.slice(0, 5).map(toJiraTicket),
  };
}

/** Compute real squad-level sprint, defect, and Confluence governance metrics. */
function computeSquadMetrics(sprintExport: JiraSprintExport | undefined, fallback: SquadMetrics): SquadMetrics {
  if (!sprintExport) return fallback;

  const { stories, subtasks, defects, sprint } = sprintExport;
  const totalStoryPoints = stories.reduce((sum, s) => sum + (s.storyPoints ?? 0), 0);
  const completedStoryPoints = stories
    .filter((s) => stageOf(s) === 'Done')
    .reduce((sum, s) => sum + (s.storyPoints ?? 0), 0);

  const totalStories = stories.length;
  const completedStories = stories.filter((s) => stageOf(s) === 'Done').length;
  const totalSubtasks = subtasks.length;
  const completedSubtasks = subtasks.filter((s) => stageOf(s) === 'Done').length;

  const openDefects = defects.filter((d) => stageOf(d) !== 'Done');
  const p1List = openDefects.filter(isHighPriority);
  const remainingDefects = openDefects.filter((d) => !isHighPriority(d));
  const p2List = remainingDefects.filter((d) => {
    const ph = phasesOf(d);
    return ph.includes('SIT') || ph.includes('UAT');
  });
  const p3Count = remainingDefects.length - p2List.length;
  const unlabeledDefects = openDefects.filter((d) => phasesOf(d).includes('Unlabeled')).length;

  const openSitDefects = openDefects.filter((d) => phasesOf(d).includes('SIT')).length;
  const openUatDefects = openDefects.filter((d) => phasesOf(d).includes('UAT')).length;

  // Cross-check sprint epics against Confluence QA phase pages.
  const epicKeys = new Set<string>([
    ...sprintExport.epics.map((e) => e.key),
    ...stories.map((s) => s.epicLink).filter((k): k is string => Boolean(k)),
  ]);
  let epicsWithConfluence = 0;
  let totalTestCases = 0;
  let hasSitDoc = false;
  let hasUatDoc = false;
  let hasPilotOrRolloutDoc = false;
  let confluenceCritDefects = 0;

  epicKeys.forEach((key) => {
    const doc = getConfluenceEpic(key);
    if (!doc || doc.phases.length === 0) return;
    epicsWithConfluence += 1;
    doc.phases.forEach((ph) => {
      totalTestCases += ph.testCases ?? 0;
      confluenceCritDefects += ph.criticalDefects ?? 0;
      if (ph.phase === 'SIT' && (ph.testCases ?? 0) > 0) hasSitDoc = true;
      if (ph.phase === 'UAT' && (ph.testCases ?? 0) > 0) hasUatDoc = true;
      if (ph.phase === 'Pilot' || ph.phase === 'Rollout') hasPilotOrRolloutDoc = true;
    });
  });

  const p1 = p1List.length;
  const brd = totalStories > 0;
  const sitSignOff = brd && hasSitDoc && openSitDefects === 0;
  const uatSignOff = brd && hasUatDoc && openUatDefects === 0;
  const secmanSignOff = brd && hasPilotOrRolloutDoc && p1 === 0 && confluenceCritDefects === 0;
  // Every story done and no open defect: the sprint's work is ready for production.
  const allWorkDone = brd && completedStories === totalStories && openDefects.length === 0;

  const hasUatStage = stories.some((s) => stageOf(s) === 'UAT');
  const hasSitStage = stories.some((s) => {
    const st = stageOf(s);
    return st === 'SIT' || st === 'Ready for Testing';
  });

  const stage: SquadMetrics['pipeline']['stage'] = allWorkDone
    ? 'PROD_READY'
    : secmanSignOff && hasUatStage
    ? 'SECMAN'
    : hasUatStage
    ? 'UAT'
    : hasSitStage
    ? 'SIT'
    : 'DEV';

  const health: SquadMetrics['pipeline']['health'] =
    p1 > 0 || openDefects.length >= 8 ? 'red' : openDefects.length > 0 ? 'yellow' : 'green';

  // Sub-task completion % (reflects daily progress even before parent stories close).
  const sonarCoverage =
    totalSubtasks > 0
      ? Math.round((completedSubtasks / totalSubtasks) * 1000) / 10
      : totalStories > 0
      ? Math.round((completedStories / totalStories) * 1000) / 10
      : 0;

  const endMs = sprint.endDate ? Date.parse(sprint.endDate) : NaN;
  const sprintDaysLeft =
    sprint.state?.toLowerCase() === 'active' && Number.isFinite(endMs)
      ? Math.max(0, Math.ceil((endMs - Date.now()) / DAY_MS))
      : null;

  return {
    totalStoryPoints,
    completedStoryPoints,
    totalStories,
    completedStories,
    totalSubtasks,
    completedSubtasks,
    unlabeledDefects,
    epicsTotal: epicKeys.size,
    epicsWithConfluence,
    totalTestCases,
    sprintState: sprint.state,
    sprintDaysLeft,
    defects: {
      p1,
      p2: p2List.length,
      p3: p3Count,
    },
    approvals: {
      brd,
      sitSignOff,
      uatSignOff,
      secmanSignOff,
    },
    pipeline: {
      stage,
      health,
      sonarCoverage,
    },
  };
}

export function buildRealSquads(templates: Squad[]): Squad[] | null {
  if (!config?.squads?.length) return null;

  return config.squads.slice(0, ROW_Z.length).map((cfg, row): Squad => {
    const tpl = templates[row] ?? syntheticRow(row, templates[templates.length - 1]);
    const id = `squad-${slug(cfg.name)}`;
    const resolved = roster?.squads.find((s) => s.name === cfg.name)?.testers ?? [];
    const sprintExport = getPrimarySprint(cfg.boardId);
    const boardSprint = sprintExport?.sprint;

    // 1. Configured QA Testers take the front seats in this squad's row.
    const qaMembers: Employee[] = cfg.testers.slice(0, tpl.members.length).map((t, i): Employee => {
      const r = resolved.find((x) => x.name === t.name);
      const pn = t.pn?.trim() || (r?.status === 'ok' ? r.pn : null) || UNKNOWN_PN;
      const name = (r?.status === 'ok' && r.displayName) || t.name;
      const seat = tpl.members[i];
      const telemetry = derivePersonTelemetry(pn, 'QA', cfg.name, sprintExport, r?.reason);

      return {
        ...seat,
        id: `${id}-qa-${i + 1}`,
        pn,
        name,
        shortName: name.split(' ')[0],
        isStanding: false,
        role: 'QA',
        avatarColor: AVATAR_PALETTE[i % AVATAR_PALETTE.length],
        ...telemetry,
      };
    });

    // 2. Remaining seats in the row are filled with real sprint Developers/Leads.
    const usedPns = new Set(qaMembers.map((m) => m.pn).filter((pn) => pn !== UNKNOWN_PN));
    const remainingSeats = Math.max(0, tpl.members.length - qaMembers.length);
    const extraDevs = discoverDevelopers(sprintExport, usedPns).slice(0, remainingSeats);

    const devMembers: Employee[] = extraDevs.map((dev, idx): Employee => {
      const seatIdx = qaMembers.length + idx;
      const seat = tpl.members[seatIdx];
      const role: Role = idx === 0 && extraDevs.length >= 2 ? 'SL' : idx % 2 === 0 ? 'BE' : 'FE';
      const telemetry = derivePersonTelemetry(dev.pn, role, cfg.name, sprintExport);

      return {
        ...seat,
        id: `${id}-dev-${idx + 1}`,
        pn: dev.pn,
        name: dev.name,
        shortName: dev.name.split(' ')[0],
        isStanding: false,
        role,
        avatarColor: AVATAR_PALETTE[seatIdx % AVATAR_PALETTE.length],
        ...telemetry,
      };
    });

    const members = [...qaMembers, ...devMembers];
    const leadCandidate = devMembers[0] ?? qaMembers.find((m) => m.pn !== UNKNOWN_PN);
    const leadPN = leadCandidate ? `${leadCandidate.name} (PN ${leadCandidate.pn})` : '-';

    return {
      ...tpl,
      id,
      // "Row N:" prefix: the dropdown and floor badge read the row number from the name.
      name: `Row ${row + 1}: Squad ${cfg.name}`,
      alias: cfg.name,
      zoneColor: ROW_COLORS[row % ROW_COLORS.length],
      leadPN,
      boardId: cfg.boardId,
      sprint: boardSprint?.name ?? tpl.sprint,
      sprintGoal: boardSprint?.goal?.trim() || (boardSprint ? `Target delivery & QA sign-off ${boardSprint.name}` : tpl.sprintGoal),
      metrics: computeSquadMetrics(sprintExport, tpl.metrics),
      members,
    };
  });
}
