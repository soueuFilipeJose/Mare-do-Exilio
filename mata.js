// Mata das Vigias. Coordenadas em pixels do mundo. A mesma trilha define a
// pintura do chão, as bordas da mata, as áreas de plantio e a navegação.
const mata = (() => {
  const { sin, cos, abs, min, max, floor, round, sqrt } = Math;
  const width = 3456,
    height = 3456;
  const point = (x, y) => ({ x, y });
  const spawn = { x: 1320, y: 3016, d: 4 };
  const textures = ['barro', 'grama', 'musgo', 'agua'];
  const arquivos = [
    ...textures.map((n) => n + '.webp'),
    ...['gameleira', 'heliconia', 'posto', 'marco', 'ponte', 'vigia', 'rosto-vigia'].map(
      (n) => n + '.png',
    ),
  ];
  const places = {
    saida: { x: 1374, y: 3194, radius: 105, action: 'Voltar à praia', lift: 115 },
    laço: { x: 1448, y: 2460, radius: 99, action: 'Examinar laço', lift: 146 },
    nascente: { x: 660, y: 2240, radius: 110, action: 'Examinar nascente', lift: 52 },
    ponte: { x: 2284, y: 1420, radius: 98, action: 'Examinar sinal', lift: 133 },
    guarda: { x: 1130, y: 784, radius: 104, action: 'Falar com a vigia', lift: 145 },
    ataduras: { x: 2780, y: 890, radius: 80, action: 'Abrir bolsa', lift: 62 },
  };
  for (const [id, p] of Object.entries(places)) p.id = id;
  const bridge = { x: 2176, y: 1712, half: 53 };
  const river = (x) => {
    const u = x - bridge.x;
    return bridge.y + sin(u / 240) * 58 - sin(u / 109) * 23 + sin(u / 43) * 6;
  };
  const bank = (x) => 143 + 15 * cos((x - bridge.x) / 133) + 8 * sin(x / 32) + 4 * sin(x / 13);
  // Distância assinada à borda das trilhas. Um trecho pode se alargar para
  // receber uma clareira. A grade é calculada uma única vez ao entrar.
  const unit = 6,
    stride = width / unit;
  let field, area, assets, bridgeImg;
  function trail(points) {
    for (let j = 1; j < points.length; j++) {
      const [x, y, r] = points[j - 1],
        [ex, ey, er] = points[j];
      const dx = ex - x,
        dy = ey - y,
        len = dx * dx + dy * dy,
        pad = max(r, er) + 360;
      const x0 = max(0, floor((min(x, ex) - pad) / unit)),
        x1 = min(stride - 1, round((max(x, ex) + pad) / unit)),
        y0 = max(0, floor((min(y, ey) - pad) / unit)),
        y1 = min(height / unit - 1, round((max(y, ey) + pad) / unit));
      for (let v = y0; v <= y1; v++)
        for (let u = x0; u <= x1; u++) {
          const a = u * unit - x,
            b = v * unit - y,
            t = max(0, min(1, (a * dx + b * dy) / len));
          const d = sqrt((a - t * dx) ** 2 + (b - t * dy) ** 2) - r - (er - r) * t;
          const id = v * stride + u;
          if (d < field[id]) field[id] = d;
        }
    }
  }
  function edge(x, y) {
    const u = round(x / unit),
      v = round(y / unit);
    if (u < 0 || u >= stride || v < 0 || v >= height / unit) return 400;
    return field[v * stride + u];
  }
  function paths() {
    field = new Float32Array((stride * height) / unit).fill(400);
    trail([
      [1320, 3500, 66],
      [1320, 3050, 92],
      [1218, 2810, 67],
      [1300, 2600, 78],
      [1380, 2520, 121],
      [1660, 2496, 67],
      [1870, 2350, 69],
      [1998, 2140, 85],
      [2176, 2044, 109],
      [2176, 1910, 66],
    ]);
    trail([
      [1380, 2520, 85],
      [1110, 2390, 51],
      [1000, 2240, 46],
      [823, 2210, 51],
      [670, 2274, 98],
    ]);
    trail([
      [2176, 1510, 68],
      [2176, 1380, 106],
      [2080, 1210, 75],
      [1936, 1124, 114],
      [1710, 1140, 63],
      [1452, 992, 68],
      [1280, 996, 79],
      [1090, 847, 156],
      [1030, 670, 111],
    ]);
    trail([
      [1936, 1124, 82],
      [2190, 1014, 55],
      [2420, 1028, 57],
      [2668, 902, 48],
      [2780, 890, 94],
    ]);
    trail([
      [2060, 2100, 58],
      [2400, 2190, 53],
      [2690, 2100, 54],
      [2820, 1990, 81],
    ]);
  }
  function walkable(x, y) {
    if (x < 60 || x > width - 60 || y < 180 || y > 3300) return false;
    if (abs(y - river(x)) < bank(x) + 10) return abs(x - bridge.x) <= bridge.half;
    if (abs(y - bridge.y) < 214 && abs(x - bridge.x) > bridge.half && abs(x - bridge.x) < 98)
      return false;
    return edge(x, y) < 197 && !area.blocked(x, y);
  }
  const deck = (x, y) => abs(x - bridge.x) < 90 && abs(y - bridge.y) < 216;
  let seed = 59021;
  function rand() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const pick = (list) => list[floor(rand() * list.length)];
  const range = (lo, hi) => lo + rand() * (hi - lo);
  const inRect = (o, x, y, w, h) =>
    o.left <= x + w && o.top <= y + h && o.left + o.w >= x && o.top + o.h >= y;

  function populate() {
    area = cenarioPraia.colecao(assets, { point, width, woods: () => 0 }, { gameleira: 0.5 });
    const { add: place, block, props } = area;
    const house = place('posto', 1040, 706, 372);
    house.top = 706 - house.h + 8;
    for (let i = -2; i <= 2; i++) block(1040 + i * 63, 630, 57, 55);
    block(1040, 674, 60, 26);
    place('fonte', 660, 2210, 470);
    place('vigia', places.guarda.x, places.guarda.y, 52);
    block(places.guarda.x, places.guarda.y, 23, 13);
    for (const [p, w] of [
      [places.laço, 75],
      [places.ponte, 67],
    ]) {
      place('marco', p.x, p.y, w);
      block(p.x, p.y, 23, 13);
    }
    place('marco', places.saida.x, places.saida.y, 61, true);
    block(places.saida.x, places.saida.y, 19, 12);
    place('bolsa', places.ataduras.x, places.ataduras.y, 74);
    // Aberturas na copa sobre os percursos e os pontos de conversa.
    function open(x, y) {
      return (
        (abs(x - 1040) < 265 && y > 230 && y < 980) ||
        (abs(x - 660) < 265 && y > 1870 && y < 2310) ||
        (abs(x - bridge.x) < 220 && abs(y - bridge.y) < 390)
      );
    }
    const trees = ['figueira', 'bosque', 'gameleira', 'uvaia', 'gameleira'];
    const little = ['samambaia', 'capim', 'arbusto', 'bananeira', 'samambaia', 'heliconia'];
    function group(x, y, n) {
      for (let i = 0; i < n; i++) {
        const sprite = pick(little),
          xx = x + range(-58, 58),
          yy = y + range(-28, 36);
        if (abs(yy - river(xx)) < bank(xx) - 5 || edge(xx, yy) < -17 || open(xx, yy)) continue;
        const w =
          sprite === 'bananeira'
            ? range(145, 217)
            : sprite === 'capim'
              ? range(33, 56)
              : sprite === 'heliconia'
                ? range(55, 95)
                : range(77, 138);
        place(sprite, xx, yy, w, rand() < 0.5);
      }
    }
    for (let y = 70; y < height + 420; y += 149) {
      for (let x = -92 + range(-95, 90); x < width + 200; x += range(158, 223)) {
        const xx = round(x + range(-35, 35)),
          yy = round(y + range(-46, 46)),
          e = edge(xx, yy);
        if (open(xx, yy)) continue;
        const toRiver = abs(yy - river(xx)) - bank(xx);
        if (toRiver < 13) continue;
        if (e > 156) {
          const space = min(edge(xx, yy - 142), edge(xx, yy - 268), edge(xx, yy - 365));
          if (space > 90 && !(yy > river(xx) && toRiver < 230 && abs(xx - bridge.x) < 495)) {
            const tree = place(pick(trees), xx, yy, range(318, 493), rand() < 0.5);
            if (e >= 336 && space > 301) tree.depth = 2;
            group(xx, yy, 3);
          } else group(xx, yy, 6);
        } else if (e > 75) {
          if (rand() < 0.31) place('rochas', xx, yy, range(73, 157), rand() < 0.5);
          group(xx, yy, 3);
        }
      }
    }
    // Grupos de árvores e rochas que emolduram os principais enquadramentos.
    for (const [s, x, y, w, mirror] of [
      ['gameleira', 972, 3120, 450],
      ['figueira', 1682, 3070, 437],
      ['palmeira', 1622, 3276, 344],
      ['coqueiro', 994, 3378, 302],
      ['gameleira', 1665, 2368, 428],
      ['figueira', 1110, 2250, 302],
      ['bosque', 909, 2580, 344],
      ['gameleira', 1780, 2206, 359],
      ['bosque', 2564, 2182, 317],
      ['gameleira', 1760, 1500, 470],
      ['gameleira', 2612, 1446, 475, true],
      ['rochas', 2460, 1506, 188],
      ['rochas', 1990, 1526, 132],
      ['rochas', 1900, 1944, 136],
      ['rochas', 2352, 1975, 141, true],
      ['gameleira', 2926, 1958, 320],
      ['gameleira', 1390, 745, 456],
      ['gameleira', 685, 794, 462, true],
      ['rochas', 798, 770, 121],
      ['rochas', 1490, 903, 124],
      ['uvaia', 1680, 932, 332],
      ['gameleira', 2556, 761, 444],
      ['rochas', 2808, 810, 182],
      ['figueira', 3020, 821, 393],
      ['heliconia', 942, 738, 94],
      ['samambaia', 888, 766, 103],
      ['arbusto', 1186, 693, 132],
      ['heliconia', 1240, 725, 99],
      ['heliconia', 1563, 2476, 87],
      ['samambaia', 1389, 2462, 75],
      ['heliconia', 2369, 1453, 76],
      ['samambaia', 2099, 1466, 88],
      ['heliconia', 1986, 1916, 71],
      ['heliconia', 2703, 857, 67],
      ['samambaia', 2895, 884, 105],
      ['heliconia', 819, 2206, 84],
      ['samambaia', 530, 2231, 103],
      ['heliconia', 1463, 3166, 79],
      ['samambaia', 1489, 3165, 95],
    ])
      place(s, x, y, w, mirror);
    // As margens são irregulares mas conservam livres as duas cabeceiras.
    for (const side of [-1, 1])
      for (let x = 0; x < width; x += range(22, 68)) {
        if (abs(x - bridge.x) < 126 || abs(x - 660) < 214) continue;
        const y = river(x) + side * (bank(x) + range(-12, 21));
        if (rand() < 0.54) place(pick(['pedra', 'rochas']), x, y, range(31, 86), rand() < 0.5);
        place(
          pick(['capim', 'samambaia', 'capim', 'heliconia']),
          x,
          y + side * 21,
          range(35, 82),
          rand() < 0.5,
        );
      }
    for (let i = 0; i < 1950; i++) {
      const x = range(360, 3170),
        y = range(500, 3456),
        e = edge(x, y);
      if (e > 189 || abs(y - river(x)) < bank(x) + 45 || open(x, y)) continue;
      if (e > 5 && rand() < 0.66)
        place(pick(['capim', 'capim', 'samambaia', 'heliconia']), x, y, range(24, 58), rand() < 0.5);
      else if (e > -30 || rand() < 0.39)
        place(
          pick(['galho', 'graveto', 'folha', 'seixos', 'seixos']),
          x,
          y,
          range(15, 42),
          rand() < 0.5,
        );
    }
    props.sort((a, b) => a.y - b.y);
    area.back = props.filter((o) => o.depth || o.flat || o.w < 41);
    area.front = props.filter((o) => !o.depth && !o.flat && o.w >= 41);
    vento.prepare(area.front);
  }

  // Texturas repetíveis, recortadas com máscaras de baixa resolução. Assim a
  // grama conserva o detalhe original sem um bitmap do tamanho de todo o mapa.
  const patterns = {},
    grain = ondas.grain;
  const clamp = (x) => max(0, min(1, x));
  function noise(x, y) {
    const a = floor(x),
      b = floor(y),
      n = (a + 241 * b) & 65535,
      tx = x - a,
      ty = y - b;
    return (
      ((1 - tx) * grain[n] + tx * grain[(n + 1) & 65535]) * (1 - ty) +
      ((1 - tx) * grain[(n + 241) & 65535] + tx * grain[(n + 242) & 65535]) * ty
    );
  }
  let mask, layer;
  function cover(g, left, top, w, h) {
    const n = mask.canvas.width,
      count = n * n;
    const pixels = mask.createImageData(n, n);
    const path = new Uint8ClampedArray(count),
      green = new Uint8ClampedArray(count),
      stream = new Uint8ClampedArray(count),
      light = new Uint8ClampedArray(count);
    // Uma margem compartilhada de três pixels evita emendas.
    for (let u = 0; u < n; u++) {
      const x = left - 2 + u * 3,
        mid = river(x),
        span = bank(x);
      for (let v = 0; v < n; v++) {
        const y = top - 2 + v * 3,
          i = v * n + u,
          e = edge(x, y);
        const large = noise(x / 112, y / 78) - 0.5,
          detail = noise(x / 28, y / 17) - 0.5;
        const small = noise(x / 10, y / 7) - 0.5,
          speckle = grain[(x + 463 * y) & 65535] - 0.5;
        const d = e + large * 64 + detail * 39 + small * 20 + speckle * 10;
        const water = span - abs(y - mid) + detail * 11 + small * 6;
        const lip = clamp((water + 22) / 12);
        green[i] = 255 * clamp((d - 36 + detail * 57 + large * 140) / 104);
        path[i] = 255 * max(clamp((12 - d) / 25), lip);
        stream[i] = 255 * clamp((water + 2) / 4);
        const shade =
          clamp((e + 46) / 328) * 0.53 +
          0.04 +
          0.19 * clamp((large + 0.15) * 2 + detail * 0.84 + small * 0.37);
        light[i] =
          255 *
          (water > 0
            ? 0.07 + 0.47 * clamp(1 - water / 40) + 0.11 * large
            : water > -12
              ? 0.27 + detail * 0.25
              : shade);
      }
    }
    g.fillStyle = patterns.grama;
    g.fillRect(left, top, w, h);
    for (const [data, pattern] of [
      [green, patterns.musgo],
      [path, patterns.barro],
      [stream, patterns.agua],
      [light, '#071f26'],
    ]) {
      let any = false;
      for (let i = 0; i < count; i++) {
        const a = data[i];
        pixels.data[i * 4 + 3] = a;
        if (a) any = true;
      }
      if (!any) continue;
      mask.putImageData(pixels, 0, 0);
      layer.setTransform(1, 0, 0, 1, 0, 0);
      layer.globalCompositeOperation = 'copy';
      layer.imageSmoothingEnabled = false;
      layer.drawImage(mask.canvas, -2, -2, n * 3, n * 3);
      layer.globalCompositeOperation = 'source-in';
      layer.translate(-left, -top);
      layer.fillStyle = pattern;
      layer.fillRect(left, top, w, h);
      g.drawImage(layer.canvas, left, top);
    }
  }
  function buildTile(tile, left, top) {
    const g = tile.getContext('2d', { alpha: false }),
      w = tile.width,
      h = tile.height;
    if (!mask) {
      const canvas = (size) => {
        const c = document.createElement('canvas');
        c.width = c.height = size;
        return c.getContext('2d');
      };
      mask = canvas(Math.ceil((w + 4) / 3));
      layer = canvas(w);
    }
    g.setTransform(1, 0, 0, 1, -left, -top);
    cover(g, left, top, w, h);
    for (const o of area.props) {
      if (!inRect(o, left - 155, top - 151, w + 177, h + 198) || o.flat || o.sprite === 'bolsa')
        continue;
      const { x, y, w: sw, h: sh } = o;
      g.save();
      g.translate(x, y);
      if (o.tree) {
        g.transform(1, 0, -0.43, -0.28, 0, 0);
        if (o.flip) g.scale(-1, 1);
        g.globalAlpha = 0.33;
        g.drawImage(o.shadow, o.flip ? x - o.left - sw : o.left - x, o.top - y, sw, sh);
      } else {
        g.fillStyle = '#10241754';
        g.beginPath();
        g.ellipse(0, 0, sw * 0.43, sh * (o.sprite === 'vigia' ? 0.042 : 0.088), 0, 0, Math.PI * 2);
        g.fill();
      }
      g.restore();
    }
    for (const o of area.back) if (inRect(o, left, top, w, h)) praia.drawObject(g, o, null, 0);
  }
  function stream(ctx, cam, t) {
    if (cam.y + cam.h < 1400 || cam.y > 2020) return;
    const frame = floor(t * 24) / 24;
    ctx.save();
    // As faixas de reflexo se deslocam com a corrente. A margem fica fixa.
    const start = max(0, floor(cam.x) - 14),
      end = min(width, cam.x + cam.w + 14);
    ctx.globalAlpha = 0.18;
    ctx.fillStyle = patterns.agua;
    for (let x = start; x < end; x += 16) {
      const m = river(x),
        r = bank(x) - 19;
      const drift = round(t * 31 + 4 * sin(t * 2 + x * 0.021));
      ctx.save();
      ctx.translate(drift, round(sin(x * 0.042 + t * 1.8) * 2));
      ctx.fillRect(x - drift, round(m - r), 16, round(r * 2));
      ctx.restore();
    }
    for (let k = 0; k < 352; k++) {
      const x = round((k * 173 + frame * (12 + (k % 23))) % width);
      if (x < cam.x - 54 || x > cam.x + cam.w) continue;
      const pos = grain[k] * 1.86 - 0.93,
        y = round(river(x) + pos * bank(x) + sin(frame * 3 + k) * 2);
      if (y < cam.y - 10 || y > cam.y + cam.h + 10) continue;
      ctx.fillStyle = k % 3 ? '#c5eece' : '#f4ffe1';
      ctx.globalAlpha = 0.29 + 0.24 * sin(frame * 2.9 + k);
      const size = round(9 + grain[k + 200] * 22 + sin(frame * 2 + k) * 8);
      ctx.fillRect(x, y, size, 2);
      ctx.fillRect(x + size - 6, y - 2, size * 0.56, 2);
      if (k % 4 === 0) ctx.fillRect(x - 3, y + 6, size * 0.35, 2);
    }
    const bx = bridge.x,
      by = bridge.y;
    ctx.globalAlpha = 1;
    const shade = ctx.createLinearGradient(bx + 67, 0, bx + 141, 0);
    shade.addColorStop(0, '#04283186');
    shade.addColorStop(1, '#04283100');
    ctx.fillStyle = shade;
    ctx.fillRect(bx - 73, by - 155, 216, 317);
    ctx.drawImage(bridgeImg, bx - 91, by - 248, 182, 500);
    ctx.restore();
  }
  function prepare(images, ctx) {
    if (area) return;
    assets = images;
    bridgeImg = assets.ponte;
    for (const n of textures) patterns[n] = ctx.createPattern(images[n], 'repeat');
    paths();
    populate();
  }
  let nearby = [],
    lastX = Infinity,
    lastY = Infinity,
    lastW = 0,
    lastH = 0;
  function draw(ctx, cam, t) {
    praia.terrain(ctx, cam, buildTile);
    stream(ctx, cam, t);
    if (abs(lastX - cam.x) > 45 || abs(lastY - cam.y) > 45 || lastW !== cam.w || lastH !== cam.h) {
      lastX = cam.x;
      lastY = cam.y;
      lastW = cam.w;
      lastH = cam.h;
      nearby = area.front.filter((o) => inRect(o, lastX - 66, lastY - 66, cam.w + 132, cam.h + 132));
    }
    for (const o of nearby) if (o.wind) vento.update(o, t);
    return nearby;
  }
  function weather(ctx, cam, t) {
    praia.weather(ctx, cam, t);
    // Folhas soltas percorrem pequenos arcos no vento.
    for (let i = 0; i < 184; i++) {
      const p = (t / (5 + grain[i] * 5) + grain[i + 256]) % 1;
      const x = round(grain[i + 512] * width + p * 150 + 21 * cos(p * 12 + i));
      const y = round(grain[i + 1024] * height + p * 214 + sin(p * 14) * 10);
      if (x < cam.x - 6 || y < cam.y - 6 || x > cam.x + cam.w + 6 || y > cam.y + cam.h + 6) continue;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(sin(i + p * 9) * 1.7);
      ctx.globalAlpha = 0.86 * sin(p * Math.PI);
      ctx.fillStyle = i % 2 ? '#e1b760' : '#c8cd75';
      ctx.fillRect(-4, -1, 8, 2);
      ctx.fillRect(-3, -3, 5, 2);
      ctx.restore();
    }
  }
  return { width, height, spawn, arquivos, places, prepare, walkable, deck, draw, weather };
})();
