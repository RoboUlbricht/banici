/**
 * Hutník – taví rozdrvený koncentrát v hute na kov (po naplnení minimálnej dávky) a nosí kov do obchodu.
 */
class Smelter extends Worker {
  constructor(config) {
    super({
      ...config,
      role: 'Hutník',
      helmet: '#ef4444'
    });
  }

  chooseWorkGoal(world) {
    if (this.hasCargo && this.cargoType === CARGO.METAL) {
      return { targetType: TILE.SHOP, moveLabel: 'Nesie kov do obchodu' };
    }
    if (world.economy.depots.smelterMetal > 0) {
      return { targetType: TILE.SMELTER, moveLabel: 'Ide po hotový kov do huty' };
    }
    return { targetType: TILE.SMELTER, moveLabel: 'Ide obsluhovať hutu' };
  }

  performWork(targetType, world) {
    if (targetType === TILE.SMELTER) {
      if (!this.hasCargo && world.economy.depots.smelterMetal > 0) {
        const take = world.economy.takeMetalFromSmelter(3);
        this.setCargo(CARGO.METAL, take);
        this.action = 'Naložil kov';
        return;
      }

      if (world.economy.smelter.active) {
        this.state = 'smelting';
        this.energy = Math.max(0, this.energy - TIMING.ENERGY_DRAIN_SMELT);
        const finished = world.advanceSmelting();
        if (finished) {
          this.action = 'Dokončil tavbu kovu';
        } else {
          const { progress, duration } = world.economy.smelter;
          this.action = `Taví kov v hute (${progress}/${duration})`;
        }
        return;
      }

      const requiresCharcoal = world.map.hasKiln;
      if (world.economy.canStartSmelting(requiresCharcoal)) {
        world.startSmelting();
        this.state = 'smelting';
        this.action = 'Zapálil pec v hute';
        return;
      }

      this.state = 'idle';
      const { smelterConc, smelterCharcoal } = world.economy.depots;
      if (
        requiresCharcoal &&
        smelterConc >= world.economy.smelter.batchSize &&
        smelterCharcoal < TIMING.SMELT_CHARCOAL_COST
      ) {
        this.action = `Čaká na uhlie (${smelterCharcoal}/${TIMING.SMELT_CHARCOAL_COST})`;
      } else {
        this.action = `Čaká na koncentrát (${smelterConc}/${world.economy.smelter.batchSize})`;
      }
      return;
    }

    if (targetType === TILE.SHOP && this.cargoType === CARGO.METAL && this.hasCargo) {
      const amount = this.cargoAmt;
      const earned = world.economy.sellMetal(amount, world.workers);
      world.addLog(`${this.name} predal ${amount} ks kovu (+${earned} gr.).`);
      this.clearCargo();
      this.action = 'Predal kov';
    }
  }
}
