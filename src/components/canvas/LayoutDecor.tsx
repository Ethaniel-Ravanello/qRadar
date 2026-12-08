import React from 'react';
import * as THREE from 'three';
import { addVec, mergeParts, type PartSpec, type Vec3 } from './instancing';

// =============================================================================
// LAYOUT DECOR (matches the real floor plan)
//   A. Partition wall between Row 3 (Leaf) and Row 4 (Technical Writer), with a
//      bank of steel lockers on the Row 4 side, facing Row 4.
//   B. Pantry table with four rattan bar stools (2 x 2, facing each other) in
//      the freed Row 5-6 zone. Same look as the pantry bar in BriDecor.
//
// Static, so everything is baked into ONE merged vertex-colored geometry
// (a single draw call) at module load, like BriDecor.
// =============================================================================

const box = (size: Vec3, position: Vec3, color: string): PartSpec => ({
  geometry: new THREE.BoxGeometry(size[0], size[1], size[2]),
  position,
  color,
});

// Palette shared with the BriDecor pantry (rattan, black, oak, marble).
const C = {
  wall: '#d6d3d1',
  wallCap: '#78716c',
  lockerBody: '#64748b',
  lockerDoor: '#94a3b8',
  lockerVent: '#1e293b',
  lockerHandle: '#e2e8f0',
  oak: '#c99a64',
  marble: '#f5f5f4',
  rattan: '#c9aa78',
  black: '#111827',
} as const;

// -----------------------------------------------------------------------------
// A. LOCKER PARTITION
// Row 3 desks sit at z 10.09/10.91 and Row 4 at 5.89/6.71, so the gap between
// their chairs is z ~7.5..9.5. The wall is centred in that gap.
// -----------------------------------------------------------------------------
/** Between Row 3 (Leaf) and Row 4 (Technical Writer): wall + lockers facing Row 4. */
const WALL_Z = 8.5;
/** Behind Row 1: same wall, no lockers. Row 1's rear chairs end near z ~20.1. */
const BACK_WALL_Z = 20.6;
const WALL_THICKNESS = 0.1;
const WALL_HEIGHT = 2.0;
/** Inner pod only (x 5.2..8.4, next to the main walk path); the outer pod gets no wall. */
const WALL_SPANS: Array<[number, number]> = [[5.25, 8.4]];

const LOCKER_WIDTH = 0.5;
const LOCKER_HEIGHT = 1.8;
const LOCKER_DEPTH = 0.45;
/** Lockers stand against the wall on the Row 4 side (z smaller than the wall). */
const LOCKER_FRONT_Z = WALL_Z - WALL_THICKNESS / 2 - LOCKER_DEPTH;

/** One locker whose door is at `frontZ` and faces `dir` along z (-1 = -z, +1 = +z). */
const lockerBank = (x: number, frontZ = LOCKER_FRONT_Z, dir: 1 | -1 = -1): PartSpec[] => {
  const centerZ = frontZ - (dir * LOCKER_DEPTH) / 2;
  const doorZ = frontZ + dir * 0.01; // door panel sits just proud of the body
  const parts: PartSpec[] = [
    box([LOCKER_WIDTH - 0.02, LOCKER_HEIGHT, LOCKER_DEPTH], [x, LOCKER_HEIGHT / 2, centerZ], C.lockerBody),
    box([LOCKER_WIDTH - 0.06, LOCKER_HEIGHT - 0.1, 0.02], [x, LOCKER_HEIGHT / 2, doorZ], C.lockerDoor),
    // Handle on the right side of the door.
    box([0.035, 0.16, 0.035], [x + 0.15, 0.95, doorZ + dir * 0.02], C.lockerHandle),
  ];
  // Three vent slits near the top of the door.
  for (const y of [1.62, 1.55, 1.48]) {
    parts.push(box([0.28, 0.02, 0.01], [x, y, doorZ + dir * 0.012], C.lockerVent));
  }
  return parts;
};

/**
 * Wall + lockers behind Row 1, outer pod, window-side two desk columns only
 * (x 14.6..17.8). The wall sits between Row 1's rear chairs (end near z ~20.1)
 * and the lockers; locker doors face away from the desks, toward +z.
 */
const BACK_LOCKER_SPAN: [number, number] = [14.6, 17.8];
const BACK_LOCKER_BACK_Z = 20.3;

const backLockers = (): PartSpec[] => {
  const [x0, x1] = BACK_LOCKER_SPAN;
  const length = x1 - x0;
  const cx = (x0 + x1) / 2;
  const wallZ = BACK_LOCKER_BACK_Z - WALL_THICKNESS / 2;
  const count = Math.floor(length / LOCKER_WIDTH);
  const start = cx - (count * LOCKER_WIDTH) / 2 + LOCKER_WIDTH / 2;
  const parts: PartSpec[] = [
    box([length, WALL_HEIGHT, WALL_THICKNESS], [cx, WALL_HEIGHT / 2, wallZ], C.wall),
    box([length, 0.05, WALL_THICKNESS + 0.04], [cx, WALL_HEIGHT + 0.025, wallZ], C.wallCap),
  ];
  for (let i = 0; i < count; i++) {
    parts.push(...lockerBank(start + i * LOCKER_WIDTH, BACK_LOCKER_BACK_Z + LOCKER_DEPTH, 1));
  }
  return parts;
};

