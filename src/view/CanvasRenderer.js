/**
 * Schematické 2D vykresľovanie mapy, pracovníkov a dennej/nočnej atmosféry na Canvas.
 */
class CanvasRenderer {
  constructor(canvas, wrapper) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.wrapper = wrapper;
  }

  resize(map) {
    const rect = this.wrapper.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const width = rect.width;
    const height = Math.round(width * (map.rows / map.cols));

    this.canvas.width = width * dpr;
    this.canvas.height = height * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  draw(world) {
    const dpr = window.devicePixelRatio || 1;
    const w = this.canvas.width / dpr;
    const h = this.canvas.height / dpr;
    const tileW = w / world.map.cols;
    const tileH = h / world.map.rows;

    this.ctx.clearRect(0, 0, w, h);

    for (let y = 0; y < world.map.rows; y++) {
      for (let x = 0; x < world.map.cols; x++) {
        this.drawTile(world.map, x, y, tileW, tileH);
      }
    }

    world.workers.forEach((worker, index) => {
      this.drawWorker(worker, index, tileW, tileH);
    });

    if (world.clock.isNight) {
      this.ctx.fillStyle = 'rgba(9, 13, 28, 0.42)';
      this.ctx.fillRect(0, 0, w, h);
    }

    this.drawFaceOreLabels(world.map, tileW, tileH);
    this.drawForestWoodLabels(world.map, tileW, tileH);
    this.drawPortalDepotLabels(world.map, tileW, tileH);
    this.drawKilnLabels(world, tileW, tileH);
    this.drawSmelterLabels(world, tileW, tileH);
  }

  drawFaceOreLabels(map, tileW, tileH) {
    const ctx = this.ctx;
    const fontSize = Math.max(9, Math.round(Math.min(tileW, tileH) * 0.38));

    ctx.save();
    ctx.font = `bold ${fontSize}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = 'rgba(9, 9, 11, 0.9)';

    for (let y = 0; y < map.rows; y++) {
      for (let x = 0; x < map.cols; x++) {
        if (map.getTile(x, y) !== TILE.FACE) continue;

        const ore = map.getOreAt(x, y);
        const cx = x * tileW + tileW * 0.5;
        const cy = y * tileH + tileH * 0.5;
        const text = String(ore);

        ctx.strokeText(text, cx, cy);
        ctx.fillStyle = ore > 0 ? '#fde68a' : '#71717a';
        ctx.fillText(text, cx, cy);
      }
    }

    ctx.restore();
  }

  drawForestWoodLabels(map, tileW, tileH) {
    if (!map.hasForest) return;
    const ctx = this.ctx;
    const fontSize = Math.max(9, Math.round(Math.min(tileW, tileH) * 0.36));

    ctx.save();
    ctx.font = `bold ${fontSize}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = 'rgba(9, 9, 11, 0.9)';

    for (const f of map.forests) {
      const wood = map.getWoodAt(f.x, f.y);
      const cx = f.x * tileW + tileW * 0.5;
      const cy = f.y * tileH + tileH * 0.52;
      const text = String(wood);

      ctx.strokeText(text, cx, cy);
      ctx.fillStyle = wood > 0 ? '#bbf7d0' : '#71717a';
      ctx.fillText(text, cx, cy);
    }

    ctx.restore();
  }

  drawKilnLabels(world, tileW, tileH) {
    const { map, economy } = world;
    if (!map.hasKiln) return;

    const ctx = this.ctx;
    const fontSize = Math.max(8, Math.round(Math.min(tileW, tileH) * 0.32));

    ctx.save();
    ctx.font = `bold ${fontSize}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = 'rgba(9, 9, 11, 0.92)';

    for (const k of map.kilns) {
      const cx = k.x * tileW + tileW * 0.5;
      const cy = k.y * tileH + tileH * 0.5;

      const mainText = economy.kiln.active
        ? `${Math.round((economy.kiln.progress / economy.kiln.duration) * 100)}%`
        : `${economy.depots.kilnWood}/${economy.kiln.batchSize}D`;
      const mainY = economy.depots.kilnCharcoal > 0 ? cy - tileH * 0.2 : cy;

      ctx.strokeText(mainText, cx, mainY);
      ctx.fillStyle = economy.kiln.active ? '#fb923c' : '#fde68a';
      ctx.fillText(mainText, cx, mainY);

      if (economy.depots.kilnCharcoal > 0) {
        const charText = `${economy.depots.kilnCharcoal}U`;
        const charY = cy + tileH * 0.24;
        ctx.strokeText(charText, cx, charY);
        ctx.fillStyle = '#cbd5e1';
        ctx.fillText(charText, cx, charY);
      }
    }

    ctx.restore();
  }

  drawPortalDepotLabels(map, tileW, tileH) {
    const ctx = this.ctx;
    const fontSize = Math.max(8, Math.round(Math.min(tileW, tileH) * 0.34));

    ctx.save();
    ctx.font = `bold ${fontSize}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = 'rgba(9, 9, 11, 0.92)';

    for (const portal of map.portals) {
      const depot = map.getPortalDepotAt(portal.x, portal.y);
      const cx = portal.x * tileW + tileW * 0.5;
      const topY = portal.y * tileH + tileH * 0.30;
      const bottomY = portal.y * tileH + tileH * 0.72;

      const rawText = `${depot.raw}R`;
      ctx.strokeText(rawText, cx, topY);
      ctx.fillStyle = depot.raw > 0 ? '#fbbf24' : '#71717a';
      ctx.fillText(rawText, cx, topY);

      const wasteText = `${depot.waste}H`;
      ctx.strokeText(wasteText, cx, bottomY);
      ctx.fillStyle = depot.waste > 0 ? '#d6d3d1' : '#52525b';
      ctx.fillText(wasteText, cx, bottomY);
    }

    ctx.restore();
  }

  drawSmelterLabels(world, tileW, tileH) {
    const { map, economy } = world;
    if (!map.hasSmelter) return;

    const ctx = this.ctx;
    const avgX = map.smelters.reduce((sum, s) => sum + s.x, 0) / map.smelters.length;
    const avgY = map.smelters.reduce((sum, s) => sum + s.y, 0) / map.smelters.length;
    const cx = (avgX + 0.5) * tileW;
    const cy = (avgY + 0.5) * tileH;
    const fontSize = Math.max(9, Math.round(Math.min(tileW, tileH) * 0.36));

    ctx.save();
    ctx.font = `bold ${fontSize}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = 'rgba(9, 9, 11, 0.92)';

    const showingCharcoalOnly =
      map.hasKiln && economy.maxMineOre === 0 && !economy.smelter.active && economy.depots.smelterConc === 0 && economy.depots.smelterMetal === 0;
    const showBottomCharcoal =
      economy.depots.smelterMetal === 0 && map.hasKiln && economy.maxMineOre > 0;
    const hasBottomRow = economy.depots.smelterMetal > 0 || showBottomCharcoal;

    const mainText = showingCharcoalOnly
      ? `${economy.depots.smelterCharcoal}/${TIMING.SMELTER_CHARCOAL_CAPACITY}U`
      : (economy.smelter.active
        ? `${Math.round((economy.smelter.progress / economy.smelter.duration) * 100)}%`
        : `${economy.depots.smelterConc}/${economy.smelter.batchSize}K`);
    const mainY = hasBottomRow ? cy - tileH * 0.22 : cy;

    ctx.strokeText(mainText, cx, mainY);
    ctx.fillStyle = showingCharcoalOnly ? '#cbd5e1' : (economy.smelter.active ? '#fb923c' : '#22d3ee');
    ctx.fillText(mainText, cx, mainY);

    if (economy.depots.smelterMetal > 0) {
      const metalText = `${economy.depots.smelterMetal}M`;
      const metalY = cy + tileH * 0.24;
      ctx.strokeText(metalText, cx, metalY);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillText(metalText, cx, metalY);
    } else if (showBottomCharcoal) {
      const charText = `${economy.depots.smelterCharcoal}/${TIMING.SMELTER_CHARCOAL_CAPACITY}U`;
      const charY = cy + tileH * 0.24;
      ctx.strokeText(charText, cx, charY);
      ctx.fillStyle = economy.depots.smelterCharcoal >= TIMING.SMELT_CHARCOAL_COST ? '#cbd5e1' : '#f87171';
      ctx.fillText(charText, cx, charY);
    }

    ctx.restore();
  }

  drawTile(map, x, y, tileW, tileH) {
    const ctx = this.ctx;
    const type = map.getTile(x, y);
    const px = x * tileW;
    const py = y * tileH;

    if (type === TILE.MEADOW) {
      ctx.fillStyle = ((x + y) % 2 === 0) ? '#143322' : '#173926';
      ctx.fillRect(px, py, tileW + 0.5, tileH + 0.5);
    } else if (type === TILE.PATH) {
      // Povrchový chodník / koľajnička pre huntíky
      ctx.fillStyle = '#292524';
      ctx.fillRect(px, py, tileW + 0.5, tileH + 0.5);
      ctx.strokeStyle = '#57534e';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(px, py + tileH * 0.4);
      ctx.lineTo(px + tileW, py + tileH * 0.4);
      ctx.moveTo(px, py + tileH * 0.6);
      ctx.lineTo(px + tileW, py + tileH * 0.6);
      ctx.stroke();
    } else if (type === TILE.ROCK) {
      // Skala / masív
      ctx.fillStyle = '#3f3f46';
      ctx.fillRect(px, py, tileW + 0.5, tileH + 0.5);
      ctx.fillStyle = '#52525b';
      ctx.beginPath();
      ctx.moveTo(px + tileW * 0.15, py + tileH * 0.8);
      ctx.lineTo(px + tileW * 0.45, py + tileH * 0.2);
      ctx.lineTo(px + tileW * 0.85, py + tileH * 0.75);
      ctx.closePath();
      ctx.fill();
    } else if (type === TILE.TUNNEL) {
      // Podzemná chodba (štôlňa v masíve)
      ctx.fillStyle = '#18181b';
      ctx.fillRect(px, py, tileW + 0.5, tileH + 0.5);
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(px + tileW * 0.1, py + tileH * 0.1, tileW * 0.8, tileH * 0.8);
    } else if (type === TILE.FACE) {
      // Čelba - koniec chodby s rudnou žilou (zlatá ak má rudu, sivá ak je vyťažená)
      ctx.fillStyle = '#18181b';
      ctx.fillRect(px, py, tileW + 0.5, tileH + 0.5);
      ctx.strokeStyle = map.getOreAt(x, y) > 0 ? '#fbbf24' : '#52525b';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(px + tileW * 0.2, py + tileH * 0.2);
      ctx.lineTo(px + tileW * 0.45, py + tileH * 0.5);
      ctx.lineTo(px + tileW * 0.25, py + tileH * 0.85);
      ctx.stroke();
    } else if (type === TILE.PORTAL) {
      // Ústie štôlne (prekladisko)
      ctx.fillStyle = '#292524';
      ctx.fillRect(px, py, tileW + 0.5, tileH + 0.5);
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 2.2;
      ctx.strokeRect(px + tileW * 0.15, py + tileH * 0.15, tileW * 0.7, tileH * 0.7);
    } else if (type === TILE.WATER) {
      // Horský potok pre stupu
      ctx.fillStyle = '#0369a1';
      ctx.fillRect(px, py, tileW + 0.5, tileH + 0.5);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(px + tileW * 0.35, py + tileH * 0.2);
      ctx.lineTo(px + tileW * 0.35, py + tileH * 0.8);
      ctx.moveTo(px + tileW * 0.65, py + tileH * 0.1);
      ctx.lineTo(px + tileW * 0.65, py + tileH * 0.7);
      ctx.stroke();
    } else if (type === TILE.STUPA) {
      // Stupa (drviareň rudy s vodným kolesom)
      ctx.fillStyle = '#164e63';
      ctx.fillRect(px, py, tileW + 0.5, tileH + 0.5);
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(px + tileW * 0.15, py + tileH * 0.15, tileW * 0.7, tileH * 0.7);
      ctx.fillStyle = '#cffafe';
      ctx.fillRect(px + tileW * 0.42, py + tileH * 0.25, tileW * 0.16, tileH * 0.5);
    } else if (type === TILE.SMELTER) {
      // Huta (taviareň kovu)
      ctx.fillStyle = '#450a0a';
      ctx.fillRect(px, py, tileW + 0.5, tileH + 0.5);
      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(px + tileW * 0.12, py + tileH * 0.12, tileW * 0.76, tileH * 0.76);
      ctx.fillStyle = '#ea580c';
      ctx.beginPath();
      ctx.arc(px + tileW * 0.5, py + tileH * 0.52, Math.min(tileW, tileH) * 0.18, 0, Math.PI * 2);
      ctx.fill();
    } else if (type === TILE.FOREST) {
      // Les (ťažba dreva)
      const hasWood = map.getWoodAt(x, y) > 0;
      ctx.fillStyle = hasWood ? '#052e16' : '#1c1917';
      ctx.fillRect(px, py, tileW + 0.5, tileH + 0.5);
      if (hasWood) {
        ctx.fillStyle = '#78350f';
        ctx.fillRect(px + tileW * 0.43, py + tileH * 0.62, tileW * 0.14, tileH * 0.26);
        ctx.fillStyle = '#16a34a';
        ctx.beginPath();
        ctx.moveTo(px + tileW * 0.2, py + tileH * 0.65);
        ctx.lineTo(px + tileW * 0.5, py + tileH * 0.15);
        ctx.lineTo(px + tileW * 0.8, py + tileH * 0.65);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillStyle = '#57534e';
        ctx.fillRect(px + tileW * 0.36, py + tileH * 0.65, tileW * 0.28, tileH * 0.18);
      }
    } else if (type === TILE.KILN) {
      // Milier (vypaľovanie dreveného uhlia)
      ctx.fillStyle = '#27272a';
      ctx.fillRect(px, py, tileW + 0.5, tileH + 0.5);
      ctx.fillStyle = '#52525b';
      ctx.beginPath();
      ctx.moveTo(px + tileW * 0.12, py + tileH * 0.84);
      ctx.arc(px + tileW * 0.5, py + tileH * 0.84, tileW * 0.38, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.arc(px + tileW * 0.5, py + tileH * 0.72, Math.min(tileW, tileH) * 0.14, 0, Math.PI * 2);
      ctx.fill();
    } else if (type === TILE.HEAP) {
      // Halda hlušiny
      ctx.fillStyle = '#1c1917';
      ctx.fillRect(px, py, tileW + 0.5, tileH + 0.5);
      const lvl = Math.min(12, Math.max(1, map.heapLevels[y][x]));
      const scale = 0.45 + (lvl / 12) * 0.45;
      ctx.fillStyle = '#78350f';
      ctx.beginPath();
      ctx.moveTo(px + tileW * (0.5 - scale * 0.48), py + tileH * 0.85);
      ctx.lineTo(px + tileW * 0.5, py + tileH * (0.85 - scale * 0.7));
      ctx.lineTo(px + tileW * (0.5 + scale * 0.48), py + tileH * 0.85);
      ctx.closePath();
      ctx.fill();
    } else if (type === TILE.SHOP) {
      // Obchod a výkupňa
      ctx.fillStyle = '#422006';
      ctx.fillRect(px, py, tileW + 0.5, tileH + 0.5);
      ctx.fillStyle = '#ca8a04';
      ctx.fillRect(px + tileW * 0.15, py + tileH * 0.25, tileW * 0.7, tileH * 0.55);
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(px + tileW * 0.5, py + tileH * 0.52, tileW * 0.14, 0, Math.PI * 2);
      ctx.fill();
    } else if (type === TILE.HOUSE) {
      // Banícky dom
      ctx.fillStyle = '#172554';
      ctx.fillRect(px, py, tileW + 0.5, tileH + 0.5);
      ctx.fillStyle = '#2563eb';
      ctx.beginPath();
      ctx.moveTo(px + tileW * 0.1, py + tileH * 0.45);
      ctx.lineTo(px + tileW * 0.5, py + tileH * 0.12);
      ctx.lineTo(px + tileW * 0.9, py + tileH * 0.45);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.fillRect(px + tileW * 0.4, py + tileH * 0.55, tileW * 0.2, tileH * 0.2);
    }
  }

  drawWorker(worker, index, tileW, tileH) {
    const ctx = this.ctx;
    const offsetX = ((index % 2) - 0.5) * (tileW * 0.22);
    const offsetY = (Math.floor(index / 2) - 0.5) * (tileH * 0.22);

    const cx = worker.x * tileW + tileW * 0.5 + offsetX;
    const cy = worker.y * tileH + tileH * 0.52 + offsetY;
    const r = Math.min(tileW, tileH) * 0.23;

    // Telo
    ctx.fillStyle = worker.color;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Farba prilby podľa profesie
    ctx.fillStyle = worker.helmet;
    ctx.beginPath();
    ctx.arc(cx, cy - r * 0.45, r * 0.65, Math.PI, 0);
    ctx.fill();

    // Náklad (huntík / fúrik)
    if (worker.hasCargo) {
      const cargoColors = {
        [CARGO.CONC]: '#22d3ee',
        [CARGO.RAW]: '#fbbf24',
        [CARGO.METAL]: '#e2e8f0',
        [CARGO.WOOD]: '#b45309',
        [CARGO.CHARCOAL]: '#334155',
        [CARGO.WASTE]: '#a8a29e'
      };
      ctx.fillStyle = cargoColors[worker.cargoType] || '#a8a29e';
      ctx.fillRect(cx + worker.dir * r * 0.45 - r * 0.3, cy - r * 0.1, r * 0.65, r * 0.65);
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 1;
      ctx.strokeRect(cx + worker.dir * r * 0.45 - r * 0.3, cy - r * 0.1, r * 0.65, r * 0.65);
    }

    if (worker.state === 'sleeping') {
      ctx.fillStyle = '#93c5fd';
      ctx.font = `bold ${Math.max(10, Math.round(tileW * 0.3))}px sans-serif`;
      ctx.fillText('zZ', cx + r * 0.5, cy - r * 0.6);
    }
  }
}
