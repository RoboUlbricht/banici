/**
 * Simulačné hodiny – počítajú tiky (5 minút / tick), hodiny, dni a striedanie dňa/noci.
 */
class SimulationClock {
  constructor() {
    this.tick = 0;
  }

  reset() {
    this.tick = 0;
  }

  advance() {
    this.tick++;
  }

  get totalMinutes() {
    return 6 * 60 + this.tick * TIMING.MINUTES_PER_TICK;
  }

  get day() {
    return 1 + Math.floor(this.totalMinutes / (24 * 60));
  }

  get hour() {
    return Math.floor((this.totalMinutes % (24 * 60)) / 60);
  }

  get minute() {
    return this.totalMinutes % 60;
  }

  get isNight() {
    return this.hour >= 20 || this.hour < 6;
  }

  get formattedTime() {
    return `${String(this.hour).padStart(2, '0')}:${String(this.minute).padStart(2, '0')}`;
  }
}
