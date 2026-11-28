/**
 * Behač – rozváža hlušinu na haldu, rudu do stupy a koncentrát do výkupne.
 */
class Hauler extends Worker {
  constructor(config) {
    super({
      ...config,
      role: 'Behač',
      helmet: '#f8fafc'
    });
  }

  chooseWorkGoal(world) {
    if (this.hasCargo) {
      if (this.cargoType === CARGO.WASTE) {
        return { targetType: TILE.HEAP, moveLabel: 'Vezie hlušinu na haldu' };
      }
      if (this.cargoType === CARGO.RAW) {
        return { targetType: TILE.STUPA, moveLabel: 'Vezie rudu do stupy' };
      }
      if (this.cargoType === CARGO.CONC) {
        return { targetType: TILE.SHOP, moveLabel: 'Vezie koncentrát do výkupne' };
      }
    }

    // Prázdny huntík -> vyberie najurgentnejšiu prepravu z konkrétneho skladu
    const { stupaConc, portalWaste, portalRawOre } = world.economy.depots;
    if (!world.map.hasSmelter && stupaConc >= 2) {
      return { targetType: TILE.STUPA, moveLabel: 'Ide po koncentrát do stupy' };
    }

    const hasWaste = world.map.hasPortalWithWaste(2);
    const hasRaw = world.map.hasPortalWithRawOre(2);

    if (hasWaste && (!hasRaw || portalWaste >= portalRawOre)) {
      return {
        targetType: TILE.PORTAL,
        moveLabel: 'Ide po hlušinu k štôlni',
        targetFilter: (x, y) => world.map.getPortalDepotAt(x, y).waste >= 2
      };
    }

    if (hasRaw) {
      return {
        targetType: TILE.PORTAL,
        moveLabel: 'Ide po rudu k štôlni',
        targetFilter: (x, y) => world.map.getPortalDepotAt(x, y).raw >= 2
      };
    }

    if (world.map.hasPortalWithAnyCargo()) {
      return {
        targetType: TILE.PORTAL,
        moveLabel: 'Čaká s huntíkom pri štôlni',
        targetFilter: (x, y) => {
          const d = world.map.getPortalDepotAt(x, y);
          return d.raw > 0 || d.waste > 0;
        }
      };
    }

    return { targetType: TILE.PORTAL, moveLabel: 'Čaká s huntíkom pri štôlni' };
  }

  performWork(targetType, world) {
    if (targetType === TILE.PORTAL && !this.hasCargo) {
      const local = world.map.getPortalDepotAt(this.x, this.y);
      if (local.waste >= 2 && local.waste >= local.raw) {
        const take = world.takeWasteFromPortal(this.x, this.y, 3);
        this.setCargo(CARGO.WASTE, take);
        this.action = 'Naložil hlušinu';
      } else if (local.raw >= 2) {
        const take = world.takeRawOreFromPortal(this.x, this.y, 3);
        this.setCargo(CARGO.RAW, take);
        this.action = 'Naložil hrubú rudu';
      } else {
        this.action = 'Čaká na náklad';
      }
      return;
    }

    if (targetType === TILE.HEAP) {
      this.state = 'dumping';
      this.action = 'Sype hlušinu na haldu';
      for (let i = 0; i < this.cargoAmt; i++) {
        world.dumpWasteAt(this.x, this.y);
      }
      this.clearCargo();
      return;
    }

    if (targetType === TILE.STUPA) {
      if (this.cargoType === CARGO.RAW && this.hasCargo) {
        world.economy.depositRawOreAtStupa(this.cargoAmt);
        this.clearCargo();
        this.action = 'Zložil rudu v stupe';
      } else if (!world.map.hasSmelter && !this.hasCargo && world.economy.depots.stupaConc >= 2) {
        const take = world.economy.takeConcentrateFromStupa(3);
        this.setCargo(CARGO.CONC, take);
        this.action = 'Naložil koncentrát';
      }
      return;
    }

    if (targetType === TILE.SHOP && this.cargoType === CARGO.CONC && this.hasCargo) {
      const amount = this.cargoAmt;
      const earned = world.economy.sellConcentrate(amount, world.workers);
      world.addLog(`${this.name} predal ${amount} voz. koncentrátu (+${earned} gr.).`);
      this.clearCargo();
      this.action = 'Predal koncentrát';
    }
  }
}
