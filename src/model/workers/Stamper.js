/**
 * Stupník – obsluhuje stupu, drví hrubú rudu na koncentrát a vo svete s hutou nosí koncentrát do huty.
 */
class Stamper extends Worker {
  constructor(config) {
    super({
      ...config,
      role: 'Stupník',
      helmet: '#c084fc'
    });
    this.stampTicks = 0;
  }

  onMove() {
    super.onMove();
    this.stampTicks = 0;
  }

  chooseWorkGoal(world) {
    if (world.map.hasSmelter) {
      if (this.hasCargo && this.cargoType === CARGO.CONC) {
        return { targetType: TILE.SMELTER, moveLabel: 'Nesie koncentrát do huty' };
      }
      const { stupaConc, stupaRawOre } = world.economy.depots;
      if (stupaConc >= 2 || (stupaRawOre === 0 && stupaConc > 0)) {
        return { targetType: TILE.STUPA, moveLabel: 'Ide po koncentrát do stupy' };
      }
    }
    return { targetType: TILE.STUPA, moveLabel: 'Ide obsluhovať stupu' };
  }

  performWork(targetType, world) {
    if (targetType === TILE.SMELTER) {
      if (this.cargoType === CARGO.CONC && this.hasCargo) {
        world.economy.depositConcentrateAtSmelter(this.cargoAmt);
        this.clearCargo();
        this.action = 'Zložil koncentrát v hute';
      }
      return;
    }

    if (targetType !== TILE.STUPA) return;

    if (world.map.hasSmelter && !this.hasCargo) {
      const { stupaConc, stupaRawOre } = world.economy.depots;
      if (stupaConc >= 2 || (stupaRawOre === 0 && stupaConc > 0)) {
        const take = world.economy.takeConcentrateFromStupa(3);
        this.setCargo(CARGO.CONC, take);
        this.action = 'Naložil koncentrát do huty';
        return;
      }
    }

    if (world.economy.depots.stupaRawOre <= 0) {
      this.stampTicks = 0;
      this.state = 'idle';
      this.action = 'Čaká na rudu v stupe';
      return;
    }

    this.state = 'stamping';
    this.energy = Math.max(0, this.energy - TIMING.ENERGY_DRAIN_STAMP);
    this.stampTicks++;

    if (this.stampTicks < TIMING.STAMP_TICKS) {
      this.action = `Drví rudu v stupe (${this.stampTicks}/${TIMING.STAMP_TICKS})`;
      return;
    }

    this.stampTicks = 0;
    world.economy.stampOre();
    this.action = 'Vydrvil koncentrát';
  }
}
