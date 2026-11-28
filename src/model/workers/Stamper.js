/**
 * Stupník – obsluhuje stupu a drví hrubú rudu na koncentrát.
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

  chooseWorkGoal(_world) {
    return { targetType: TILE.STUPA, moveLabel: 'Ide obsluhovať stupu' };
  }

  performWork(targetType, world) {
    if (targetType !== TILE.STUPA) return;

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
