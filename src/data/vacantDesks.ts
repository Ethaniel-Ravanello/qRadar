import type { DeskSpot } from '../types';

// Unassigned desks: furniture only, no squad, no avatar, not clickable.
// The outer pod seats 10 per row (5 desks across x 2 facing). Squad rows 1-4
// already hold 8 members (columns x 10.6-15.4); the 5th column is vacant.
// Rows behind Row 4 have no squad, so all 5 columns are vacant there.
const SQUAD_ROW_Z = [18.9, 14.7, 10.5, 6.3];
const EMPTY_ROW_Z = [2.1, -2.1, -6.3, -10.5];
const COLUMN_X = [10.6, 12.2, 13.8, 15.4, 17.0];
const FIFTH_COLUMN_X = COLUMN_X[COLUMN_X.length - 1];
// Same offset the squad desks use: rows face each other across the row centre.
const FACING_OFFSET = 0.41;

const rowDesks = (rowZ: number, xs: number[]): DeskSpot[] =>
  xs.flatMap((x) => [
    { deskPosition: [x, 0, rowZ - FACING_OFFSET] as [number, number, number], rotationY: Math.PI },
    { deskPosition: [x, 0, rowZ + FACING_OFFSET] as [number, number, number], rotationY: 0 },
  ]).map((d) => ({ ...d, isBlocker: false, status: 'idle' as const, vacant: true }));

export const VACANT_DESKS: DeskSpot[] = [
  ...SQUAD_ROW_Z.flatMap((z) => rowDesks(z, [FIFTH_COLUMN_X])),
  ...EMPTY_ROW_Z.flatMap((z) => rowDesks(z, COLUMN_X)),
];

