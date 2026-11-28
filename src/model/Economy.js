/**
 * Ekonomika revíru – zásoba rudy v bani, medzisklady a štatistiky.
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
    this.depots = { ...this.initialDepots };
    this.stats = {
      oreSold: 0,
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

  recordWasteDumped() {
    this.stats.wasteDumped++;
  }

  sellConcentrate(amount, workers) {
    const earned = amount * 5;
    this.stats.oreSold += amount;
    this.stats.coinsEarned += earned;
    // Výťažok sa rozdelí ako mzda pre celú partiu
    const share = Math.max(1, Math.floor(earned / workers.length));
    workers.forEach(worker => {
      worker.coins += share;
    });
    return earned;
  }
}
