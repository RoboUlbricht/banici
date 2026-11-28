/**
 * Základné konštanty mapy, typov buniek, nákladu a časovania simulácie.
 */
const TILE = {
  MEADOW: 0,
  ROCK: 1,
  FACE: 2,
  HEAP: 3,
  SHOP: 4,
  HOUSE: 5,
  PATH: 6,
  TUNNEL: 7,
  PORTAL: 8,
  STUPA: 9,
  WATER: 'W',
  SMELTER: 'H'
};

const CARGO = {
  RAW: 'raw',
  WASTE: 'waste',
  CONC: 'conc',
  METAL: 'metal'
};

const CARGO_NAMES = {
  [CARGO.RAW]: 'Hrubá ruda',
  [CARGO.WASTE]: 'Hlušina',
  [CARGO.CONC]: 'Koncentrát',
  [CARGO.METAL]: 'Kov'
};

const TIMING = {
  MINUTES_PER_TICK: 5,
  DIG_TICKS_MIN: 10,
  DIG_TICKS_MAX: 12,
  EAT_TICKS: 2,
  STAMP_TICKS: 4,
  SMELT_BATCH_SIZE: 6,
  SMELT_OUTPUT_METAL: 3,
  SMELT_TICKS: 72,
  HUNGER_PER_TICK: 0.35,
  ENERGY_DRAIN_BASE: 0.30,
  ENERGY_DRAIN_DIG: 0.25,
  ENERGY_DRAIN_STAMP: 0.18,
  ENERGY_DRAIN_SMELT: 0.22,
  ENERGY_RECOVERY_SLEEP: 1.2
};
