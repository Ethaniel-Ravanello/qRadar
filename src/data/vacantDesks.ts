import type { DeskSpot } from '../types';

// Unassigned desks: furniture only, no squad, no avatar, not clickable.
// They fill the outer pod (8 desks per row, 4 across x 2 facing) in the area
// behind Row 4, at the same 4.2 m row spacing as the squad rows.
const VACANT_ROW_Z = [2.1, -2.1, -6.3, -10.5];
const VACANT_COLUMN_X = [10.6, 12.2, 13.8, 15.4];
// Same offset the squad desks use: rows face each other across the row centre.
const FACING_OFFSET = 0.41;

export const VACANT_DESKS: DeskSpot[] = VACANT_ROW_Z.flatMap((rowZ) =>
  VACANT_COLUMN_X.flatMap((x) => [
    { deskPosition: [x, 0, rowZ - FACING_OFFSET] as [number, number, number], rotationY: Math.PI },
    { deskPosition: [x, 0, rowZ + FACING_OFFSET] as [number, number, number], rotationY: 0 },
  ]).map((d) => ({ ...d, isBlocker: false, status: 'idle' as const, vacant: true }))
);
