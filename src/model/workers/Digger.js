/**
 * Kopáč – ťaží rudu a hlušinu na čelbe s dostupnou rudou a vyváža rubaninu k ústiu štôlne.
 */
class Digger extends Worker {
  constructor(config) {
    super({
      ...config,
      role: 'Kopáč',
      helmet: '#f97316'
    });
    this.rawAmt = 0;
    this.wasteAmt = 0;
    this.digTicks = 0;
    this.digDuration = 0;
  }

  get cargoLabel() {
    if (!this.hasCargo) return 'Prázdny';
    if (this.rawAmt > 0 && this.wasteAmt > 0) {
      return `${this.rawAmt}× ruda, ${this.wasteAmt}× hlušina`;
    }
    if (this.rawAmt > 0) return `${this.rawAmt}× ${CARGO_NAMES[CARGO.RAW]}`;
    return `${this.wasteAmt}× ${CARGO_NAMES[CARGO.WASTE]}`;
  }

  clearCargo() {
    super.clearCargo();
    this.rawAmt = 0;
    this.wasteAmt = 0;
  }

  onMove() {
    super.onMove();
    this.digTicks = 0;
    this.digDuration = 0;
  }

  randomDigDuration() {
    const span = TIMING.DIG_TICKS_MAX - TIMING.DIG_TICKS_MIN + 1;
    return TIMING.DIG_TICKS_MIN + Math.floor(Math.random() * span);
  }

  chooseWorkGoal(world) {
    if (this.cargoAmt >= 3 || (this.hasCargo && world.economy.mineOreLeft === 0)) {
      return { targetType: TILE.PORTAL, moveLabel: 'Vyváža rubaninu k ústiu' };
    }
    if (world.economy.mineOreLeft > 0) {
      return {
        targetType: TILE.FACE,
        moveLabel: 'Kráča na čelbu',
        targetFilter: (x, y) => world.map.getOreAt(x, y) > 0
      };
    }
    return { targetType: TILE.PORTAL, moveLabel: 'Baňa vyčerpaná – bez práce' };
  }

  performWork(targetType, world) {
    if (targetType === TILE.FACE) {
      if (world.map.getOreAt(this.x, this.y) <= 0) {
        this.digTicks = 0;
        this.digDuration = 0;
        this.state = 'idle';
        this.action = 'Čelba vyťažená';
        return;
      }

      if (this.digDuration === 0) {
        this.digDuration = this.randomDigDuration();
      }

      this.state = 'mining';
      this.energy = Math.max(0, this.energy - TIMING.ENERGY_DRAIN_DIG);
      this.digTicks++;

      if (this.digTicks < this.digDuration) {
        this.action = `Kope na čelbe (${this.digTicks}/${this.digDuration})`;
        return;
      }

      this.digTicks = 0;
      this.digDuration = 0;
      this.action = 'Vykopal rubaninu';

      if (Math.random() < 0.5) {
        world.extractOreAt(this.x, this.y);
        this.rawAmt++;
        this.cargoAmt++;
        this.cargoType = CARGO.RAW;
      } else {
        if (!this.cargoType) this.cargoType = CARGO.WASTE;
        this.wasteAmt++;
        this.cargoAmt++;
      }
      return;
    }

    if (targetType === TILE.PORTAL) {
      if (this.hasCargo) {
        world.depositAtPortal(this.x, this.y, this.rawAmt, this.wasteAmt);
        this.clearCargo();
        this.action = 'Vysypal pri štôlni';
      } else if (world.economy.mineOreLeft === 0) {
        this.state = 'idle';
        this.action = (this.hunger >= 90 && this.coins < 2)
          ? 'Hladuje (bez grošov)'
          : 'Baňa vyčerpaná';
      }
    }
  }
}
