/**
 * Aplikačný ovládač – prepája World, CanvasRenderer, UIPanel a ovládacie prvky používateľa.
 */
class SimulationApp {
  constructor(world, renderer, ui, presets = [], doc = document) {
    this.world = world;
    this.renderer = renderer;
    this.ui = ui;
    this.presets = presets;

    this.worldSelect = doc.getElementById('worldSelect');
    this.toggleBtn = doc.getElementById('toggleBtn');
    this.stepBtn = doc.getElementById('stepBtn');
    this.speedSelect = doc.getElementById('speedSelect');
    this.resetBtn = doc.getElementById('resetBtn');

    this.isRunning = true;
    this.stepInterval = Number(this.speedSelect.value) || 300;
    this.timerId = null;

    this.populateWorldOptions(doc);
    this.bindEvents();
  }

  populateWorldOptions(doc) {
    if (!this.worldSelect) return;
    this.worldSelect.innerHTML = '';
    for (const preset of this.presets) {
      const option = doc.createElement('option');
      option.value = preset.id;
      option.textContent = preset.name;
      if (this.world.preset && preset.id === this.world.preset.id) {
        option.selected = true;
      }
      this.worldSelect.appendChild(option);
    }
  }

  bindEvents() {
    if (this.worldSelect) {
      this.worldSelect.addEventListener('change', (e) => this.selectWorld(e.target.value));
    }
    this.toggleBtn.addEventListener('click', () => this.toggle());
    this.stepBtn.addEventListener('click', () => this.stepOnce());
    this.speedSelect.addEventListener('change', (e) => this.setSpeed(Number(e.target.value)));
    this.resetBtn.addEventListener('click', () => this.reset());

    window.addEventListener('resize', () => {
      this.renderer.resize(this.world.map);
      this.renderer.draw(this.world);
    });
  }

  init() {
    this.world.reset();
    this.renderer.resize(this.world.map);
    this.renderAll();
    this.startLoop();
  }

  selectWorld(presetId) {
    const preset = this.presets.find(p => p.id === presetId);
    if (!preset) return;
    this.world.loadPreset(preset);
    this.renderer.resize(this.world.map);
    this.renderAll();
  }

  startLoop() {
    this.stopLoop();
    this.timerId = setInterval(() => {
      this.world.step();
      this.renderAll();
    }, this.stepInterval);
  }

  stopLoop() {
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  toggle() {
    this.isRunning = !this.isRunning;
    this.toggleBtn.textContent = this.isRunning ? 'Pauza' : 'Pokračovať';
    if (this.isRunning) {
      this.startLoop();
    } else {
      this.stopLoop();
    }
  }

  stepOnce() {
    if (this.isRunning) {
      this.isRunning = false;
      this.toggleBtn.textContent = 'Pokračovať';
      this.stopLoop();
    }
    this.world.step();
    this.renderAll();
  }

  setSpeed(ms) {
    this.stepInterval = ms;
    if (this.isRunning) {
      this.startLoop();
    }
  }

  reset() {
    this.world.reset();
    this.renderer.resize(this.world.map);
    this.renderAll();
  }

  renderAll() {
    this.ui.render(this.world);
    this.renderer.draw(this.world);
  }
}
