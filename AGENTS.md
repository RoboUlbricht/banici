# Banícky mikrosvet – Pravidlá projektu

Tento projekt je zámerne jednoduchá 2D objektová simulácia bez bundleru a bez nutnosti webového servera. Pri každej úprave dodrž tieto pravidlá:

## Architektúra a súbory
- **Bez bundleru a bez ES modulov (`import`/`export`)**: Všetky skripty sa načítavajú cez klasické `<script src="src/...">` v [banicky_mikrosvet.html](banicky_mikrosvet.html) v poradí závislostí, aby aplikácia fungovala aj cez `file://`.
- **Jeden objekt = jeden súbor**: Triedy pomenuj v **angličtine** (`PascalCase`), texty v UI a denníku píš po **slovensky**.
- **Oddelený model**: Súbory v `src/model/` a `src/data/` nesmú pristupovať k `document`, `window` ani `<canvas>`. Všetko vykresľovanie patrí do `src/view/CanvasRenderer.js`, DOM aktualizácie do `src/view/UIPanel.js` a časovač/tlačidlá do `src/app/SimulationApp.js`.

## Pravidlá simulácie
- **Časová mierka**: 1 tick = 5 minút (`TIMING.MINUTES_PER_TICK`). Chôdza = 1 políčko/tick; ťažba, drvenie, jedenie a tavenie sú viactickové akcie definované v `TIMING` (`src/constants.js`).
- **Zákon zachovania surovín**: Ruda v bani sa nikdy sama neregeneruje. Presuny medzi baňou, portálom, stupou, hutou a obchodom musia presne zachovávať počty jednotiek.
- **Lokálne zásoby na mape**: Ak existuje viac rovnakých budov (napr. čelby `TILE.FACE`, portály `TILE.PORTAL`), ich stav sa ukladá na konkrétne súradnice v `MineMap` a pracovníci používajú `findNextStep(..., targetFilter)` namiesto „teleportovania“ materiálu cez globálne počítadlo.
- **Budovy 1×1**: Budovy (`TILE.SHOP`, `TILE.STUPA`, `TILE.SMELTER`, `TILE.HOUSE`) zaberajú na mape presne **1 políčko (`1×1`)**.

## UI a overenie
- Pravý panel používa záložkový systém (`Materiál`, `Profesie`, `Log`). Nové súhrny surovín pridávaj do záložky `Materiál`.
- Po každej zmene spusti `node --check` nad upravenými súbormi a krátky Node.js test nad `World` + `WORLD_PRESETS` (bez DOM).
- Pri pridávaní nových profesií, budov alebo svetov použi skill `extend-mining-sim`.
