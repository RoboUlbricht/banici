/**
 * Ekonomika revíru – zásoba rudy v bani, medzisklady, stav huty a štatistiky.
 */
class Economy {
  constructor(
    maxMineOre = 240,
    initialDepots = { portalRawOre: 2, portalWaste: 2, stupaRawOre: 1, stupaConc: 0 }
  ) {
    this.maxMineOre = maxMineOre;
    this.initialDepots = { ...initialDepots };
    this.mineOreLeft = maxMineOre;
    this.depots = {};
    this.smelter = {};
    this.stats = {};
    this.reset();
  }

  configure(maxMineOre, initialDepots) {
    this.maxMineOre = maxMineOre;
    this.initialDepots = { ...initialDepots };
    this.reset();
  }

  reset() {
    this.mineOreLeft = this.maxMineOre;
    this.depots = {
      portalRawOre: 0,
      portalWaste: 0,
      stupaRawOre: 0,
      stupaConc: 0,
      smelterConc: 0,
      smelterMetal: 0,
      ...this.initialDepots
    };
    this.smelter = {
      active: false,
      progress: 0,
      duration: TIMING.SMELT_TICKS,
      batchSize: TIMING.SMELT_BATCH_SIZE
    };
    this.stats = {
      oreSold: 0,
      metalSold: 0,
      wasteDumped: 0,
      coinsEarned: 0
    };
  }

  get oreReservePercent() {
    return Math.round((this.mineOreLeft / this.maxMineOre) * 100);
  }

  extractOre() {
    if (this.mineOreLeft <= 0) return false;
    this.mineOreLeft--;
    return true;
  }

  depositAtPortal(rawAmount, wasteAmount) {
    this.depots.portalRawOre += rawAmount;
    this.depots.portalWaste += wasteAmount;
  }

  takeWasteFromPortal(maxAmount = 3) {
    const take = Math.min(maxAmount, this.depots.portalWaste);
    this.depots.portalWaste -= take;
    return take;
  }

  takeRawOreFromPortal(maxAmount = 3) {
    const take = Math.min(maxAmount, this.depots.portalRawOre);
    this.depots.portalRawOre -= take;
    return take;
  }

  depositRawOreAtStupa(amount) {
    this.depots.stupaRawOre += amount;
  }

  takeConcentrateFromStupa(maxAmount = 3) {
    const take = Math.min(maxAmount, this.depots.stupaConc);
    this.depots.stupaConc -= take;
    return take;
  }

  stampOre() {
    if (this.depots.stupaRawOre <= 0) return false;
    this.depots.stupaRawOre--;
    this.depots.stupaConc++;
    return true;
  }

  depositConcentrateAtSmelter(amount) {
    this.depots.smelterConc += amount;
  }

  canStartSmelting() {
    return !this.smelter.active && this.depots.smelterConc >= this.smelter.batchSize;
  }

  startSmelting() {
    if (!this.canStartSmelting()) return false;
    this.depots.smelterConc -= this.smelter.batchSize;
    this.smelter.active = true;
    this.smelter.progress = 0;
    return true;
  }

  advanceSmelting() {
    if (!this.smelter.active) return false;
    this.smelter.progress++;
    if (this.smelter.progress >= this.smelter.duration) {
      this.smelter.active = false;
      this.smelter.progress = 0;
      this.depots.smelterMetal += TIMING.SMELT_OUTPUT_METAL;
      return true;
    }
    return false;
  }

  takeMetalFromSmelter(maxAmount = 3) {
    const take = Math.min(maxAmount, this.depots.smelterMetal);
    this.depots.smelterMetal -= take;
    return take;
  }

  recordWasteDumped() {
    this.stats.wasteDumped++;
  }

  distributeWage(earned, workers) {
    const share = Math.max(1, Math.floor(earned / workers.length));
    workers.forEach(worker => {
      worker.coins += share;
    });
  }

  sellConcentrate(amount, workers) {
    const earned = amount * 5;
    this.stats.oreSold += amount;
    this.stats.coinsEarned += earned;
    this.distributeWage(earned, workers);
    return earned;
  }

  sellMetal(amount, workers) {
    const earned = amount * 15;
    this.stats.metalSold += amount;
    this.stats.coinsEarned += earned;
    this.distributeWage(earned, workers);
    return earned;
  }
}
