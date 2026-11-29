/**
 * Mapa banského revíru, zásoby rudy na čelbách a dreva v lese, lokálne sklady pri ústiach štôlní, správa háld a BFS pathfinding.
 */
class MineMap {
  constructor(layout, totalOre = 0, initialPortalDepots = { raw: 0, waste: 0 }, totalWood = 0) {
    this.layout = [];
    this.totalOre = totalOre;
    this.totalWood = totalWood;
    this.initialPortalDepots = { ...initialPortalDepots };
    this.rows = 0;
    this.cols = 0;
    this.grid = [];
    this.heapLevels = [];
    this.oreLevels = [];
    this.woodLevels = [];
    this.portalDepots = [];
    this.portals = [];
    this.smelters = [];
    this.forests = [];
    this.kilns = [];
    this.loadLayout(layout, totalOre, initialPortalDepots, totalWood);
  }

  loadLayout(layout, totalOre = this.totalOre, initialPortalDepots = this.initialPortalDepots, totalWood = 0) {
    this.layout = layout;
    this.totalOre = totalOre;
    this.totalWood = totalWood;
    this.initialPortalDepots = { ...initialPortalDepots };
    this.rows = layout.length;
    this.cols = layout[0].length;
    this.reset();
  }

  reset() {
    const specialChars = new Set([TILE.WATER, TILE.SMELTER, TILE.FOREST, TILE.KILN]);
    this.grid = this.layout.map(row =>
      row.split('').map(ch => (specialChars.has(ch) ? ch : Number(ch)))
    );
    this.heapLevels = Array.from({ length: this.rows }, () => Array(this.cols).fill(0));
    this.oreLevels = Array.from({ length: this.rows }, () => Array(this.cols).fill(0));
    this.woodLevels = Array.from({ length: this.rows }, () => Array(this.cols).fill(0));
    this.portalDepots = Array.from({ length: this.rows }, () => Array(this.cols).fill(null));
    this.portals = [];
    this.smelters = [];
    this.forests = [];
    this.kilns = [];

    const faces = [];
    for (let y = 0; y < this.rows; y++) {
      for (let x = 0; x < this.cols; x++) {
        const cell = this.grid[y][x];
        if (cell === TILE.HEAP) {
          this.heapLevels[y][x] = 2;
        } else if (cell === TILE.FACE) {
          faces.push([x, y]);
        } else if (cell === TILE.PORTAL) {
          this.portalDepots[y][x] = { raw: 0, waste: 0 };
          this.portals.push({ x, y });
        } else if (cell === TILE.SMELTER) {
          this.smelters.push({ x, y });
        } else if (cell === TILE.FOREST) {
          this.forests.push({ x, y });
        } else if (cell === TILE.KILN) {
          this.kilns.push({ x, y });
        }
      }
    }

    if (faces.length > 0 && this.totalOre > 0) {
      const base = Math.floor(this.totalOre / faces.length);
      let rem = this.totalOre % faces.length;
      for (const [fx, fy] of faces) {
        this.oreLevels[fy][fx] = base + (rem > 0 ? 1 : 0);
        if (rem > 0) rem--;
      }
    }

    if (this.forests.length > 0 && this.totalWood > 0) {
      const base = Math.floor(this.totalWood / this.forests.length);
      let rem = this.totalWood % this.forests.length;
      for (const f of this.forests) {
        this.woodLevels[f.y][f.x] = base + (rem > 0 ? 1 : 0);
        if (rem > 0) rem--;
      }
    }

    if (this.portals.length > 0) {
      for (let i = 0; i < this.initialPortalDepots.raw; i++) {
        const p = this.portals[i % this.portals.length];
        this.portalDepots[p.y][p.x].raw++;
      }
      for (let i = 0; i < this.initialPortalDepots.waste; i++) {
        const p = this.portals[i % this.portals.length];
        this.portalDepots[p.y][p.x].waste++;
      }
    }
  }

  isInside(x, y) {
    return x >= 0 && x < this.cols && y >= 0 && y < this.rows;
  }

  getTile(x, y) {
    return this.grid[y][x];
  }

  getOreAt(x, y) {
    return this.oreLevels[y][x];
  }

  extractOreAt(x, y) {
    if (this.oreLevels[y][x] <= 0) return false;
    this.oreLevels[y][x]--;
    if (this.oreLevels[y][x] === 0 && this.grid[y][x] === TILE.FACE) {
      this.grid[y][x] = TILE.TUNNEL;
    }
    return true;
  }

  getWoodAt(x, y) {
    return this.woodLevels[y][x];
  }

