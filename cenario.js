// Praia do Sul • composição das peças. Posições na grade do mapa, larguras em pixels do mundo.
// O ponto de cada peça fica no chão, junto às raízes ou à base da pedra.
const cenarioPraia = (() => {
  const itens = ['lenha', 'fogueira', 'garrafa', 'pena', 'pederneira', 'bolsa'];
  const arvores = {
    coqueiro: 0.86,
    palmeira: 0.45,
    coqueiros: 0.15,
    uvaia: 0.47,
    figueira: 0.46,
    bosque: 0.52,
  };
  const plantas = ['capim', 'palha', 'samambaia', 'arbusto', 'bananeira'];
  const pedras = ['pedra', 'rochas', 'costao', 'barranco'];
  const arquivos = [
    'areia',
    'caranguejo',
    'fonte',
    'concha',
    'seixos',
    'graveto',
    'galho',
    'tabua',
    'folha',
    ...Object.keys(arvores),
    ...plantas,
    ...pedras,
    ...itens,
  ];
  const { sin, abs, round, min, max, floor } = Math;
  // Uma semente fixa mantém os detalhes no mesmo lugar entre partidas.
  let seed = 10401;
  function rand() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const range = (a, b) => a + (b - a) * rand();
  const choose = (a) => a[floor(rand() * a.length)];

  function colecao(imagens, { point, woods, width }, extras = {}) {
    const raizes = { ...arvores, ...extras };
    const props = [],
      cols = Array.from({ length: Math.ceil(width / 128) }, () => []);
    function block(x, y, rx, ry) {
      for (let i = max(0, floor((x - rx) / 128)); i <= min(cols.length - 1, floor((x + rx) / 128)); i++)
        cols[i].push({ x, y, rx, ry });
    }
    function blocked(x, y) {
      for (const b of cols[floor(x / 128)]) {
        if (abs(y - b.y) < b.ry && ((x - b.x) / b.rx) ** 2 + ((y - b.y) / b.ry) ** 2 < 1) return true;
      }
      return false;
    }
    const shadows = {};
    function add(sprite, a, b, size, flip = false) {
      const image = imagens[sprite],
        { x, y } = point(a, b);
      // Conserva a proporção. Nenhuma peça é esticada além da própria resolução.
      const w = min(round(size), image.width),
        h = round((w * image.height) / image.width);
      const tree = Object.hasOwn(raizes, sprite),
        rock = pedras.includes(sprite);
      const ax = raizes[sprite] ?? 0.5,
        ay = tree ? 0.96 : rock ? 0.87 : sprite === 'fonte' ? 1 : 0.9;
      const left = round(x - (flip ? 1 - ax : ax) * w),
        top = round(y - ay * h);
      const flat = ['tabua', 'folha', 'galho', 'graveto', 'seixos', 'concha'].includes(sprite);
      const obj = { sprite, image, x, y, w, h, left, top, flip, tree, flat };
      props.push(obj);
      if (tree || flat) {
        if (!shadows[sprite]) {
          const c = document.createElement('canvas');
          c.width = image.width;
          c.height = image.height;
          const p = c.getContext('2d');
          p.drawImage(image, 0, 0);
          p.globalCompositeOperation = 'source-in';
          p.fillStyle = '#48372a';
          p.fillRect(0, 0, c.width, c.height);
          shadows[sprite] = c;
        }
        obj.shadow = shadows[sprite];
      }
      if (tree) {
        if (y >= woods(x) - 40) block(x, y, w * (sprite === 'bosque' ? 0.28 : 0.094) + 7, w * 0.048 + 5);
      } else if (rock && w > 62) {
        if (sprite === 'barranco') {
          for (let i = -2; i <= 2; i++) block(x + i * w * 0.177, y - h * 0.16, w * 0.136, h * 0.26);
        } else block(x, y - h * 0.08, w * 0.46 + 6, h * 0.22 + 6);
      } else if (sprite === 'fonte') block(x, y - h * 0.29, w * 0.51, h * 0.289);
      return obj;
    }

    return { props, add, block, blocked };
  }

  function montar(imagens, { point, woods, width, scale }, reserved) {
    seed = 10401;
    const { props, add, blocked } = colecao(imagens, { point, woods, width });
    // A mata se abre no centro. A nascente substitui um trecho da borda oeste.
    const verge = (x) => woods(x * scale) / scale;
    for (let row = 0; row < 4; row++) {
      for (let x = -27; x <= 1585; x += range(56, 89)) {
        const y = verge(x) - row * 62 - range(3, 20);
        const middle = 757 + 14 * sin(y * 0.045);
        if (abs(x - middle) < 64 || (row === 0 && abs(x - 269) < 86)) continue;
        const sprite = choose(
          row ? ['figueira', 'bosque', 'bosque'] : ['uvaia', 'bosque', 'figueira', 'palmeira'],
        );
        const o = add(sprite, x, y, range(312, 468), rand() < 0.5);
        o.depth = row;
      }
    }
    for (const [x, y, w, s, mirror] of [
      [682, 208, 372, 'figueira'],
      [838, 210, 408, 'bosque'],
      [704, 222, 255, 'coqueiro'],
      [818, 225, 275, 'palmeira'],
      [182, 278, 327, 'coqueiro'],
      [362, 259, 262, 'coqueiros'],
      [269, 294, 586, 'fonte'],
      [40, 373, 409, 'costao'],
      [64, 451, 541, 'barranco', true],
      [23, 519, 370, 'costao'],
      [70, 579, 296, 'coqueiros'],
      [1477, 459, 352, 'costao'],
      [1516, 502, 426, 'barranco'],
      [1496, 611, 391, 'costao'],
      [1422, 636, 238, 'coqueiro', true],
      [1210, 369, 570, 'barranco', true],
      [1341, 384, 417, 'costao'],
      [1378, 412, 310, 'palmeira'],
      [1092, 465, 412, 'costao', true],
      [1160, 500, 166, 'rochas'],
      [1039, 478, 303, 'coqueiro'],
      [99, 824, 134, 'rochas'],
      [29, 815, 348, 'costao'],
      [1505, 806, 376, 'costao', true],
      [1444, 844, 178, 'rochas'],
    ])
      add(s, x, y, w, mirror);
    for (let a = 0; a < 1536; a += range(13, 29)) {
      let b = verge(a);
      if (abs(a - 757) < 39 || abs(a - 269) < 94) continue;
      add(
        choose(['arbusto', 'samambaia', 'bananeira']),
        a,
        b + range(-12, 10),
        range(97, 250),
        rand() < 0.5,
      );
      add(
        choose(['capim', 'palha', 'samambaia']),
        a + range(-8, 10),
        b + range(8, 24),
        range(39, 96),
        rand() < 0.5,
      );
    }

    // Grupos de restinga e rochas. As clareiras deixam os objetivos e a faixa central livres.
    const patches = [];
    function island(x, y, w, s, name, size, flip = false) {
      patches.push({ x: x * scale, y: y * scale, w, h: w * 0.43, variant: floor(rand() * 4) });
      if (name) add(name, x, y, size, flip);
      const green = s === 'verde';
      const count = max(2, round(w / 51));
      for (let i = 0; i < count; i++) {
        const a = range(-0.4, 0.4),
          b = range(-0.16, 0.16);
        let spr = choose(
          green
            ? ['samambaia', 'capim', 'capim', 'arbusto', 'palha']
            : ['capim', 'capim', 'palha', 'palha', 'seixos'],
        );
        let size =
          range(0.65, 1) *
          (spr === 'arbusto' ? 131 : spr === 'samambaia' ? 118 : spr === 'seixos' ? 36 : 62);
        add(spr, x + (a * w) / scale, y + (b * w) / scale + 4, size, rand() < 0.5);
      }
      add('seixos', x + (range(-0.44, 0.44) * w) / scale, y + range(6, 14), range(19, 39), rand() < 0.5);
    }
    for (const [x, y, w, name, size, mirror] of [
      [99, 337, 357, 'palmeira', 373],
      [393, 396, 360, 'coqueiro', 307],
      [430, 419, 257, 'rochas', 120],
      [566, 292, 407, 'coqueiros', 319],
      [460, 321, 218, 'rochas', 149],
      [856, 315, 270, 'coqueiros', 231],
      [1018, 284, 339, 'uvaia', 303],
      [1137, 370, 250, 'bananeira', 228],
      [1389, 287, 383, 'bosque', 402],
      [1312, 396, 278, 'samambaia', 129],
      [1162, 457, 224, 'bananeira', 207],
      [1420, 502, 313, 'rochas', 184],
      [190, 547, 315, 'coqueiro', 250, true],
      [318, 592, 224, 'rochas', 141],
      [490, 641, 340, 'coqueiros', 268],
      [605, 487, 290, 'palmeira', 287],
      [908, 484, 328, 'coqueiro', 253, true],
      [1032, 616, 311, 'palmeira', 318],
      [1254, 615, 316, 'coqueiros', 267],
      [1440, 705, 295, 'rochas', 208],
      [590, 732, 269, 'coqueiro', 270, true],
      [939, 705, 241, 'coqueiros', 227, true],
    ])
      island(x, y, w, 'verde', name, size, mirror);
    for (const [x, y, w, name, size] of [
      [123, 467, 206, 'rochas', 144],
      [60, 670, 188, 'pedra', 83],
      [139, 725, 167],
      [211, 393, 177],
      [307, 511, 184],
      [409, 700, 145],
      [506, 447, 212, 'pedra', 86],
      [650, 346, 207],
      [684, 421, 148],
      [530, 575, 164],
      [658, 617, 172, 'pedra', 61],
      [792, 540, 115],
      [873, 414, 183, 'rochas', 117],
      [955, 587, 166],
      [1099, 667, 135],
      [1173, 566, 153],
      [1288, 499, 118],
      [1324, 696, 183],
      [835, 679, 133],
      [601, 684, 179, 'rochas', 88],
      [899, 739, 183, 'pedra', 53],
      [343, 311, 226],
      [1047, 513, 197, 'rochas', 126],
    ])
      island(x, y, w, 'seco', name, size, rand() < 0.5);

    // Restinga da maré alta, visível também na câmera vertical.
    add('capim', 792, 708, 54);
    add('palha', 782, 710, 32, true);
    add('capim', 714, 735, 34, true);
    // Destroços curtos e conchas. As larguras são menores que os 116 px de altura do herói.
    for (const [sprite, locations] of Object.entries({
      graveto: [
        [682, 752, 40],
        [791, 690, 34],
        [842, 563, 41],
        [713, 367, 36],
        [445, 522, 42],
        [264, 730, 36],
        [1142, 581, 37],
        [1332, 390, 30],
        [1005, 735, 45],
        [510, 312, 35],
      ],
      tabua: [
        [883, 764, 69],
        [364, 745, 71],
        [622, 578, 57],
        [1284, 751, 78],
        [1137, 711, 64],
        [280, 440, 69],
      ],
      galho: [
        [641, 727, 75],
        [955, 642, 73],
        [461, 689, 64],
        [202, 613, 58],
        [824, 459, 68],
        [1238, 672, 58],
        [1465, 551, 57],
      ],
      folha: [
        [565, 757, 86],
        [465, 667, 75],
        [581, 498, 78],
        [870, 330, 84],
        [1110, 422, 91],
        [980, 691, 83],
        [120, 602, 68],
        [388, 429, 71],
        [1258, 639, 68],
      ],
    }))
      for (const [x, y, w] of locations) add(sprite, x, y, w, rand() < 0.5);
    for (let i = 0; i < 350; i++) {
      const x = range(16, 1520),
        y = i < 110 ? range(716, 787) : range(verge(x) + 25, 751);
      const sprite = rand() < 0.65 ? 'seixos' : y > 642 ? 'concha' : 'pedra';
      const size = sprite === 'seixos' ? range(11, 34) : range(9, 19),
        flip = rand() < 0.5;
      // Os objetos de interação ficam livres de pedrinhas e conchas.
      const pos = point(x, y);
      if (reserved.some((o) => (pos.x - o.x) ** 2 + (pos.y - o.y) ** 2 < 58 ** 2)) continue;
      add(sprite, x, y, size, flip);
    }
    return { props, patches, blocked };
  }
  return { arquivos, itens, montar, colecao };
})();
