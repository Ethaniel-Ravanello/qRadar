import type { ConfluenceEpic, JiraSprintExport, JiraUserExport } from '../types';

// Every export produced by scripts/atlassian/fetch_jira_user.py is picked up
// automatically. The folder is git-ignored, so on a machine without exports
// this glob is simply empty and the app falls back to the mock tickets.
// NOTE: eager = bundled into the build. Don't deploy a build made with real
// exports present to a public host.
const modules = import.meta.glob<JiraUserExport>('/scripts/atlassian/output/jira_*.json', {
  eager: true,
  import: 'default',
});

/** Jira exports keyed by Jira username (= BRI PN). */
const byPn = new Map<string, JiraUserExport>(
  Object.values(modules).map((data) => [data.user.username, data])
);

export const getJiraExport = (pn: string): JiraUserExport | undefined => byPn.get(pn);

const sprintModules = import.meta.glob<JiraSprintExport>('/scripts/atlassian/output/sprint_*.json', {
  eager: true,
  import: 'default',
});

const STATE_RANK: Record<string, number> = { active: 0, closed: 1, future: 2 };

/**
 * Sprint breakdowns ordered so `active` sprints always come first, then most
 * recent dated sprints (pushing undated "Test Plan"/"Surrounding" future buckets last).
 */
export const sprintExports: JiraSprintExport[] = Object.values(sprintModules).sort((a, b) => {
  const stateDiff =
    (STATE_RANK[a.sprint.state?.toLowerCase() ?? ''] ?? 3) -
    (STATE_RANK[b.sprint.state?.toLowerCase() ?? ''] ?? 3);
  if (stateDiff !== 0) return stateDiff;
  const start = (s: JiraSprintExport) => (s.sprint.startDate ? Date.parse(s.sprint.startDate) : -Infinity);
  return start(b) - start(a) || b.sprint.id - a.sprint.id;
});

/**
 * Sprints belonging to a squad's Jira board. Always prefer `sprint.boardId`
 * (`originBoardId` in Jira) over top-level `boardId`, because cross-board issues
 * can cause a shared sprint file's top-level `boardId` to be overwritten.
 */
export const getBoardSprints = (boardId: number): JiraSprintExport[] =>
  sprintExports.filter((e) => (e.sprint.boardId ?? e.boardId) === boardId);

/** Active sprint for a board, or its most recent sprint with stories when between sprints. */
export const getPrimarySprint = (boardId: number): JiraSprintExport | undefined => {
  const list = getBoardSprints(boardId);
  return (
    list.find((e) => e.sprint.state?.toLowerCase() === 'active') ??
    list.find((e) => e.stories.length > 0) ??
    list[0]
  );
};

const confluenceModule = Object.values(
  import.meta.glob<{ generatedAt?: string; epics: Record<string, ConfluenceEpic> }>(
    '/scripts/atlassian/output/confluence.json',
    {
      eager: true,
      import: 'default',
    }
  )
)[0];

/** Confluence QA documents + test-case metrics for an epic (from confluence.json). */
export const getConfluenceEpic = (epicKey: string | null): ConfluenceEpic | undefined =>
  epicKey ? confluenceModule?.epics[epicKey] : undefined;

/** Latest Atlassian export timestamp across sprint, user, and Confluence files. */
export const latestSyncIso: string | null = (() => {
  const stamps = [
    ...sprintExports.map((s) => s.generatedAt),
    ...Object.values(modules).map((u) => u.generatedAt),
    ...(confluenceModule?.generatedAt ? [confluenceModule.generatedAt] : []),
  ].filter(Boolean);
  if (stamps.length === 0) return null;
  return stamps.sort((a, b) => Date.parse(b) - Date.parse(a))[0];
})();
