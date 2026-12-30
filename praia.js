// Praia do Sul. A escala converte posições da grade em coordenadas do mundo.
const praia = (() => {
  const scale = 3.25,
    width = 1536 * scale,
    height = 1024 * scale;
  const point = (x, y) => ({ x: scale * x, y: scale * y });
  const spawn = { ...point(757, 782), d: 7 };
  const { sin, cos, min, max, abs, round, floor } = Math;
  const north = [
    [0, 248],
    [73, 238],
    [99, 253],
    [153, 238],
    [211, 253],
    [240, 284],
    [270, 279],
    [354, 238],
    [437, 207],
    [498, 223],
    [584, 207],
    [705, 211],
    [730, 179],
    [736, 133],
    [773, 133],
    [785, 170],
    [810, 216],
    [923, 220],
    [1022, 205],
    [1168, 250],
    [1254, 218],
    [1340, 252],
    [1456, 273],
    [1536, 261],
  ];
  function woods(x) {
    x /= scale;
    for (let i = 1; i < north.length; i++) {
      const [xa, ya] = north[i - 1],
        [xb, yb] = north[i];
      if (x <= xb) return scale * (ya + ((yb - ya) * (x - xa)) / (xb - xa));
    }
    return 261 * scale;
  }
  // Duas camadas de terreno: areia em ladrilhos e manchas irregulares de vegetação.
  // Não há desenho de objetos no chão. As sombras vêm da própria silhueta de cada árvore.
  let area, pattern, patches, crab;
  function walkable(x, y) {
    return x >= 54 && x <= width - 54 && y >= woods(x) && y <= tide(x) + 42 && !area.blocked(x, y);
  }
  function prepare(images, ctx, reserved) {
    startWorker();
    crab = images.caranguejo;
    area = cenarioPraia.montar(images, { point, woods, width, scale }, reserved);
    vento.prepare(area.props);
    area.far = area.props.filter((o) => o.depth > 0).sort((a, b) => a.y - b.y);
    for (const o of area.props) o.ground = o.flat || (!o.wind && o.w < 51);
    moving = area.props.filter((o) => !o.ground && !o.depth).sort((a, b) => a.y - b.y);
    pattern = ctx.createPattern(images.areia, 'repeat');
    patches = Array.from({ length: 4 }, () => surface(235, 106, false));
  }
  function noise(x, y) {
    const u = floor(x),
      v = floor(y);
    const i = (u + v * 243) & 65535;
    const a = x - u,
      b = y - v;
    return (
      (grain[i] * (1 - a) + grain[(i + 1) & 65535] * a) * (1 - b) +
      (grain[(i + 243) & 65535] * (1 - a) + grain[(i + 244) & 65535] * a) * b
    );
  }
  function surface(w, h, forest, x0 = 0, y0 = 0) {
    const img = document.createElement('canvas');
    img.width = w;
    img.height = h;
    const g = img.getContext('2d'),
      raw = g.createImageData(w, h),
      data = new Uint32Array(raw.data.buffer);
    const start = forest ? 406 : random() * 600;
    for (let x = x0; x < w + x0; x++) {
      const border = woods(x * 2) * 0.5;
      for (let y = y0; y < h + y0; y++) {
        const index = (y - y0) * w + x - x0;
        const u = x + start;
        const v =
          noise(u / 22, y / 16) * 0.5 +
          noise(u / 7, y / 4) * 0.3 +
          noise(u / 3, y / 2) * 0.12 +
          (forest ? grain[(x + 593 * y) & 65535] : random()) * 0.08;
        const d = forest
          ? (border - y) / 86 + 0.42
          : 1 - Math.hypot((2 * x) / w - 1, (2 * y) / h - 1) * 1.21;
        const edge = d + (v - 0.49) * 0.95;
        if (forest) {
          const trail = abs(x - 1230 - 20 * sin(y * 0.024) - 9 * sin(y * 0.051)) - (25 + y * 0.065);
          const grass = min(edge, trail / 50 + v * 0.78);
          if (grass > 0)
            data[index] =
              grass < 0.18
                ? color(164, 142, 69, round(grass * 640))
                : grass < 0.4
                  ? color(167, 159, 82, 163)
                  : grass < 0.55
                    ? color(144, 149, 69, 215)
                    : grass < 0.92
                      ? color(104, 129, 67, 246)
                      : v > 0.5
                        ? color(71, 97, 61)
                        : color(58, 83, 54);
          if (y < 263) {
            const alpha = max(0, min(1, 1 - y / 263));
            if (trail < 0) data[index] = color(115, 83, 55, round((141 + 21 * v) * alpha));
          }
        } else if (edge > 0) {
          const c = edge < 0.32 ? [166, 119, 55] : v > 0.57 ? [152, 149, 66] : [140, 124, 52];
          data[index] = color(c[0], c[1], c[2], min(153, round(edge * 153)));
        }
      }
    }
    g.putImageData(raw, 0, 0);
    return img;
  }

  // O mar só ocupa uma faixa da câmera. Conservamos uma pequena margem para
  // acompanhar a corrida enquanto o próximo quadro fica pronto.
  const { coast, surge, grain, color } = ondas;
  const tide = (x) => scale * coast(x / scale);
  const wetLine = (x, t) => tide(x) + scale * surge(x / scale, t);
  let seed = 43;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const sea = document.createElement('canvas'),
    pen = sea.getContext('2d');
  let worker = null,
    busy = false,
    recycle,
    view = null;
  function stopWorker() {
    worker?.terminate();
    worker = null;
    busy = false;
  }
  function startWorker() {
    if (location.protocol === 'file:' || typeof Worker === 'undefined') return;
    try {
      worker = new Worker('ondas.js?v=brisa');
      worker.onerror = stopWorker;
      worker.onmessage = ({ data }) => {
        busy = false;
        if (view && data.frame > view.frame && data.w === view.w) present(data);
        else recycle = data.buffer;
      };
    } catch {
      stopWorker();
    }
  }
  function present(data) {
    if (sea.width !== data.w || sea.height !== 496) {
      sea.width = data.w;
      sea.height = 496;
    }
    const pixels = new Uint8ClampedArray(data.buffer, 0, data.rows * data.w * 4);
    pen.putImageData(new ImageData(pixels, data.w, data.rows), 0, 0);
    view = { w: data.w, rows: data.rows, left: data.left, frame: data.frame };
    recycle = data.buffer;
  }
  function water(ctx, cam, t) {
    const unit = scale * 0.5,
      top = 776 * scale;
    const need = min(496, Math.ceil((cam.y + cam.h - top) / unit));
    if (need <= 0) return;
    const start = max(0, floor(cam.x / unit)),
      end = min(3072, Math.ceil((cam.x + cam.w) / unit));
    const frame = floor(t * 20);
    const inside = view && start >= view.left && end <= view.left + view.w && need <= view.rows;
    if (!inside || (!busy && frame !== view.frame)) {
      const w = min(3072, Math.ceil(cam.w / unit) + 60);
      const size = w * 496 * 4;
      const data = {
        w,
        frame,
        left: max(0, min(3072 - w, start - 30)),
        rows: min(496, need + 30),
        buffer: recycle?.byteLength === size ? recycle : new ArrayBuffer(size),
      };
      if (inside && worker) {
        try {
          worker.postMessage(data, [data.buffer]);
          busy = true;
        } catch {
          stopWorker();
          ondas.paint(data);
          present(data);
        }
      } else {
        ondas.paint(data);
        present(data);
      }
    }
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(sea, 0, 0, view.w, view.rows, view.left * unit, top, view.w * unit, view.rows * unit);
    ctx.restore();
  }
  // Só os trechos próximos da câmera ficam na memória. A margem de um pixel
  // entre blocos evita frestas ao caminhar com zoom fracionário.
  const tileSize = 384,
    cache = new Map();
  let moving = [],
    visible = [],
    layoutX = -Infinity,
    layoutY = -Infinity,
    layoutW = 0,
    layoutH = 0;
  function buildTile(tile, left, top) {
    const g = tile.getContext('2d', { alpha: false });
    const endX = left + tile.width,
      endY = top + tile.height;
    g.setTransform(1, 0, 0, 1, -left, -top);
    g.fillStyle = pattern;
    g.fillRect(left, top, tile.width, tile.height);
    g.imageSmoothingEnabled = false;
    if (top < 1070) {
      // O ruído usa coordenadas globais para unir os trechos sem emendas.
      const n = tileSize / 2 + 2;
      const fringe = surface(n, n, true, (left - 1) / 2, (top - 1) / 2);
      g.drawImage(fringe, left - 1, top - 1, n * 2, n * 2);
      const shade = g.createLinearGradient(0, 0, 0, 660);
      shade.addColorStop(0, '#0b1d20df');
      shade.addColorStop(1, '#203a2900');
      g.fillStyle = shade;
      g.fillRect(left, 0, tile.width, 660);
    }
    for (const p of area.patches) {
      if (p.x + p.w / 2 < left || p.x - p.w / 2 > endX || p.y + p.h / 2 < top || p.y - p.h / 2 > endY)
        continue;
      g.drawImage(patches[p.variant], p.x - p.w / 2, p.y - p.h / 2, p.w, p.h);
    }
    g.imageSmoothingEnabled = true;
    g.fillStyle = '#563c252a';
    for (const o of area.props) {
      const { x, y, w, h, tree, flat, sprite } = o;
      if (
        o.left + w + (tree ? 260 : 4) < left ||
        o.left > endX + 4 ||
        y + h * 0.33 < top ||
        o.top > endY
      )
        continue;
      if (tree && !o.wind?.palm) {
        g.save();
        g.translate(x, y);
        g.transform(1, 0, -0.51, -0.29, 0, 0);
        if (o.flip) g.scale(-1, 1);
        g.globalAlpha = 0.2;
        g.drawImage(o.shadow, o.flip ? x - o.left - w : o.left - x, o.top - y, w, h);
        g.restore();
      }
      if (flat) {
        g.save();
        g.translate(o.left + (o.flip ? w : 0) + 2, o.top + 2);
        if (o.flip) g.scale(-1, 1);
        g.globalAlpha = 0.26;
        g.drawImage(o.shadow, 0, 0, w, h);
        g.restore();
      } else if (sprite !== 'fonte') {
        g.beginPath();
        g.ellipse(
          x + w * 0.032,
          y,
          tree ? w * 0.165 : w * 0.45,
          max(1, h * (tree ? 0.038 : 0.105)),
          0,
          0,
          Math.PI * 2,
        );
        g.fill();
      }
      if (o.ground) drawObject(g, o, null, 0);
    }
    // A silhueta distante da mata só é composta ao entrar na região.
    for (const o of area.far) {
      if (o.left + o.w < left || o.left > endX || o.top + o.h < top || o.top > endY) continue;
      drawObject(g, o, null, 0);
    }
  }
  // Os dois cenários compartilham a mesma reserva de blocos. Na troca, a
  // imagem do terreno antigo sai da memória antes de desenhar a nova área.
  let painter;
  function terrain(ctx, cam, paint = buildTile) {
    if (painter !== paint) {
      cache.clear();
      painter = paint;
    }
    const x0 = floor(cam.x / tileSize),
      x1 = floor((cam.x + cam.w) / tileSize),
      y0 = floor(cam.y / tileSize),
      y1 = floor((cam.y + cam.h) / tileSize);
    const limit = max(20, (x1 - x0 + 2) * (y1 - y0 + 2));
    function get(x, y) {
      const key = y * 32 + x;
      let tile = cache.get(key);
      if (tile) cache.delete(key);
      else {
        if (cache.size >= limit) {
          const oldest = cache.keys().next().value;
          tile = cache.get(oldest);
          cache.delete(oldest);
        } else {
          tile = document.createElement('canvas');
          tile.width = tile.height = tileSize + 2;
        }
        paint(tile, x * tileSize - 1, y * tileSize - 1);
      }
      cache.set(key, tile);
      return tile;
    }
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) ctx.drawImage(get(x, y), x * tileSize - 1, y * tileSize - 1);
    // A mata combina quatro texturas. Antecipamos só um bloco por quadro
    // ao chegar perto de uma borda, para não compor uma fileira de uma vez.
    if (paint === buildTile) return;
    const fromX = x0 - Number(x0 > 0 && cam.x - x0 * tileSize < 72);
    const toX = x1 + Number((x1 + 1) * tileSize - cam.x - cam.w < 72);
    const fromY = y0 - Number(y0 > 0 && cam.y - y0 * tileSize < 72);
    const toY = y1 + Number((y1 + 1) * tileSize - cam.y - cam.h < 72);
    if ((toX - fromX + 1) * (toY - fromY + 1) > limit) return;
    for (let y = fromY; y <= toY; y++)
      for (let x = fromX; x <= toX; x++) {
        if (!cache.has(y * 32 + x)) {
          get(x, y);
          return;
        }
      }
  }
  function drawCoast(ctx, cam, t) {
    terrain(ctx, cam);
    water(ctx, cam, t);
    if (
      abs(cam.x - layoutX) > 48 ||
      abs(cam.y - layoutY) > 48 ||
      cam.w !== layoutW ||
      cam.h !== layoutH
    ) {
      layoutX = cam.x;
      layoutY = cam.y;
      layoutW = cam.w;
      layoutH = cam.h;
      visible = moving.filter(
        (o) =>
          o.left + o.w + (o.wind?.palm ? 245 : 0) >= cam.x - 84 &&
          o.left <= cam.x + cam.w + 84 &&
          o.top + o.h + (o.wind?.palm ? o.h * 0.32 : 0) >= cam.y - 84 &&
          o.top <= cam.y + cam.h + 84,
      );
    }
    for (const o of visible) {
      if (!o.wind) continue;
      vento.update(o, t);
      if (!o.wind.palm || o.y > cam.y + cam.h + 8 || o.y + o.h * 0.31 < cam.y) continue;
      // No chão a projeção da copa oscila menos que as folhas.
      ctx.save();
      ctx.translate(o.x, o.y);
      ctx.transform(1, 0, -0.51, -0.29, 0, 0);
      if (o.flip) ctx.scale(-1, 1);
      ctx.rotate(o.wind.angle * 0.22);
      ctx.globalAlpha = 0.2;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(o.shadow, o.flip ? o.x - o.left - o.w : o.left - o.x, o.top - o.y, o.w, o.h);
      ctx.restore();
    }
    return visible;
  }
  function drawObject(ctx, obj, hero, t) {
    const { x, y, w, h, image, top, left, tree, flip, sprite } = obj;
    ctx.save();
    ctx.translate(left + (flip ? w : 0), top);
    if (flip) ctx.scale(-1, 1);
    // Se o exilado passa atrás de uma peça alta, ele continua visível.
    if (hero && hero.y < y && hero.y > top + 4 && hero.x > left - 7 && hero.x < left + w + 7 && h > 72) {
      const center = left + w / 2;
      if (!tree || hero.y < top + h * 0.72 || abs(hero.x - x) < w * 0.23) {
        if (abs(hero.x - center) < w * 0.48) ctx.globalAlpha = 0.48;
      }
    }
    if (obj.wind && !obj.depth) {
      ctx.imageSmoothingEnabled = h < 112;
      vento.draw(ctx, obj);
    } else ctx.drawImage(image, 0, 0, w, h);
    if (obj.depth) {
      ctx.globalAlpha = min(0.52, obj.depth * 0.18);
      ctx.drawImage(obj.shadow, 0, 0, w, h);
    }
    if (sprite === 'fonte') {
      for (let i = 0; i < 26; i++) {
        const p = (t * 1.64 + i * 0.291) % 1;
        ctx.fillStyle = i % 3 ? '#d6f7ee9c' : '#ffffffb5';
        ctx.fillRect(
          round(w * (0.487 + ((i * 11) % 38) * 0.002)),
          round(h * (0.31 + p * 0.37)),
          2,
          3 + (i % 9),
        );
      }
      for (let i = 0; i < 7; i++) {
        const p = (t * 0.84 + i * 0.297) % 1;
        ctx.strokeStyle = 'rgba(215,248,241,' + (0.73 - 0.73 * p) + ')';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(
          w * (0.29 + ((i * 41) % 50) * 0.009),
          h * (0.74 + i * 0.028),
          6 + p * 29,
          2 + p * 7,
          0,
          0,
          Math.PI,
        );
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  function strand(ctx, t, late) {
    if (late || t > 75) return;
    ctx.save();
    ctx.translate(spawn.x, spawn.y);
    ctx.rotate(-0.36);
    for (let i = 0; i < 51; i++) {
      const a = (1 - i / 51) * min(1, (75 - t) / 32);
      ctx.fillStyle = 'rgba(96,67,46,' + a * 0.19 + ')';
      for (const side of [-1, 1])
        ctx.fillRect(side * 10 + round(sin(i * 0.15) * 3) - 3, 3 + i * 2, 6 + (i % 4), 2);
    }
    for (let i = 0; i < 4; i++) {
      const x = 32 + (i % 2) * 11,
        y = 13 + 20 * i;
      ctx.fillStyle = 'rgba(74,55,43,' + 0.25 * (1 - i / 4) * min(1, (75 - t) / 38) + ')';
      ctx.fillRect(x - 3, y - 4, 7, 10);
      ctx.fillRect(x - 3, y - 10, 6, 4);
    }
    ctx.restore();
  }
  const crabs = [
    [630, 755],
    [866, 769],
    [1097, 748],
    [412, 727],
    [205, 715],
    [1375, 734],
    [718, 571],
    [900, 522],
  ];
  function detailsAt(ctx, cam, t) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    // Passadas laterais curtas e pausas entre elas.
    for (const [bx, by] of crabs) {
      const cycle = t * 0.83 + bx,
        offset = max(-1, min(1, sin(cycle) * 1.6));
      const x = round(bx * scale + offset * 54),
        y = round(by * scale + 6 * cos(cycle * 2));
      if (x < cam.x - 30 || x > cam.x + cam.w + 30 || y < cam.y - 30 || y > cam.y + cam.h + 30) continue;
      const pose = abs(offset) < 1 ? floor(t * 13) % 2 : 0;
      ctx.drawImage(crab, pose * 32, 0, 32, 24, x - 16, y - 16, 32, 24);
    }
    ctx.restore();
  }
  // A sombra de nuvem é a mesma em todos os quadros.
  const cloud = document.createElement('canvas');
  cloud.width = cloud.height = 192;
  const sky = cloud.getContext('2d');
  const shade = sky.createRadialGradient(96, 96, 1, 96, 96, 96);
  shade.addColorStop(0, '#23314326');
  shade.addColorStop(1, '#20314600');
  sky.fillStyle = shade;
  sky.fillRect(0, 0, 192, 192);
  function weather(ctx, cam, t) {
    for (let i = 0; i < 7; i++) {
      const x = ((t * (23 + i * 3) + i * 1823) % (width + 1760)) - 880,
        y = 580 + ((i * 1529) % 2390);
      if (x < cam.x - 920 || x > cam.x + cam.w + 920 || y < cam.y - 500 || y > cam.y + cam.h + 500)
        continue;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-0.25);
      ctx.scale(1.9, 1);
      ctx.drawImage(cloud, -442, -442, 884, 884);
      ctx.restore();
    }
  }
  return {
    width,
    height,
    scale,
    spawn,
    tide,
    wetLine,
    woods,
    walkable,
    prepare,
    terrain,
    drawObject,
    drawCoast,
    detailsAt,
    strand,
    weather,
    point,
  };
})();
