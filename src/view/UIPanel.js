/**
 * Aktualizácia HTML panelov a prepínanie záložiek na základe aktuálneho stavu sveta.
 */
class UIPanel {
  constructor(doc = document) {
    this.worldSubtitleEl = doc.getElementById('worldSubtitle');
    this.timeIconEl = doc.getElementById('timeIcon');
    this.clockTextEl = doc.getElementById('clockText');
    this.reserveLabelEl = doc.getElementById('reserveLabel');
    this.oreReserveEl = doc.getElementById('oreReserveText');
    this.depotPortalEl = doc.getElementById('depotPortal');
    this.depotStupaEl = doc.getElementById('depotStupa');
    this.kilnCardEl = doc.getElementById('kilnCard');
    this.depotKilnEl = doc.getElementById('depotKiln');
    this.kilnStatusEl = doc.getElementById('kilnStatus');
    this.smelterCardEl = doc.getElementById('smelterCard');
    this.depotSmelterEl = doc.getElementById('depotSmelter');
    this.smelterStatusEl = doc.getElementById('smelterStatus');
    this.statOreLabelEl = doc.getElementById('statOreLabel');
    this.statOreEl = doc.getElementById('statOre');
    this.statCoinsEl = doc.getElementById('statCoins');
    this.minersContainerEl = doc.getElementById('minersContainer');
    this.eventLogEl = doc.getElementById('eventLog');

    this.tabButtons = Array.from(doc.querySelectorAll('[data-tab]'));
    this.tabPanels = Array.from(doc.querySelectorAll('[data-tab-panel]'));
    this.bindTabs();
  }

  bindTabs() {
    for (const btn of this.tabButtons) {
      btn.addEventListener('click', () => this.setActiveTab(btn.dataset.tab));
    }
  }

  setActiveTab(tabName) {
    const activeClasses = ['text-amber-400', 'border-amber-400', 'bg-stone-900'];
    const inactiveClasses = ['text-stone-400', 'border-transparent', 'bg-stone-950/50', 'hover:text-stone-200'];

    for (const btn of this.tabButtons) {
      const isActive = btn.dataset.tab === tabName;
      btn.setAttribute('aria-selected', String(isActive));
      btn.classList.remove(...(isActive ? inactiveClasses : activeClasses));
      btn.classList.add(...(isActive ? activeClasses : inactiveClasses));
    }

    for (const panel of this.tabPanels) {
      panel.classList.toggle('hidden', panel.dataset.tabPanel !== tabName);
    }
  }

