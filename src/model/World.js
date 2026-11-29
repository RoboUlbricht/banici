/**
 * Hlavný model simulovaného sveta – drží hodiny, mapu, ekonomiku, pracovníkov a denník udalostí.
 */
class World {
  constructor(preset = WORLD_PRESETS[0]) {
    this.preset = preset;
    this.clock = new SimulationClock();
    this.map = new MineMap(
      preset.layout,
      preset.maxMineOre,
      {
        raw: preset.initialDepots.portalRawOre || 0,
        waste: preset.initialDepots.portalWaste || 0
      },
      preset.maxForestWood || 0
    );
    this.economy = new Economy(preset.maxMineOre, preset.initialDepots);
    this.workers = [];
    this.logs = [];
    this.reset();
  }

  loadPreset(preset) {
    this.preset = preset;
    this.map.loadLayout(
      preset.layout,
      preset.maxMineOre,
      {
        raw: preset.initialDepots.portalRawOre || 0,
        waste: preset.initialDepots.portalWaste || 0
      },
      preset.maxForestWood || 0
    );
    this.economy.configure(preset.maxMineOre, preset.initialDepots);
    this.reset();
  }

  createWorker(spec) {
    switch (spec.type) {
      case 'digger':
        return new Digger(spec);
      case 'hauler':
        return new Hauler(spec);
      case 'stamper':
        return new Stamper(spec);
      case 'smelter':
        return new Smelter(spec);
      case 'lumberjack':
        return new Lumberjack(spec);
      default:
        throw new Error(`Neznámy typ pracovníka: ${spec.type}`);
    }
  }

  reset() {
    this.clock.reset();
    this.map.reset();
    this.economy.reset();
    this.logs = [];
    this.workers = this.preset.workers.map(spec => this.createWorker(spec));
    this.addLog(`Ranná zmena nastúpila do revíru (${this.preset.name}).`);
  }

  addLog(text) {
    this.logs.unshift(`[${this.clock.formattedTime}] ${text}`);
    if (this.logs.length > 30) {
      this.logs.pop();
    }
  }

  extractOreAt(x, y) {
    if (!this.map.extractOreAt(x, y)) return false;
    this.economy.extractOre();
    if (this.map.getOreAt(x, y) === 0) {
      if (this.economy.mineOreLeft === 0) {
        this.addLog('Všetka ruda v revíre bola vyťažená!');
      } else {
        this.addLog('Čelba vyťažená a zmenená na chodbu – kopáči postupujú ďalej.');
      }
    }
    return true;
  }

  extractWoodAt(x, y) {
    if (!this.map.extractWoodAt(x, y)) return false;
    if (this.map.getWoodAt(x, y) === 0) {
      if (!this.map.hasForestWithWood()) {
        this.addLog('Všetko drevo v lese bolo vyťažené!');
      } else {
        this.addLog('Políčko lesa je vyrúbané, drevorubač sa presúva ďalej.');
      }
    }
    return true;
  }

  depositAtPortal(x, y, rawAmount, wasteAmount) {
    this.map.depositAtPortal(x, y, rawAmount, wasteAmount);
    this.economy.depositAtPortal(rawAmount, wasteAmount);
  }

  takeWasteFromPortal(x, y, maxAmount = 3) {
    const take = this.map.takeWasteFromPortal(x, y, maxAmount);
    this.economy.depots.portalWaste -= take;
    return take;
  }

  takeRawOreFromPortal(x, y, maxAmount = 3) {
    const take = this.map.takeRawOreFromPortal(x, y, maxAmount);
    this.economy.depots.portalRawOre -= take;
    return take;
  }

  startSmelting() {
    if (!this.economy.startSmelting(this.map.hasKiln)) return false;
    this.addLog('Huta začala taviť dávku koncentrátu.');
    return true;
  }

  advanceSmelting() {
    const finished = this.economy.advanceSmelting();
    if (finished) {
      this.addLog(`Huta dokončila tavbu (+${TIMING.SMELT_OUTPUT_METAL} ks kovu).`);
    }
    return finished;
  }

  startKiln() {
    if (!this.economy.startKiln()) return false;
    this.addLog('Milier bol zapálený (vypaľovanie potrvá 3 dni).');
    return true;
  }

  dumpWasteAt(x, y) {
    this.economy.recordWasteDumped();
    const collapsed = this.map.dumpWasteAt(x, y);
    if (collapsed) {
      this.addLog('Halda sa zosypala na susedné políčko!');
    }
  }

  step() {
    this.clock.advance();

    if (this.economy.advanceKiln()) {
      this.addLog(`Milier dohorel (+${TIMING.KILN_OUTPUT_CHARCOAL} ks dreveného uhlia).`);
    }

    for (const worker of this.workers) {
      worker.update(this);
    }
  }
}