  extractWoodAt(x, y) {
    if (this.woodLevels[y][x] <= 0) return false;
    this.woodLevels[y][x]--;
    return true;
  }

  hasForestWithWood() {
    return this.forests.some(f => this.woodLevels[f.y][f.x] > 0);
  }

  getTotalWoodLeft() {
    return this.forests.reduce((sum, f) => sum + this.woodLevels[f.y][f.x], 0);
  }

  getPortalDepotAt(x, y) {
    if (!this.isInside(x, y)) return { raw: 0, waste: 0 };
    return this.portalDepots[y][x] || { raw: 0, waste: 0 };
  }

  depositAtPortal(x, y, rawAmount, wasteAmount) {
    const depot = this.portalDepots[y]?.[x];
    if (!depot) return;
    depot.raw += rawAmount;
    depot.waste += wasteAmount;
  }

  takeWasteFromPortal(x, y, maxAmount = 3) {
    const depot = this.portalDepots[y]?.[x];
    if (!depot) return 0;
    const take = Math.min(maxAmount, depot.waste);
    depot.waste -= take;
    return take;
  }

  takeRawOreFromPortal(x, y, maxAmount = 3) {
    const depot = this.portalDepots[y]?.[x];
    if (!depot) return 0;
    const take = Math.min(maxAmount, depot.raw);
    depot.raw -= take;
    return take;
  }

  hasPortalWithWaste(minAmount = 2) {
    return this.portals.some(p => this.portalDepots[p.y][p.x].waste >= minAmount);
  }

  hasPortalWithRawOre(minAmount = 2) {
    return this.portals.some(p => this.portalDepots[p.y][p.x].raw >= minAmount);
  }

  hasPortalWithAnyCargo() {
    return this.portals.some(p => {
      const d = this.portalDepots[p.y][p.x];
      return d.raw > 0 || d.waste > 0;
    });
  }

  get hasSmelter() {
    return this.smelters.length > 0;
  }

  get hasForest() {
    return this.forests.length > 0;
  }

  get hasKiln() {
    return this.kilns.length > 0;
  }

  isWalkable(x, y) {
    if (!this.isInside(x, y)) return false;
    const cell = this.grid[y][x];
    // Nepriechodná je skala (1) aj hlboký potok (W)
    return cell !== TILE.ROCK && cell !== TILE.WATER;
  }

  /**
   * BFS - Prehľadávanie do šírky k najbližšiemu políčku typu targetType spĺňajúcemu predicate.
   */
  findNextStep(startX, startY, targetType, predicate = null) {
    const isTarget = (x, y) => this.grid[y][x] === targetType && (!predicate || predicate(x, y));

    if (isTarget(startX, startY)) {
      return { x: startX, y: startY, arrived: true };
    }

    const queue = [[startX, startY]];
    const cameFrom = new Map();
    const key = (x, y) => `${x},${y}`;
    cameFrom.set(key(startX, startY), null);

    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];

    while (queue.length > 0) {
      const [cx, cy] = queue.shift();

      if (isTarget(cx, cy)) {
        let curr = [cx, cy];
        while (true) {
          const prev = cameFrom.get(key(curr[0], curr[1]));
          if (!prev || (prev[0] === startX && prev[1] === startY)) {
            return { x: curr[0], y: curr[1], arrived: false };
          }
          curr = prev;
        }
      }

      for (const [dx, dy] of dirs) {
        const nx = cx + dx;
        const ny = cy + dy;
        if (!this.isWalkable(nx, ny)) continue;

        const k = key(nx, ny);
        if (!cameFrom.has(k)) {
          cameFrom.set(k, [cx, cy]);
          queue.push([nx, ny]);
        }
      }
    }

    return { x: startX, y: startY, arrived: false };
  }

  /**
   * Vysype jednotku hlušiny na haldu; pri preplnení sa zosype na susedné políčko.
   * Vráti true, ak nastal zosyp.
   */
  dumpWasteAt(x, y) {
    this.heapLevels[y][x]++;

    if (this.heapLevels[y][x] > 12) {
      const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      for (const [dx, dy] of dirs) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx > 0 && nx < this.cols - 1 && ny > 0 && ny < this.rows - 1) {
          if (this.grid[ny][nx] === TILE.MEADOW || this.grid[ny][nx] === TILE.PATH) {
            this.grid[ny][nx] = TILE.HEAP;
            this.heapLevels[ny][nx] = 1;
            this.heapLevels[y][x] -= 3;
            return true;
          }
        }
      }
    }

    return false;
  }
}
