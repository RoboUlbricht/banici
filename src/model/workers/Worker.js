/**
 * Základná trieda pre pracovníkov v bani (Template Method pre cyklus rozhodovania a práce).
 */
class Worker {
  constructor({ id, name, role, helmet, color, x, y, energy, hunger, coins }) {
    this.id = id;
    this.name = name;
    this.role = role;
    this.helmet = helmet;
    this.color = color;
    this.x = x;
    this.y = y;
    this.energy = energy;
    this.hunger = hunger;
    this.coins = coins;
    this.cargoType = null;
    this.cargoAmt = 0;
    this.eatTicks = 0;
    this.action = 'Pripravený';
    this.state = 'idle';
    this.dir = -1;
  }

  get hasCargo() {
    return this.cargoAmt > 0;
  }

  get cargoLabel() {
    return this.hasCargo ? `${this.cargoAmt}× ${CARGO_NAMES[this.cargoType]}` : 'Prázdny';
  }

  setCargo(type, amount) {
    this.cargoType = type;
    this.cargoAmt = amount;
  }

  clearCargo() {
    this.cargoType = null;
    this.cargoAmt = 0;
  }

  onMove() {
    this.eatTicks = 0;
  }

  update(world) {
    this.hunger = Math.min(100, this.hunger + TIMING.HUNGER_PER_TICK);
    this.energy = Math.max(0, this.energy - TIMING.ENERGY_DRAIN_BASE);

    const goal = this.decideGoal(world);
    const stepInfo = world.map.findNextStep(this.x, this.y, goal.targetType, goal.targetFilter || null);

    if (!stepInfo.arrived) {
      if (stepInfo.x !== this.x) {
        this.dir = stepInfo.x > this.x ? 1 : -1;
      }
      this.x = stepInfo.x;
      this.y = stepInfo.y;
      this.onMove();
      this.action = goal.moveLabel;
      this.state = 'walking';
      return;
    }

    this.actAtTarget(goal.targetType, world);
  }

  decideGoal(world) {
    if (this.eatTicks > 0) {
      return {
        targetType: TILE.SHOP,
        moveLabel: 'Občerstvuje sa v obchode'
      };
    }

    const isNight = world.clock.isNight;

    // 1. Spoločné základné potreby (noc, vyčerpanie, hlad)
    if ((isNight || this.energy < 18) && !this.hasCargo) {
      return {
        targetType: TILE.HOUSE,
        moveLabel: isNight ? 'Ide na nocľah' : 'Vyčerpaný, ide spať'
      };
    }

    if (this.hunger >= 68 && this.coins >= 2 && !this.hasCargo) {
      return {
        targetType: TILE.SHOP,
        moveLabel: 'Ide kúpiť jedlo'
      };
    }

    // 2. Rozhodovanie podľa profesie
    return this.chooseWorkGoal(world);
  }

  actAtTarget(targetType, world) {
    if (targetType === TILE.HOUSE) {
      this.sleep();
      return;
    }

    if (targetType === TILE.SHOP) {
      this.state = 'trading';
      this.performWork(targetType, world);
      this.buyFoodIfHungry();
      return;
    }

    this.performWork(targetType, world);
  }

  sleep() {
    this.state = 'sleeping';
    this.action = 'Spí v baníckom dome';
    this.energy = Math.min(100, this.energy + TIMING.ENERGY_RECOVERY_SLEEP);
  }

  buyFoodIfHungry() {
    if (this.eatTicks > 0 || (this.hunger >= 35 && this.coins >= 2)) {
      this.eatTicks++;
      if (this.eatTicks < TIMING.EAT_TICKS) {
        this.action = `Občerstvuje sa (${this.eatTicks}/${TIMING.EAT_TICKS})`;
      } else {
        this.eatTicks = 0;
        if (this.coins >= 2) {
          this.coins -= 2;
          this.hunger = Math.max(0, this.hunger - 65);
          this.action = 'Najedol sa v obchode';
        }
      }
    }
  }

  chooseWorkGoal(_world) {
    return { targetType: TILE.HOUSE, moveLabel: 'Oddychuje' };
  }

  performWork(_targetType, _world) {
    // Prepísané v konkrétnych profesiách
  }
}
