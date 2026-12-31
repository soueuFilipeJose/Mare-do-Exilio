// Vila do Vale. Os limites seguem o pé do morro, os degraus e as estacas.
// As coordenadas têm a mesma escala que a praia e a mata.
const vila = (() => {
  const { sin, cos, min, max, abs, round, floor, PI } = Math;
  const width = 2496,
    height = 2496;
  const spawn = { x: 940, y: 2036, d: 0 };
  const arquivos = [
    'morro',
    'tenda',
    'abrigo',
    'pavilhao',
    'cestos',
    'lancas',
    'arcos',
    'estacas',
    'portao',
    'lia',
    'guarda',
    'rosto-lia',
    'rosto-guarda',
  ];
  // No atalho da vila carregamos apenas as peças reutilizadas dos outros mapas.
  const praiaSprites = [
    'arbusto',
    'bananeira',
    'bosque',
    'capim',
    'figueira',
    'folha',
    'graveto',
    'palmeira',
    'pedra',
    'rochas',
    'samambaia',
    'seixos',
    'uvaia',
  ];
  const mataSprites = ['barro.webp', 'grama.webp', 'musgo.webp', 'gameleira.png', 'heliconia.png'];
  const places = [
    {
      id: 'palacio',
      x: 900,
      y: 931,
      radius: 92,
      lift: 175,
      half: 73,
      action: 'Verificar porta',
      message: 'A porta do palácio está fechada.',
    },
    {
      id: 'portao',
      x: 2060,
      y: 1479,
      radius: 94,
      lift: 174,
      half: 91,
      action: 'Verificar portão',
      message: 'Uma tranca pesada mantém o portão fechado.',
    },
    {
      id: 'lia',
      name: 'Lia',
      x: 786,
      y: 1076,
      radius: 105,
      lift: 84,
      half: 30,
      w: 72,
      h: 92,
      pivot: 43,
      columns: 5,
      action: 'Falar com Lia',
    },
    {
      id: 'guarda',
      name: 'Guarda',
      x: 2096,
      y: 1609,
      radius: 97,
      lift: 131,
      half: 28,
      w: 60,
      h: 136,
      pivot: 32,
      columns: 6,
      action: 'Falar com a guarda',
    },
  ];
  const residents = places.filter((o) => o.name);
  // A primeira conversa começa onde a de Lia e Nara terminou no vale.
  function dialogue(id, state) {
    if (id === 'lia')
      return state.metLia
        ? [
            ['Lia', 'Descobri outra coisa sobre essas suas orelhas.'],
            ['Exilado', 'Lá vem…'],
            ['Lia', 'Até que elas seguram bem os óculos.'],
          ]
        : [
            ['Lia', 'Já de pé? A curandeira jurou que você ia dormir até amanhã.'],
            ['Exilado', 'Você é a Lia, né? Reconheci a voz.'],
            ['Lia', 'Ah, não… Você ouviu a parte das orelhas?'],
            ['Exilado', 'Ouvi. Também ouvi você correndo pra buscar ajuda. Obrigado.'],
            ['Lia', 'Tropecei no cesto na volta. Olha só como ficaram as mangas.'],
            ['Exilado', 'Acho que cheguei aqui mais amassado que elas.'],
            ['Lia', 'Chegou mesmo. Senta aqui um pouquinho. Assim que eu limpar essa, a gente divide.'],
          ];
    return [
      ['Guarda', 'Pode olhar pelas frestas. Só não mexa na tranca.'],
      ['Exilado', 'Tem alguma coisa lá fora?'],
      ['Guarda', 'Ouvi uns galhos quebrando perto da cerca. Por enquanto, é melhor ficar deste lado.'],
    ];
  }
  const tents = [
    ['abrigo', 417, 1932, 364],
    ['tenda', 940, 1950, 394],
    ['pavilhao', 1464, 1927, 399],
  ];
  const fence = [
    [1470, 805],
    [1640, 954],
    [1785, 1150],
    [1968, 1397],
    [2152, 1509],
    [2339, 1806],
    [2450, 2068],
  ];
  const foot = [
    [116, 1392],
    [248, 1094],
    [384, 1020],
    [658, 1060],
    [689, 1077],
    [726, 916],
    [1075, 916],
    [1119, 1076],
    [1161, 1064],
    [1500, 1019],
    [1618, 964],
    [1640, 969],
  ];
  const fringe = [
    [116, 1400],
    [193, 1705],
    [200, 2024],
    [350, 2184],
    [642, 2199],
    [950, 2266],
    [1230, 2190],
    [1580, 2205],
    [1752, 2072],
    [1850, 1850],
    [2040, 1802],
    [2182, 1690],
    [2230, 1590],
  ];
  function line(points, x) {
    for (let i = 1; i < points.length; ++i) {
      const [a, b] = points[i - 1],
        [c, d] = points[i];
      if (x <= c) return b + ((x - a) * (d - b)) / (c - a);
    }
    return points.at(-1)[1];
  }
  const top = (x) => (x < 1640 ? line(foot, x) : line(fence, x) + 15);
  const bottom = (x) => line(fringe, x);
  function walkable(x, y) {
    if (x < 116 || x > 2230 || y < top(x) || y > bottom(x) || area.blocked(x, y)) return false;
    for (const [, tx, ty, w] of tents) {
      // A cobertura se projeta sobre o corredor, o piso ocupa só a base.
      if (abs(x - tx) < w * 0.445 + 7 && y < ty + 9 && y > ty - 144 + abs(x - tx) * 0.18) return false;
    }
    return true;
  }
  function hit(o, x, y) {
    // A ponta da lança passa diante da cerca. O corpo da guarda tem prioridade.
    if (o.id === 'portao') {
      if (residents.some((n) => hit(n, x, y))) return false;
      y -= (x - o.x) * (112 / 184);
    }
    if (o.id === 'lia' && x > o.x - 40 && x < o.x - 14 && y > o.y - 40 && y < o.y + 6) return true;
    return abs(x - o.x) < o.half && y >= o.y - o.lift - 10 && y <= o.y + 10;
  }
  const grain = ondas.grain;
  let seed = 408,
    area,
    assets;
  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const range = (a, b) => a + random() * (b - a);
  const pick = (a) => a[floor(a.length * random())];
  const inBox = (o, x, y, w, h) =>
    o.left <= x + w && o.top <= y + h && o.left + o.w >= x && o.top + o.h >= y;
  const canvas = (w, h = w) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c.getContext('2d');
  };
  // Máscara de desgaste. Várias larguras de pista se fundem em vez de
  // desenhar faixas de cor sólida. A máscara guia também o plantio.
  const step = 4,
    stride = width / step;
  let wear;
  function paths() {
    const g = canvas(stride, height / step);
    g.scale(1 / step, 1 / step);
    g.lineCap = g.lineJoin = 'round';
    const trails = [
      [
        176,
        'M901 996 C887 1170 952 1225 1048 1366 S1223 1517 1426 1513 S1810 1572 2071 1455 Q2180 1394 2318 1264',
      ],
      [131, 'M1125 1460 C974 1477 889 1492 793 1571 S683 1724 673 1865 Q669 2016 486 2020'],
      [121, 'M1280 1512 C1203 1630 1191 1731 1201 1877 S1299 2000 1472 2014'],
      [121, 'M657 1948 Q883 2140 1224 1958'],
      [109, 'M418 1919 Q404 2018 543 2012'],
      [145, 'M940 1931 L942 2055'],
      [108, 'M1462 1924 L1469 2009'],
      [86, 'M1240 1183 Q1180 1300 1038 1355'],
      [88, 'M551 1191 Q541 1458 891 1518'],
    ];
    for (const [w, d] of trails) {
      const path = new Path2D(d);
      for (let k = 1.67; k > 0.49; k -= 0.085) {
        g.lineWidth = k * w;
        g.strokeStyle = 'rgba(0,0,0,' + (k > 1.38 ? 0.047 : k > 1 ? 0.11 : 0.43) + ')';
        g.stroke(path);
      }
    }
    const raw = g.getImageData(0, 0, stride, height / step).data;
    wear = new Uint8Array(raw.length / 4);
    for (let i = 0; i < wear.length; i++) wear[i] = raw[4 * i + 3];
  }
  const worn = (x, y) => wear[round(x / step) + round(y / step) * stride] || 0;
  function noise(x, y) {
    const u = floor(x),
      v = floor(y),
      id = u + v * 231,
      a = x - u,
      b = y - v;
    return (
      ((1 - a) * grain[id & 65535] + a * grain[(id + 1) & 65535]) * (1 - b) +
      ((1 - a) * grain[(id + 231) & 65535] + a * grain[(id + 232) & 65535]) * b -
      0.5
    );
  }
  const patterns = {};
  let mask, layer;
  function ground(g, x, y, w) {
    if (!mask) {
      mask = canvas(Math.ceil((w + 9) / 3));
      layer = canvas(w);
    }
    const n = mask.canvas.width,
      rgba = mask.createImageData(n, n);
    const earth = new Uint8ClampedArray(n * n),
      moss = new Uint8ClampedArray(n * n),
      shade = new Uint8ClampedArray(n * n);
    for (let u = 0; u < n; u++) {
      const a = x + 3 * u - 4,
        low = bottom(a),
        high = top(a);
      for (let v = 0; v < n; v++) {
        const b = y + 3 * v - 4,
          i = v * n + u;
        const big = noise(a / 88, b / 72),
          d = noise(a / 28, b / 18),
          s = noise(a / 9, b / 7),
          dust = grain[(a + 416 * b) & 65535] - 0.5;
        const margin = max(116 - a, a - 2230, high - b, b - low);
        const e = worn(a + big * 72 + s * 23 + d * 36, b + d * 42 + big * 53 + dust * 15);
        earth[i] = max(0, e * 1.33 - 24 + d * 81 + s * 55 + dust * 39);
        moss[i] = (margin + 41 + big * 134 + s * 27 + d * 81) * 1.7;
        shade[i] = min(153, 25 + max(0, margin + 22) * 0.45 - big * 51 - d * 12) + max(0, 32 - e * 0.19);
      }
    }
    g.fillStyle = patterns.grama;
    g.fillRect(x, y, w, w);
    for (const [data, pattern] of [
      [moss, patterns.musgo],
      [earth, patterns.barro],
      [shade, '#0c2324'],
    ]) {
      for (let i = 0; i < data.length; i++) rgba.data[4 * i + 3] = data[i];
      mask.putImageData(rgba, 0, 0);
      layer.setTransform(1, 0, 0, 1, 0, 0);
      layer.globalCompositeOperation = 'copy';
      layer.drawImage(mask.canvas, -4, -4, 3 * n, 3 * n);
      layer.globalCompositeOperation = 'source-in';
      layer.translate(-x, -y);
      layer.fillStyle = pattern;
      layer.fillRect(x, y, w, w);
      g.drawImage(layer.canvas, x, y);
    }
  }
  // Projeta módulos de estacas e o portão na mesma linha usada nas colisões.
  // Só o eixo da cerca recua. As estacas continuam na vertical.
  function palisade(g) {
    for (let j = 1; j < fence.length; j++) {
      const [x, y] = fence[j - 1],
        [ex, ey] = fence[j],
        dx = ex - x,
        dy = ey - y;
      const gate = j === 4;
      const count = gate ? 1 : max(1, Math.round(dx / 156));
      g.save();
      g.translate(x, y);
      g.transform(1, dy / dx, 0, 1, 0, 0);
      // O espaço entre as estacas mostra o chão e a vegetação atrás delas.
      // As sombras repetem os intervalos em vez de cobrir a base com uma faixa.
      const span = dx / count;
      for (let k = 0; k < count; k++) {
        const img = gate ? assets.portao : assets.estacas;
        const h = gate ? 168 : 148 + sin(j * 8 + k) * 3;
        const extra = gate ? 5 : 1;
        g.save();
        g.translate(k * span, 0);
        if (!gate && (j + k) % 2) {
          g.translate(span, 0);
          g.scale(-1, 1);
        }
        g.save();
        g.globalAlpha = 0.23;
        g.transform(1, 0, -0.12, -0.13, 0, 0);
        g.drawImage(img, -extra, -h + 3, span + 2 * extra, h);
        g.restore();
        g.drawImage(img, -extra, -h + 3, span + 2 * extra, h);
        g.restore();
      }
      g.restore();
    }
  }
  function populate() {
    area = cenarioPraia.colecao(
      assets,
      { point: (x, y) => ({ x, y }), width, woods: () => 0 },
      { gameleira: 0.5 },
    );
    const { add, block, props } = area;
    const grove = ['gameleira', 'figueira', 'uvaia', 'bosque', 'gameleira'];
    const leaves = ['heliconia', 'samambaia', 'arbusto', 'samambaia', 'capim', 'bananeira'];
    function bush(x, y, w = 1) {
      const p = pick(leaves);
      const size = p === 'bananeira' ? 178 : p === 'capim' ? 47 : p === 'heliconia' ? 78 : 111;
      return add(p, x, y, size * w * range(0.65, 1.2), random() < 0.5);
    }
    // Mata alta atrás do penhasco e do cercado.
    for (let y = 44; y < 1900; y += 146)
      for (let x = -60; x < width + 150; x += range(163, 222)) {
        const xx = round(x + range(-55, 55)),
          yy = round(y + range(-50, 50));
        if (yy > top(xx) - 70 && xx < 2300) continue;
        if (xx < 1490 && xx > 312 && yy > 356) continue;
        const tree = add(pick(grove), xx, yy, range(363, 492), random() < 0.5);
        tree.depth = yy < top(xx) - 206 ? 2 : 1;
        for (let i = 0; i < 4; i++) bush(xx + range(-120, 120), yy + range(-28, 42), 1.28).behind = true;
      }
    // Moldura externa. Mantém livre a visão entre as três tendas.
    for (let x = -180; x < width + 260; x += range(115, 170)) {
      for (let y = bottom(x) + range(310, 390); y < height + 505; y += range(113, 177)) {
        if (y < 2100 && x > 1840) continue;
        const tree = add(pick(grove), round(x), round(y), range(340, 471), random() < 0.5);
        if (y - bottom(x) > 522) tree.depth = 1;
      }
    }
    for (let x = 90; x < 2250; x += range(23, 57)) {
      const y = bottom(x);
      bush(x, y + range(-5, 75), 1.1);
      bush(x + 15, y + range(52, 170), 1.8);
      if ((x > 645 && x < 1155) || (x > 1896 && x < 2230)) continue;
      bush(x, top(x) + range(-52, 11), 0.88);
    }
    const plants = [
      ['bananeira', 2291, 1902, 220],
      ['rochas', 2249, 1780, 159],
      ['heliconia', 2185, 1770, 107],
      ['samambaia', 2170, 1764, 121],
      ['arbusto', 1926, 1835, 131],
      ['bananeira', 1876, 1859, 145],
      ['palmeira', 357, 1441, 267, true],
      ['arbusto', 418, 1426, 111],
      ['heliconia', 380, 1454, 92],
      ['samambaia', 1360, 1220, 88],
      ['rochas', 1407, 1248, 148],
      ['heliconia', 1331, 1277, 99],
      ['gameleira', 168, 1167, 429],
      ['bosque', 43, 1330, 415],
      ['figueira', 101, 1609, 445],
      ['gameleira', 46, 1913, 438],
      ['palmeira', 237, 1597, 286],
      ['rochas', 177, 1639, 172],
      ['bananeira', 284, 1607, 168],
      ['gameleira', 1561, 1112, 418, true],
      ['rochas', 1678, 1182, 174],
      ['rochas', 1335, 1081, 141],
      ['rochas', 371, 1100, 184],
      ['uvaia', 366, 1149, 288],
      ['gameleira', 255, 2271, 379],
      ['bananeira', 270, 2104, 191],
      ['rochas', 230, 2156, 172],
      ['figueira', 1747, 2210, 428],
      ['gameleira', 1992, 2282, 478],
      ['bosque', 2226, 2200, 452],
      ['palmeira', 1790, 1979, 336, true],
      ['bananeira', 1641, 2069, 187],
      ['rochas', 1847, 1844, 143],
      ['uvaia', 2360, 2043, 399],
      ['gameleira', 2415, 2394, 456],
      ['rochas', 1990, 1853, 179],
      ['arbusto', 1378, 1105, 146],
      ['heliconia', 1302, 1086, 81],
      ['samambaia', 1201, 1072, 119],
      ['heliconia', 545, 1083, 85],
      ['samambaia', 600, 1093, 126],
      ['heliconia', 418, 1163, 83],
      ['heliconia', 1668, 1227, 92],
      ['samambaia', 1740, 1266, 137],
      ['bananeira', 1605, 1194, 206],
      ['heliconia', 255, 1695, 95],
      ['samambaia', 1571, 1675, 120],
      ['bananeira', 1664, 1748, 186],
      ['samambaia', 1706, 1747, 112],
      ['heliconia', 1779, 1774, 87],
      ['heliconia', 1138, 1813, 61],
      ['heliconia', 719, 1834, 70],
      ['bananeira', 776, 1834, 164],
      ['arbusto', 907, 2297, 151],
      ['heliconia', 555, 2198, 91],
      ['samambaia', 1092, 2231, 112],
      ['samambaia', 1160, 2264, 108],
      ['heliconia', 1453, 2178, 111],
      ['samambaia', 1594, 2174, 128],
    ];
    for (const params of plants) add(...params);
    for (const [p, x, y, w] of tents) {
      const tent = add(p, x, y, w);
      tent.top = y - tent.h + (p === 'tenda' ? 15 : 10);
      tent.building = true;
      // A soleira fica atrás do tapete que avança para fora da lona.
      tent.base = y;
      if (p === 'tenda') tent.y -= 58;
    }
    // Espalhados nos flancos de cada acesso, fora da trilha.
    for (const [p, x, y, w, flip] of [
      ['lancas', 566, 1187, 111],
      ['arcos', 1244, 1173, 78, true],
      ['arcos', 1722, 1362, 78],
      ['lancas', 2012, 1719, 111, true],
      ['cestos', 1100, 1972, 102],
      ['cestos', 293, 1962, 88, true],
    ]) {
      add(p, x, y, w, flip);
      block(x, y - 6, w * 0.43 + 9, p === 'cestos' ? 22 : 21);
    }
    for (let i = 0; i < 1160; i++) {
      const x = round(range(110, 2270)),
        y = round(range(925, 2320));
      if (
        (y < 1080 && x > 615 && x < 1174) ||
        (x > 1900 && x < 2230 && y < top(x) + 65) ||
        y < top(x) - 15 ||
        y > bottom(x) + 55 ||
        tents.some(([, tx, ty, w]) => abs(tx - x) < w * 0.46 && abs(ty - 80 - y) < 94)
      )
        continue;
      const e = worn(x, y);
      if (e < 104 && random() < 0.55) {
        if (random() < 0.76) add('capim', x, y, range(18, 53), random() < 0.5);
        else bush(x, y, 0.44);
      } else if (e < 190 || random() < 0.22)
        add(pick(['graveto', 'seixos', 'folha', 'pedra', 'folha']), x, y, range(13, 28), random() < 0.5);
    }
    // Afastar o capim dos pés da sentinela mantém a lança bem visível.
    const guard = residents.find((n) => n.id === 'guarda');
    for (let i = props.length - 1; i >= 0; i--) {
      const o = props[i];
      if (o.sprite === 'capim' && abs(o.x - guard.x) < 50 && abs(o.y - guard.y) < 45) props.splice(i, 1);
    }
    for (const n of residents) {
      n.left = n.x - n.pivot;
      n.top = n.y - n.h + 4;
      block(n.x, n.y - 6, 31, 23);
      if (n.id === 'lia') block(n.x - 24, n.y - 13, 21, 17);
    }
    props.sort((a, b) => a.y - b.y);
    // Preserva a semente do bosque, abrindo só a trilha lá fora.
    area.grove = props.filter(
      (o) => (o.depth || o.behind) && !(o.x > 1940 && o.x < 2440 && o.y > 1120 && o.y < 1630),
    );

    // Folhagem baixa do caminho do outro lado, atrás da grade vazada.
    for (const [sprite, x, y, w, flip] of [
      ['figueira', 1930, 1234, 355, true],
      ['gameleira', 2171, 1150, 352],
      ['arbusto', 2020, 1165, 135],
      ['samambaia', 2111, 1133, 124, true],
      ['samambaia', 2070, 1220, 145],
      ['bananeira', 2022, 1270, 178, true],
      ['heliconia', 2120, 1238, 84],
      ['samambaia', 2200, 1216, 89, true],
      ['bananeira', 2406, 1318, 196],
      ['arbusto', 2337, 1350, 119, true],
      ['samambaia', 2250, 1412, 138],
      ['heliconia', 2198, 1432, 96],
      ['capim', 2129, 1276, 49],
      ['capim', 2220, 1360, 45],
      ['capim', 2315, 1166, 38],
      ['capim', 2075, 1294, 41],
      ['pedra', 2147, 1350, 17],
      ['seixos', 2195, 1320, 25],
      ['folha', 2260, 1268, 18],
    ]) {
      const o = add(sprite, x, y, w, flip);
      o.behind = true;
      if (o.tree) o.depth = 1;
      area.grove.push(o);
    }
    area.ground = props.filter((o) => !o.behind && !o.depth && (o.flat || o.w < 41));
    area.fore = props.filter((o) => !o.behind && !o.depth && !o.flat && o.w >= 41);
    area.fore.push(...residents);
    vento.prepare(area.fore);
  }
  function shadow(g, o) {
    g.save();
    g.translate(o.x, o.base ?? o.y);
    if (o.name) {
      g.fillStyle = '#31231973';
      g.beginPath();
      g.ellipse(0, -2, 20, 5, 0, 0, PI * 2);
      g.fill();
      if (o.id === 'lia') {
        g.beginPath();
        g.ellipse(-25, -6, 13, 4, 0, 0, PI * 2);
        g.fill();
      }
      g.restore();
      return;
    }
    if (o.tree) {
      g.transform(1, 0, -0.48, -0.24, 0, 0);
      if (o.flip) g.scale(-1, 1);
      g.globalAlpha = 0.35;
      g.drawImage(o.shadow, o.flip ? o.x - o.left - o.w : o.left - o.x, o.top - o.y, o.w, o.h);
    } else {
      if (o.building) {
        g.translate(o.w * 0.055, -18);
        g.scale(o.w * 0.57, o.h * 0.25);
        const grad = g.createRadialGradient(0, 0, 0, 0, 0, 1);
        grad.addColorStop(0, '#14180abe');
        grad.addColorStop(0.69, '#151a106e');
        grad.addColorStop(1, '#151a1000');
        g.fillStyle = grad;
        g.fillRect(-1, -1, 2, 2);
        g.restore();
        return;
      }
      g.fillStyle = '#19231459';
      g.beginPath();
      g.ellipse(2, -6, o.w * 0.43, o.h * 0.084, 0, 0, PI * 2);
      g.fill();
    }
    g.restore();
  }
  function buildTile(tile, x, y) {
    const g = tile.getContext('2d', { alpha: false }),
      w = tile.width;
    g.setTransform(1, 0, 0, 1, -x, -y);
    ground(g, x, y, w);
    for (const o of area.grove) if (inBox(o, x, y, w, w)) praia.drawObject(g, o, null, 0);
    if (x + w > 1395 && y <= 2100) palisade(g);
    if (y <= 1090 && x < 1640) {
      g.fillStyle = '#10211688';
      g.beginPath();
      g.ellipse(896, 980, 675, 90, 0, 0, PI * 2);
      g.fill();
      g.drawImage(assets.morro, 170, 93, 1460, 971);
    }
    for (const o of area.ground) if (inBox(o, x, y, w, w)) praia.drawObject(g, o, null, 0);
    for (const o of area.fore) if (inBox(o, x - 273, y - 151, w + 296, w + 189)) shadow(g, o);
  }
  function prepare(images, ctx) {
    if (area) return;
    assets = images;
    for (const k of ['grama', 'barro', 'musgo']) patterns[k] = ctx.createPattern(images[k], 'repeat');
    paths();
    populate();
  }
  let visible = [],
    view;
  function drawResident(g, n, t, talking) {
    // Duas passadas do pano, uma pausa e outra manga. Lia olha para
    // quem fala com ela. A guarda mantém a haste da lança apoiada no chão.
    const cycle = t % 3.42;
    let frame;
    if (n.id === 'lia') frame = talking ? 24 : cycle < 2.64 ? floor((cycle * 24) / 1.32) % 24 : 0;
    else frame = floor(((t % 3.8) * 24) / 3.8);
    const { w, h, columns, left, top } = n;
    g.save();
    g.imageSmoothingEnabled = true;
    g.drawImage(
      assets[n.id],
      (frame % columns) * 2 * w,
      floor(frame / columns) * 2 * h,
      2 * w,
      2 * h,
      left,
      top,
      w,
      h,
    );
    g.restore();
  }
  function draw(g, cam, t) {
    praia.terrain(g, cam, buildTile);
    if (
      !view ||
      abs(cam.x - view.x) > 38 ||
      abs(cam.y - view.y) > 38 ||
      abs(view.w - cam.w) > 32 ||
      abs(view.h - cam.h) > 32
    ) {
      view = { ...cam };
      visible = area.fore.filter((o) => inBox(o, cam.x - 60, cam.y - 60, cam.w + 120, cam.h + 120));
    }
    for (const o of visible) if (o.wind) vento.update(o, t);
    return visible;
  }
  return {
    width,
    height,
    spawn,
    places,
    arquivos,
    praiaSprites,
    mataSprites,
    prepare,
    draw,
    drawResident,
    dialogue,
    walkable,
    hit,
    weather: mata.weather,
  };
})();