  render(world) {
    const { clock, economy, workers, logs, preset, map } = world;

    if (this.worldSubtitleEl && preset) {
      this.worldSubtitleEl.textContent = preset.subtitle;
    }

    this.timeIconEl.textContent = clock.isNight ? '🌙' : '☀️';
    this.clockTextEl.textContent =
      `Deň ${clock.day}, ${clock.formattedTime} (${clock.isNight ? 'Noc – oddych' : 'Denná zmena'})`;

    if (economy.maxMineOre === 0 && map.hasForest) {
      const woodLeft = map.getTotalWoodLeft();
      const maxWood = map.totalWood || 1;
      const woodPct = Math.round((woodLeft / maxWood) * 100);
      if (this.reserveLabelEl) this.reserveLabelEl.textContent = 'Zásoba dreva v lese:';
      this.oreReserveEl.textContent = `${woodPct}% (${woodLeft} j.)`;
    } else {
      if (this.reserveLabelEl) this.reserveLabelEl.textContent = 'Zásoba rudy v bani:';
      this.oreReserveEl.textContent = `${economy.oreReservePercent}% (${economy.mineOreLeft} j.)`;
    }

    this.depotPortalEl.textContent = `${economy.depots.portalRawOre}R / ${economy.depots.portalWaste}H`;
    this.depotStupaEl.textContent = `${economy.depots.stupaRawOre}R → ${economy.depots.stupaConc}K`;

    if (this.kilnCardEl) {
      if (map.hasKiln) {
        this.kilnCardEl.classList.remove('hidden');
        this.depotKilnEl.textContent =
          `${economy.depots.kilnWood}/${economy.kiln.batchSize}D → ${economy.depots.kilnCharcoal}U`;
        this.kilnStatusEl.textContent = economy.kiln.active
          ? `páli (${Math.round((economy.kiln.progress / economy.kiln.duration) * 100)}%)`
          : 'drevo → uhlie';
      } else {
        this.kilnCardEl.classList.add('hidden');
      }
    }

    if (map.hasSmelter) {
      this.smelterCardEl.classList.remove('hidden');
      if (map.hasKiln && economy.maxMineOre === 0) {
        this.depotSmelterEl.textContent =
          `${economy.depots.smelterCharcoal}/${TIMING.SMELTER_CHARCOAL_CAPACITY}U`;
        this.smelterStatusEl.textContent = 'zásoba uhlia';
      } else {
        this.depotSmelterEl.textContent =
          `${economy.depots.smelterConc}/${economy.smelter.batchSize}K → ${economy.depots.smelterMetal}M`;
        const baseStatus = economy.smelter.active
          ? `taví (${economy.smelter.progress}/${economy.smelter.duration})`
          : 'konc. → kov';
        this.smelterStatusEl.textContent = map.hasKiln
          ? `${baseStatus} • ${economy.depots.smelterCharcoal}/${TIMING.SMELTER_CHARCOAL_CAPACITY}U`
          : baseStatus;
      }
    } else {
      this.smelterCardEl.classList.add('hidden');
    }

    if (map.hasKiln && economy.maxMineOre === 0) {
      this.statOreLabelEl.textContent = 'Predané uhlie';
      this.statOreEl.textContent = `${economy.stats.charcoalSold} ks`;
    } else if (map.hasSmelter) {
      this.statOreLabelEl.textContent = 'Predaný kov';
      this.statOreEl.textContent = `${economy.stats.metalSold} ks`;
    } else {
      this.statOreLabelEl.textContent = 'Predaný konc.';
      this.statOreEl.textContent = `${economy.stats.oreSold} voz.`;
    }

    this.statCoinsEl.textContent = `${economy.stats.coinsEarned} gr.`;

    this.minersContainerEl.innerHTML = workers.map(w => `
      <div class="bg-stone-950/90 border border-stone-800 rounded-lg p-2 text-xs">
        <div class="flex items-center justify-between mb-1">
          <div class="flex items-center gap-1.5">
            <span class="w-2.5 h-2.5 rounded-full inline-block border border-black" style="background:${w.helmet}"></span>
            <span class="font-bold text-stone-100">${w.name}</span>
            <span class="text-[10px] px-1.5 py-0.2 rounded bg-stone-800 text-stone-300">${w.role}</span>
          </div>
          <span class="text-amber-300 font-semibold">${w.coins} gr.</span>
        </div>

        <div class="text-stone-300 mb-1.5 truncate">Činnosť: <span class="text-stone-100">${w.action}</span></div>

        <div class="grid grid-cols-2 gap-2 mb-1">
          <div>
            <div class="flex justify-between text-[10px] text-stone-400">
              <span>Energia</span><span>${Math.round(w.energy)}%</span>
            </div>
            <div class="w-full bg-stone-800 h-1 rounded-full overflow-hidden">
              <div class="bg-emerald-500 h-full" style="width:${w.energy}%"></div>
            </div>
          </div>
          <div>
            <div class="flex justify-between text-[10px] text-stone-400">
              <span>Hlad</span><span>${Math.round(w.hunger)}%</span>
            </div>
            <div class="w-full bg-stone-800 h-1 rounded-full overflow-hidden">
              <div class="bg-orange-500 h-full" style="width:${w.hunger}%"></div>
            </div>
          </div>
        </div>

        <div class="text-[10px] text-stone-400 pt-1 border-t border-stone-800/70">
          Náklad: <strong class="text-stone-200">${w.cargoLabel}</strong>
        </div>
      </div>
    `).join('');

    this.eventLogEl.innerHTML = logs
      .map(l => `<li class="border-b border-stone-800/60 pb-1">${l}</li>`)
      .join('');
  }
}