/** Partition wall across the inner pod at `z`; lockers (facing -z) only when `withLockers`. */
const partition = (z: number, withLockers: boolean): PartSpec[] => {
  const parts: PartSpec[] = [];
  for (const [x0, x1] of WALL_SPANS) {
    const length = x1 - x0;
    const cx = (x0 + x1) / 2;
    parts.push(box([length, WALL_HEIGHT, WALL_THICKNESS], [cx, WALL_HEIGHT / 2, z], C.wall));
    parts.push(box([length, 0.05, WALL_THICKNESS + 0.04], [cx, WALL_HEIGHT + 0.025, z], C.wallCap));

    if (!withLockers) continue;
    // Evenly fill the span with whole lockers, centred.
    const count = Math.floor(length / LOCKER_WIDTH);
    const start = cx - (count * LOCKER_WIDTH) / 2 + LOCKER_WIDTH / 2;
    for (let i = 0; i < count; i++) {
      parts.push(...lockerBank(start + i * LOCKER_WIDTH));
    }
  }
  return parts;
};

// -----------------------------------------------------------------------------
// B. PANTRY TABLE + 4 STOOLS
// Table long side runs along z (parallel to the walk path). Two stools per long
// side, facing each other across the table. Centred between the old Row 5 and
// Row 6 (z = 0) in the inner-pod column.
// -----------------------------------------------------------------------------
const TABLE_ORIGIN: Vec3 = [6.8, 0, 0];
const TABLE_LENGTH = 1.7; // along z
const TABLE_WIDTH = 0.8; // along x
const TABLE_TOP_Y = 0.98;

/** Same stool as the BriDecor pantry. `backDir` is the side (+1/-1 on x) of the backrest. */
const stool = (origin: Vec3, backDir: 1 | -1): PartSpec[] => {
  const parts: PartSpec[] = [box([0.36, 0.065, 0.38], addVec(origin, [0, 0.74, 0]), C.rattan)];
  for (const [dx, dz] of [
    [0.14, 0.15],
    [0.14, -0.15],
    [-0.14, 0.15],
    [-0.14, -0.15],
  ]) {
    parts.push(box([0.035, 0.74, 0.035], addVec(origin, [dx, 0.37, dz]), C.black));
  }
  parts.push(box([0.3, 0.025, 0.025], addVec(origin, [0, 0.31, 0.15]), C.black));
  parts.push(box([0.045, 0.5, 0.42], addVec(origin, [0.19 * backDir, 1.02, 0]), C.rattan));
  parts.push(box([0.035, 0.54, 0.035], addVec(origin, [0.2 * backDir, 0.98, 0.19]), C.black));
  parts.push(box([0.035, 0.54, 0.035], addVec(origin, [0.2 * backDir, 0.98, -0.19]), C.black));
  parts.push(box([0.035, 0.035, 0.42], addVec(origin, [0.2 * backDir, 1.24, 0]), C.black));
  return parts;
};

const pantryTable = (): PartSpec[] => {
  const [ox, , oz] = TABLE_ORIGIN;
  const parts: PartSpec[] = [
    // White quartz top
    box([TABLE_WIDTH, 0.05, TABLE_LENGTH], [ox, TABLE_TOP_Y - 0.025, oz], C.marble),
    // Oak side panels + stretcher, like the pantry bar base
    box([0.06, TABLE_TOP_Y - 0.05, TABLE_LENGTH - 0.3], [ox - TABLE_WIDTH / 2 + 0.15, (TABLE_TOP_Y - 0.05) / 2, oz], C.oak),
    box([0.06, TABLE_TOP_Y - 0.05, TABLE_LENGTH - 0.3], [ox + TABLE_WIDTH / 2 - 0.15, (TABLE_TOP_Y - 0.05) / 2, oz], C.oak),
    box([TABLE_WIDTH - 0.3, 0.06, 0.05], [ox, 0.5, oz], C.oak),
  ];
  // Two stools per long side, facing the table.
  const sideX = TABLE_WIDTH / 2 + 0.3;
  for (const dz of [-0.4, 0.4]) {
    parts.push(...stool([ox - sideX, 0, oz + dz], -1)); // west side, faces +x
    parts.push(...stool([ox + sideX, 0, oz + dz], 1)); // east side, faces -x
  }
  return parts;
};

const geoLayout = mergeParts([...partition(WALL_Z, true), ...partition(BACK_WALL_Z, false), ...backLockers(), ...pantryTable()], true);
const matLayout = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 });

const LayoutDecorComponent: React.FC = () => (
  <mesh geometry={geoLayout} material={matLayout} castShadow receiveShadow />
);

/** Static decor; props-less + memo means it renders once. */
export const LayoutDecor = React.memo(LayoutDecorComponent);
