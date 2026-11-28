---
name: extend-mining-sim
description: >-
  Standardized procedure for adding new worker professions, buildings/map objects,
  resources, or world presets to the Banícky mikrosvet simulation. Use when the
  user asks to add a new profession/worker, building, resource, production step,
  or map preset.
---

# Rozširovanie Baníckeho mikrosvetu

Použi tento postup vždy, keď pridávaš do simulácie novú profesiu, objekt/budovu, surovinu alebo svet. Všetky kroky musia zachovať funkčnosť cez `file://` (klasické `<script>` tagy) a oddelenie modelu od DOM/Canvasu.

## 1. Pridanie novej profesie (`Worker`)

1. **Vytvor súbor `src/model/workers/<ClassName>.js`** s triedou `class <ClassName> extends Worker`:
   - V konštruktore zavolaj `super({ ...config, role: '<Slovenský názov>', helmet: '<hex>' })` (vyber odlišnú farbu prilby).
   - Ak má profesia viactickovú akciu alebo vlastný náklad:
     - prepíš `onMove()`, zavolaj `super.onMove()` a vynuluj rozpracované počítadlá (napr. `workTicks = 0`),
     - prípadne prepíš `clearCargo()` a getter `cargoLabel`.
   - Implementuj `chooseWorkGoal(world)` – vráť `{ targetType, moveLabel, targetFilter? }`.
     - Ak na mape môže byť viac budov rovnakého typu s rôznym stavom, použi `targetFilter: (x, y) => ...`.
   - Implementuj `performWork(targetType, world)`:
     - Pracovnú únavu definuj ako konštantu v `TIMING` (`src/constants.js`).
     - Viactickové akcie ukladaj buď na pracovníka (ak sú osobné), alebo do `Economy` / `MineMap` (ak stav pece/stroja pretrváva aj keď pracovník odíde spať alebo jesť).
2. **Registruj profesiu v `src/model/World.js`**:
   - V `createWorker(spec)` pridaj `case '<type>': return new <ClassName>(spec);`.
3. **Pridaj `<script>` do `banicky_mikrosvet.html`**:
   - Vlož `<script src="src/model/workers/<ClassName>.js"></script>` za ostatných pracovníkov a pred `src/model/World.js`.
4. **Použi profesiu v `src/data/worldPresets.js`**:
   - Pridaj objekt `{ type: '<type>', id, name, color, x, y, energy, hunger, coins }` na súradnicu domčeka (`TILE.HOUSE`).

## 2. Pridanie novej budovy, objektu alebo suroviny

1. **`src/constants.js`**:
   - Pridaj nový typ políčka do `TILE` (jednopísmenový znak `'...'` alebo číslo).
   - Ak vzniká nová surovina, pridaj ju do `CARGO` a `CARGO_NAMES`.
   - Pridaj časy a spotrebu energie do `TIMING` (v 5-minútových tickoch: `12` tickov = 1 hodina).
2. **`src/model/MineMap.js`**:
   - Ak je znak v `INITIAL_LAYOUT` písmeno (nie číslica), nechaj ho v `reset()` ako znak (`ch === TILE.WATER || ch === ... ? ch : Number(ch)`).
   - Ulož si zoznam súradníc novej budovy (napr. `this.<items> = []`) a pridaj pomocné gettery (`has...`).
   - Ak má budova vlastný lokálny sklad alebo zásobu (aby nedochádzalo k „teleportovaniu“ medzi dvoma rovnakými budovami), ukladaj stav na `[y][x]` v `MineMap` a synchronizuj súčet s `Economy` cez `World`.
   - Priechodnosť uprav v `isWalkable(x, y)` len ak ide o prekážku.
3. **`src/model/Economy.js` a `src/model/World.js`**:
   - Pridaj počiatočné sklady do `depots` (s predvolenou `0`, aby staršie svety bez tejto budovy fungovali bezo zmeny).
   - Pridaj metódy pre vkladanie, odoberanie, stav výroby a predaj v obchode.
   - Zabezpeč **zákon zachovania surovín** (žiadna automatická regenerácia, každý presun presne odpočíta a pripočíta rovnaké množstvo).
   - Dôležité udalosti (spustenie/dokončenie výroby, vyčerpanie zásob, predaj) zapisuj cez `world.addLog(...)`.
4. **`src/view/CanvasRenderer.js`**:
   - Pridaj vetvu do `drawTile(map, x, y, tileW, tileH)`.
   - Ak je na budove číselný stav (zásoba, priebeh `%`, sklad), vykresli ho až po `drawWorker` a nočnom prekrytí (s `ctx.save()`/`restore()` a `strokeText` obrysom).
   - Pre novú surovinu v `drawWorker` doplň farbu do `cargoColors`.
5. **`banicky_mikrosvet.html` a `src/view/UIPanel.js`**:
   - Doplň položku do legendy pod mapou v HTML.
   - Ak má budova vlastné sklady, pridaj kartu do záložky `Materiál` v HTML (predvolene `hidden`, zobrazovať len keď `world.map.has...` platí pre aktívny svet).

## 3. Pridanie nového sveta (`src/data/worldPresets.js`)

Každý preset v `WORLD_PRESETS` musí spĺňať:
- Rovnaká dĺžka všetkých riadkov v `layout`, vonkajší okraj tvorený `1` (`TILE.ROCK`).
- **Budovy 1×1**: `TILE.SHOP` (`4`), `TILE.STUPA` (`9`), `TILE.SMELTER` (`H`) a `TILE.HOUSE` (`5`) zaberajú vždy presne **1 políčko** (žiadne 2 rovnaké budovy nesmú susediť).
- Cez horský potok (`W`) musia viesť priechodné mostíky (`6` alebo stupa `9`), aby boli všetky ciele dosiahnuteľné.
- Každý pracovník v `workers` musí štartovať na súradnici políčka `5` (`TILE.HOUSE`).

## 4. Povinné overenie po zmene

1. **Kontrola syntaxe všetkých JS súborov**:
   ```powershell
   Get-ChildItem -Path src -Recurse -Filter *.js | ForEach-Object { node --check $_.FullName; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE } }
   ```
2. **Kontrola prepojenia v HTML**:
   - Overiť, že všetky `<script src="src/...">` v `banicky_mikrosvet.html` existujú a poradie rešpektuje závislosti (`constants.js` → `worldPresets.js` → `model/` → `workers/` → `World.js` → `view/` → `SimulationApp.js` → `main.js`).
3. **Node.js smoke test (bez DOM)**:
   - Načítať modelové súbory cez `vm.runInContext`, prejsť všetky presety vo `WORLD_PRESETS`:
     - skontrolovať rovnakú dĺžku riadkov, 1×1 budovy a štart pracovníkov na `TILE.HOUSE`,
     - overiť cez `map.findNextStep` dosiahnuteľnosť všetkých typov cieľov prítomných na mape,
     - spustiť simuláciu na niekoľko stoviek tickov a overiť, že nevznikajú záporné sklady a platí zákon zachovania surovín.
