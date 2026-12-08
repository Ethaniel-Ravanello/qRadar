import type { DeskSpot } from '../types';

// Unassigned desks: furniture only, no squad, no avatar, not clickable.
// OfficeScene automatically drops any vacant desk whose [x, z] is occupied by
// a seated member, so covering all 10 outer-pod rows + Rows 1-4 inner pods
// ensures unoccupied seats in any squad row still render their physical desk.
const ALL_ROW_Z = [18.9, 14.7, 10.5, 6.3, 2.1, -2.1, -6.3, -10.5, -14.7, -18.9];
const INNER_ROW_Z = [18.9, 14.7, 10.5, 6.3];
// 5 columns x 2 facing = 10 desks per outer row; x 17.0 is the window-side column.
const OUTER_COLUMN_X = [10.6, 12.2, 13.8, 15.4, 17.0];
const INNER_COLUMN_X = [6, 7.6];
const FACING_OFFSET = 0.41;

const makeRowDesks = (rowZ: number, columns: number[]): DeskSpot[] =>
  columns.flatMap((x) => [
    {
      deskPosition: [x, 0, rowZ - FACING_OFFSET] as [number, number, number],
      rotationY: Math.PI,
      isBlocker: false,
      status: 'idle' as const,
      vacant: true,
    },
    {
      deskPosition: [x, 0, rowZ + FACING_OFFSET] as [number, number, number],
      rotationY: 0,
      isBlocker: false,
      status: 'idle' as const,
      vacant: true,
    },
  ]);

export const VACANT_DESKS: DeskSpot[] = [
  ...INNER_ROW_Z.flatMap((z) => makeRowDesks(z, INNER_COLUMN_X)),
  ...ALL_ROW_Z.flatMap((z) => makeRowDesks(z, OUTER_COLUMN_X)),
];
