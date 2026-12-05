/**
 * The ELEVEX "X" mark as vector outlines (the spectrum X of the Dec 2026 logo).
 * Four arms, in units of the logo's width (x from 0 to 1, y up from 0 to 0.88540).
 * The 3D scene extrudes these into solid, sharp-edged geometry and paints the
 * faces with the logo's own colours (see /elevex-x-3d.webp).
 */
export const X_MARK_ASPECT = 0.880368; // height / width
export const X_MARK_ARMS: number[][][] = [[[0.0, 0.88037], [0.34049, 0.44018], [0.5, 0.44018], [0.5, 0.6464], [0.31902, 0.88037]], [[1.0, 0.88037], [0.68098, 0.88037], [0.5, 0.6464], [0.5, 0.44018], [0.65951, 0.44018]], [[0.0, 0.0], [0.31902, 0.0], [0.5, 0.23397], [0.5, 0.44018], [0.34049, 0.44018]], [[0.68098, 0.0], [1.0, 0.0], [0.65951, 0.44018], [0.5, 0.44018], [0.5, 0.23397]]];
