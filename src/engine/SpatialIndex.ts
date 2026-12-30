import type { CelestialNode, CelestialType } from '../types/universe';

const DETAIL_PRIORITY: Record<CelestialType, number> = {
  moon: 5,
  planet: 4,
  star: 3,
  solar_system: 2,
  galaxy: 1
};

/**
 * Lightweight uniform spatial hash grid for O(1) viewport culling
 * and precision hit-testing across thousands of celestial nodes at any zoom level.
 */
export class SpatialIndex {
  private readonly cellSize: number;
  private readonly buckets = new Map<string, CelestialNode[]>();

  constructor(cellSize = 260) {
    this.cellSize = cellSize;
  }

  rebuild(nodes: CelestialNode[]): void {
    this.buckets.clear();
    const inv = 1 / this.cellSize;
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      const cx = Math.floor(n.x * inv);
      const cy = Math.floor(n.y * inv);
      const key = `${cx},${cy}`;
      let list = this.buckets.get(key);
      if (!list) {
        list = [];
        this.buckets.set(key, list);
      }
      list.push(n);
    }
  }

  queryRect(minX: number, minY: number, maxX: number, maxY: number): CelestialNode[] {
    const inv = 1 / this.cellSize;
    const x0 = Math.floor(minX * inv);
    const y0 = Math.floor(minY * inv);
    const x1 = Math.floor(maxX * inv);
    const y1 = Math.floor(maxY * inv);
    const out: CelestialNode[] = [];

    for (let cy = y0; cy <= y1; cy++) {
      for (let cx = x0; cx <= x1; cx++) {
        const list = this.buckets.get(`${cx},${cy}`);
        if (!list) continue;
        for (let i = 0; i < list.length; i++) {
          const n = list[i];
          if (n.x >= minX && n.x <= maxX && n.y >= minY && n.y <= maxY) {
            out.push(n);
          }
        }
      }
    }
    return out;
  }

  /**
   * Precision hit-test supporting:
   * - Full visual radius at max zoom (even large galaxies/solar systems)
   * - Label bounding-box hit-testing right underneath each node
   * - Magnetic nearest-node snap within screen-space comfort radius
   * - Finer-detail priority (moon > planet > star > solar_system > galaxy) when overlapping
   */
  hitTest(
    worldX: number,
    worldY: number,
    scale: number,
    isNodeVisible: (node: CelestialNode) => boolean
  ): CelestialNode | null {
    // Always pad generously enough to catch large galaxy spheres (r=44) and label boxes at max zoom
    const padWorld = Math.max(72, 46 / scale);
    const candidates = this.queryRect(
      worldX - padWorld,
      worldY - padWorld,
      worldX + padWorld,
      worldY + padWorld
    );

    let best: CelestialNode | null = null;
    let bestScore = -Infinity;

    for (let i = 0; i < candidates.length; i++) {
      const n = candidates[i];
      if (!isNodeVisible(n)) continue;

      const dx = n.x - worldX;
      const dy = n.y - worldY;
      const dist = Math.hypot(dx, dy);

      // Visual core + generous screen-space magnetic halo (at least 22px screen radius)
      const bodyHitRadius = Math.max(n.radius + 10 / scale, 22 / scale);
      const isDirectBodyHit = dist <= bodyHitRadius;

      // Also allow clicking directly on the node's label right below its sphere
      const approxLabelHalfW = Math.min(90, Math.max(28, n.name.length * 3.4)) / scale;
      const labelTop = n.y + n.radius + 4 / scale;
      const labelBottom = labelTop + 18 / scale;
      const isLabelHit =
        Math.abs(worldX - n.x) <= approxLabelHalfW &&
        worldY >= labelTop &&
        worldY <= labelBottom;

      if (!isDirectBodyHit && !isLabelHit) continue;

      // Higher score wins: direct core hits beat label hits; finer detail nodes beat huge background parents; closer center wins
      const normalizedDist = dist / Math.max(1, bodyHitRadius);
      const priorityBonus = DETAIL_PRIORITY[n.type] * 0.45;
      const hitKindBonus = isDirectBodyHit ? 2.0 : 0.9;
      const score = hitKindBonus + priorityBonus - normalizedDist;

      if (score > bestScore) {
        bestScore = score;
        best = n;
      }
    }
    return best;
  }
}
