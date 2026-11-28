/**
 * Drevorubač – ťaží drevo v lese, vypaľuje ho v milieri na drevené uhlie a odnáša ho do huty alebo do obchodu.
 */
class Lumberjack extends Worker {
  constructor(config) {
    super({
      ...config,
      role: 'Drevorubač',
      helmet: '#22c55e'
    });
    this.chopTicks = 0;
    this.chopDuration = 0;
  }

  onMove() {
    super.onMove();
    this.chopTicks = 0;
    this.chopDuration = 0;
  }

  randomChopDuration() {
    const span = TIMING.CHOP_TICKS_MAX - TIMING.CHOP_TICKS_MIN + 1;
    return TIMING.CHOP_TICKS_MIN + Math.floor(Math.random() * span);
  }

  chooseWorkGoal(world) {
    if (this.hasCargo) {
      if (this.cargoType === CARGO.CHARCOAL) {
        if (world.map.hasSmelter && world.economy.hasSmelterCharcoalSpace()) {
          return { targetType: TILE.SMELTER, moveLabel: 'Nesie uhlie do huty' };
        }
        return { targetType: TILE.SHOP, moveLabel: 'Nesie uhlie do obchodu' };
      }

      if (this.cargoType === CARGO.WOOD) {
        if (this.cargoAmt >= 3 || !world.map.hasForestWithWood()) {
          return { targetType: TILE.KILN, moveLabel: 'Nesie drevo do miliera' };
        }
        return {
          targetType: TILE.FOREST,
          moveLabel: 'Kráča k ďalšiemu stromu',
          targetFilter: (x, y) => world.map.getWoodAt(x, y) > 0
        };
      }
    }

    const { depots } = world.economy;
    if (depots.kilnCharcoal > 0) {
      return { targetType: TILE.KILN, moveLabel: 'Ide po drevené uhlie do miliera' };
    }
    if (world.economy.canStartKiln()) {
      return { targetType: TILE.KILN, moveLabel: 'Ide zapáliť milier' };
    }
    if (world.economy.kiln.active) {
      return { targetType: TILE.KILN, moveLabel: 'Ide vypaľovať milier' };
    }
    if (world.map.hasForestWithWood()) {
      return {
        targetType: TILE.FOREST,
        moveLabel: 'Kráča do lesa po drevo',
        targetFilter: (x, y) => world.map.getWoodAt(x, y) > 0
      };
    }

    return { targetType: TILE.KILN, moveLabel: 'Les vyťažený – bez práce' };
  }

  performWork(targetType, world) {
    if (targetType === TILE.FOREST) {
      if (world.map.getWoodAt(this.x, this.y) <= 0) {
        this.chopTicks = 0;
        this.chopDuration = 0;
        this.state = 'idle';
        this.action = 'Strom vyťažený';
        return;
      }

      if (this.chopDuration === 0) {
        this.chopDuration = this.randomChopDuration();
      }

      this.state = 'chopping';
      this.energy = Math.max(0, this.energy - TIMING.ENERGY_DRAIN_CHOP);
      this.chopTicks++;

      if (this.chopTicks < this.chopDuration) {
        this.action = `Rúbe drevo (${this.chopTicks}/${this.chopDuration})`;
        return;
      }

      this.chopTicks = 0;
      this.chopDuration = 0;
      world.extractWoodAt(this.x, this.y);
      this.cargoType = CARGO.WOOD;
      this.cargoAmt++;
      this.action = 'Narúbal drevo';
      return;
    }

    if (targetType === TILE.KILN) {
      if (this.hasCargo && this.cargoType === CARGO.WOOD) {
        world.economy.depositWoodAtKiln(this.cargoAmt);
        this.clearCargo();
        this.action = 'Zložil drevo do miliera';
        if (world.economy.canStartKiln()) {
          world.startKiln();
          this.state = 'burning';
          this.action = 'Zapálil milier';
        }
        return;
      }

      if (!this.hasCargo && world.economy.depots.kilnCharcoal > 0) {
        const take = world.economy.takeCharcoalFromKiln(3);
        this.setCargo(CARGO.CHARCOAL, take);
        this.action = 'Naložil drevené uhlie';
        return;
      }

      if (world.economy.canStartKiln()) {
        world.startKiln();
        this.state = 'burning';
        this.action = 'Zapálil milier';
        return;
      }

      if (world.economy.kiln.active) {
        this.state = 'burning';
        const { progress, duration } = world.economy.kiln;
        const pct = Math.round((progress / duration) * 100);
        this.action = `Vypaľuje milier (${pct}%)`;
        return;
      }

      this.state = 'idle';
      this.action = !world.map.hasForestWithWood() && world.economy.depots.kilnWood === 0
        ? ((this.hunger >= 90 && this.coins < 2) ? 'Hladuje (bez grošov)' : 'Les vyťažený')
        : `Čaká na drevo (${world.economy.depots.kilnWood}/${world.economy.kiln.batchSize})`;
      return;
    }

    if (targetType === TILE.SMELTER && this.cargoType === CARGO.CHARCOAL && this.hasCargo) {
      const deposited = world.economy.depositCharcoalAtSmelter(this.cargoAmt);
      if (deposited > 0) {
        this.cargoAmt -= deposited;
        if (this.cargoAmt <= 0) {
          this.clearCargo();
          this.action = 'Zložil uhlie v hute';
        } else {
          this.action = 'Huta plná, zvyšok nesie do obchodu';
        }
      } else {
        this.action = 'Huta je plná uhlia';
      }
      return;
    }

    if (targetType === TILE.SHOP && this.cargoType === CARGO.CHARCOAL && this.hasCargo) {
      const amount = this.cargoAmt;
      const earned = world.economy.sellCharcoal(amount, world.workers);
      world.addLog(`${this.name} predal ${amount} ks dreveného uhlia (+${earned} gr.).`);
      this.clearCargo();
      this.action = 'Predal drevené uhlie';
    }
  }
}
