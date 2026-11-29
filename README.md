# Banícky mikrosvet

Jednoduchá 2D objektová simulácia života baníkov, lesných robotníkov a spracovania surovín (ťažba rudy, drvenie v stupe, rúbanie dreva, pálenie uhlia v milieri, tavenie kovu v hute a obchod).

Projekt zámerne nepoužíva bundler ani ES moduly (`import`/`export`), takže funguje priamo po otvorení v prehliadači cez `file://` bez nutnosti webového servera.

## Spustenie a stránky

- **`index.html`** – úvodný rozcestník s výberom sveta a prehľadom profesií.
- **`banicky_mikrosvet.html`** – hlavné okno simulácie s 2D mapou na `<canvas>`, ovládaním rýchlosti/krokovania a záložkovým panelom (`Materiál`, `Profesie`, `Log`). Konkrétny svet je možné otvoriť aj priamo cez URL parameter, napr. `banicky_mikrosvet.html?world=kompletny-revir`.
- **`workers.html`** – prehľad spoločných pravidiel a detailné karty všetkých 5 profesií s ilustráciami z `images/`.

## Mechaniky simulácie

- **Časová mierka**: 1 tick = **5 minút** (`TIMING.MINUTES_PER_TICK`). Chôdza posúva pracovníka o 1 políčko za tick (BFS pathfinding); pracovné úkony a jedenie trvajú viac tickov.
- **Denný režim**: Denná zmena prebieha od `06:00` do `20:00`. V noci alebo pri poklese energie pod `18 %` odchádzajú pracovníci spať do baníckeho domu. Pri hlade `>= 68 %` a dostatku grošov si v obchode kúpia jedlo za `2` groše (`2` ticky).
- **Zákon zachovania surovín**: Ruda na čelbách ani drevo v lese sa automaticky neregenerujú – zásoby sa postupne vyčerpajú. Po vyťažení jednej čelby (alebo stromu) sa pracovník automaticky presunie na ďalšie políčko so surovinou.
- **Lokálne zásoby a budovy 1×1**: Budovy (`TILE.SHOP`, `TILE.STUPA`, `TILE.SMELTER`, `TILE.KILN`, `TILE.HOUSE`) zaberajú vždy `1×1` políčko. Jednotlivé čelby, portály štôlní a políčka lesa evidujú svoje zásoby na konkrétnych súradniciach v `MineMap`.

## Profesie

| Profesia | Trieda | Náplň práce |
| :--- | :--- | :--- |
| **Kopáč** | `Digger` | Kope rudu a hlušinu na čelbe (`10–12` tickov/ks), vyváža rubaninu k ústiu štôlne. |
| **Behač** | `Hauler` | Rozváža hlušinu na haldu, hrubú rudu do stupy a (vo svetoch bez huty) koncentrát do obchodu (`5 gr./voz.`). |
| **Stupník** | `Stamper` | Drví rudu v stupe (`4` ticky/ks); ak je na mape huta, nosí do nej rozdrvený koncentrát. |
| **Hutník** | `Smelter` | Taví dávku `6` koncentrátu na `3` ks kovu (`72` tickov = 6 hodín) a predáva kov v obchode (`15 gr./ks`). Vo svete s milierom vyžaduje každá tavba aj `2` ks dreveného uhlia; bez miliera má huta uhlia neobmedzene. |
| **Drevorubač** | `Lumberjack` | Rúbe drevo v lese (`8–10` tickov/ks), vypaľuje `6` dreva v milieri počas `3` dní (`864` tickov) na `4` ks uhlia. Uhlie prednostne dopĺňa do huty (kapacita `6` ks), prebytok predáva v obchode (`10 gr./ks`). |

## Preddefinované svety (`WORLD_PRESETS`)

1. **`mala-stolna`** (`20×12`) – 1 štôlňa (`140` rudy), halda, stupa, obchod, domček, `3` pracovníci.
2. **`spanodolinsky-revir`** (`26×16`) – 2 štôlne so `4` čelbami (`240` rudy), `5` pracovníkov.
3. **`velky-bansky-komplex`** (`30×18`) – 3 štôlne so `6` čelbami (`420` rudy), `2` haldy, `2` stupy, `2` obchody, `2` domčeky, `9` pracovníkov.
4. **`revir-s-hutou`** (`22×14`) – 1 baňa (`160` rudy), stupa, huta a obchod, `4` pracovníci (vrátane hutníka).
5. **`lesny-revir-s-milierom`** (`20×12`) – les (`36` dreva), milier, huta a obchod, `1` drevorubač.
6. **`kompletny-revir`** (`26×16`) – prepojené bane (`200` rudy), les (`80` dreva), stupa, milier a huta spotrebúvajúca koncentrát aj uhlie, `6` pracovníkov všetkých profesií.
7. **`rudna-zila`** (`22×14`) – súvislá `8`-políčková rudná žila (`72` rudy, `9` j./políčko), na ktorej sa vyťažené čelby postupne menia na podzemnú chodbu (`TILE.TUNNEL`), `4` pracovníci.

## Štruktúra projektu

```text
├── index.html                  # Úvodný rozcestník svetov
├── banicky_mikrosvet.html      # Hlavná stránka simulácie
├── workers.html                # Prehľad a popis profesií
├── AGENTS.md                   # Pravidlá projektu
├── .agents/skills/
│   └── extend-mining-sim/      # Skill pre pridávanie profesií, budov a svetov
├── images/                     # Ilustrácie profesií (digger, hauler, stamper, smelter, lumberjack)
└── src/
    ├── constants.js            # Konštanty TILE, CARGO, CARGO_NAMES a TIMING
    ├── main.js                 # Vstupný bod (čítanie ?world a spustenie SimulationApp)
    ├── data/
    │   └── worldPresets.js     # Definície svetov (WORLD_PRESETS)
    ├── model/                  # Čistý simulačný model bez prístupu k DOM/Canvasu
    │   ├── Economy.js
    │   ├── MineMap.js
    │   ├── SimulationClock.js
    │   ├── World.js
    │   └── workers/            # Worker, Digger, Hauler, Stamper, Smelter, Lumberjack
    ├── view/                   # Vykresľovanie na Canvas a aktualizácia DOM panelov
    │   ├── CanvasRenderer.js
    │   └── UIPanel.js
    └── app/
        └── SimulationApp.js    # Ovládanie časovača a používateľských udalostí
```

## Overenie modelu v Node.js

Simulačný model v `src/model/` a `src/data/` je nezávislý od prehliadača. Syntaktickú kontrolu všetkých skriptov možno spustiť cez:

```powershell
Get-ChildItem -Path src -Recurse -Filter *.js | ForEach-Object { node --check $_.FullName }
```
