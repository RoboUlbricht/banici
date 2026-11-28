/**
 * Vstupný bod aplikácie.
 */
window.addEventListener('load', () => {
  const params = new URLSearchParams(window.location.search);
  const requestedId = params.get('world');
  const initialPreset = WORLD_PRESETS.find(p => p.id === requestedId) || WORLD_PRESETS[0];

  const world = new World(initialPreset);
  const renderer = new CanvasRenderer(
    document.getElementById('simCanvas'),
    document.getElementById('canvasWrapper')
  );
  const ui = new UIPanel(document);
  const app = new SimulationApp(world, renderer, ui, WORLD_PRESETS, document);

  app.init();
});
