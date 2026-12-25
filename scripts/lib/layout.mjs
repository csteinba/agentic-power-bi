// Convert a layout_contract grid into pixel positions.
const SLICER_HEIGHT = 64;

export function regionBox(canvas, grid, region) {
  const { width, height, margin, gutter, snap } = canvas;
  const [c1, r1, c2, r2] = grid.regions[region];
  const snapTo = (v) => Math.round(v / snap) * snap;
  const colPitch = (width - 2 * margin + gutter) / grid.columns;
  const rowPitch = (height - 2 * margin + gutter) / grid.rows;
  const x = snapTo(margin + (c1 - 1) * colPitch), y = snapTo(margin + (r1 - 1) * rowPitch);
  return {
    x, y,
    width: snapTo(margin + (c2 - 1) * colPitch) - gutter - x,
    height: snapTo(margin + (r2 - 1) * rowPitch) - gutter - y,
  };
}

/** Split a shared region along its longer axis. slot is 1-based. */
export function placementBox(canvas, grid, placement) {
  const box = regionBox(canvas, grid, placement.region);
  const of = placement.of ?? 1, slot = placement.slot ?? 1;
  const { gutter, snap } = canvas;
  // Dropdown slicers in a tall rail stack from the top at their natural height.
  if (placement.kind === "slicer" && (placement.slicer_type ?? "dropdown") === "dropdown" && box.height > box.width) {
    return { ...box, y: box.y + (SLICER_HEIGHT + gutter) * (slot - 1), height: SLICER_HEIGHT };
  }
  if (of === 1) return box;
  const horizontal = box.width >= box.height;
  const total = horizontal ? box.width : box.height;
  const size = Math.floor((total - gutter * (of - 1)) / of / snap) * snap;
  const offset = (size + gutter) * (slot - 1);
  // The last slot absorbs the rounding remainder so the right edge stays aligned.
  const last = slot === of ? total - offset : size;
  return horizontal ? { ...box, x: box.x + offset, width: last } : { ...box, y: box.y + offset, height: last };
}

export const cellsOf = ([c1, r1, c2, r2]) => {
  const out = [];
  for (let c = c1; c < c2; c++) for (let r = r1; r < r2; r++) out.push(`${c},${r}`);
  return out;
};
