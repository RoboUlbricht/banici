/**
 * Vstupný bod aplikácie.
 */
window.addEventListener('load', () => {
  const world = new World(WORLD_PRESETS[0]);
  const renderer = new CanvasRenderer(
    document.getElementById('simCanvas'),
    document.getElementById('canvasWrapper')
  );
  const ui = new UIPanel(document);
  const app = new SimulationApp(world, renderer, ui, WORLD_PRESETS, document);

  app.init();
});
