// Praia do Sul. Toda a geometria da costa é definida nos pixels da arte de fundo.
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
  // Bordas rochosas, tronco, lago e a baía abrigada a leste.
  const blocks = [
    [
      [0, 316],
      [52, 339],
      [72, 372],
      [110, 400],
      [122, 458],
      [81, 475],
      [46, 484],
      [44, 509],
      [0, 533],
    ],
    [
      [0, 554],
      [60, 568],
      [56, 610],
      [0, 624],
    ],
    [
      [228, 414],
      [279, 411],
      [298, 396],
      [291, 362],
      [311, 394],
      [351, 424],
      [386, 417],
      [365, 432],
      [443, 449],
      [482, 420],
      [465, 455],
      [499, 465],
      [489, 489],
      [455, 496],
      [415, 468],
      [337, 446],
      [291, 470],
      [311, 443],
      [241, 452],
      [307, 429],
    ],
    [
      [1004, 481],
      [1013, 445],
      [1039, 406],
      [1080, 389],
      [1134, 400],
      [1161, 358],
      [1178, 321],
      [1215, 304],
      [1263, 301],
      [1337, 319],
      [1395, 344],
      [1415, 390],
      [1398, 421],
      [1350, 410],
      [1347, 390],
      [1270, 362],
      [1212, 389],
      [1156, 418],
      [1171, 470],
      [1194, 490],
      [1205, 513],
      [1143, 507],
      [1121, 487],
    ],
    [
      [1536, 316],
      [1496, 380],
      [1493, 419],
      [1457, 423],
      [1426, 471],
      [1398, 505],
      [1425, 517],
      [1463, 488],
      [1497, 533],
      [1536, 543],
    ],
    [
      [1536, 541],
      [1466, 573],
      [1427, 609],
      [1462, 629],
      [1455, 662],
      [1523, 658],
      [1536, 675],
    ],
    [
      [159, 248],
      [209, 210],
      [295, 149],
      [368, 219],
      [343, 266],
      [305, 272],
      [274, 294],
      [232, 295],
      [195, 278],
      [160, 278],
    ],
  ].map((points) => {
    const xs = points.map((p) => p[0]),
      ys = points.map((p) => p[1]);
    const left = min(...xs),
      right = max(...xs),
      top = min(...ys),
      bottom = max(...ys);
    return (x, y) => {
      if (x < left || x > right || y < top || y > bottom) return false;
      let inside = false;
      for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
        const [ax, ay] = points[i],
          [bx, by] = points[j];
        if (ay > y !== by > y && x < ax + ((bx - ax) * (y - ay)) / (by - ay)) inside = !inside;
      }
      return inside;
    };
  });
  const rocks = [
    [234, 414, 9, 6],
    [481, 422, 6, 5],
    [243, 451, 6, 4],
    [291, 468, 6, 5],
    [291, 365, 4, 7],
    [50, 527, 37, 21],
    [74, 594, 22, 19],
    [122, 467, 21, 15],
    [186, 264, 30, 16],
    [1392, 622, 24, 17],
    [1364, 513, 17, 12],
    [1382, 432, 16, 12],
    [1420, 284, 18, 11],
    [46, 814, 35, 23],
    [1504, 796, 41, 36],
    [1452, 845, 29, 24],
    [98, 839, 19, 15],
  ];
  function walkable(x, y) {
    if (!(x >= 54 && x <= width - 54 && y >= woods(x) && y <= tide(x) + 42)) return false;
    x /= scale;
    y /= scale;
    for (const block of blocks) if (block(x, y)) return false;
    for (const [cx, cy, rx, ry] of rocks) {
      if (abs(x - cx) < rx && abs(y - cy) < ry && ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1)
        return false;
    }
    return true;
  }

  // A água é desenhada pixel a pixel, numa camada separada da areia e das pedras.
  // Cristas avançam para o norte, quebram e deixam uma película de água na areia.
  const coast = (x) => 807 + 5.5 * sin(x * 0.034 + 1.7) + 3 * sin(x * 0.061) + 1.2 * sin(x * 0.145);
  const tide = (x) => scale * coast(x / scale);
  const surge = (x, t) => 9.4 * sin(1.06 * t + 0.011 * x) + 3.6 * cos(t * 0.69 - 0.028 * x);
  const wetLine = (x, t) => tide(x) + scale * surge(x / scale, t);
  const canvas = document.createElement('canvas');
  canvas.width = 1536;
  canvas.height = 248;
  const pen = canvas.getContext('2d'),
    pixels = pen.createImageData(1536, 248),
    rgba = new Uint32Array(pixels.data.buffer);
  const color = (r, g, b, a = 255) => (a << 24) | (b << 16) | (g << 8) | r;
  const mix = (a, b, k) => color(...a.map((c, i) => round(c + (b[i] - c) * k)));
  const rgb = [
    [139, 191, 178],
    [94, 174, 173],
    [53, 145, 161],
    [37, 120, 153],
    [33, 98, 135],
    [30, 84, 119],
  ];
  const colors = Array.from({ length: 256 }, (_, i) => {
    const d = max(0, min(4.99, (i - 18) / 42)),
      j = floor(d);
    return mix(rgb[j], rgb[j + 1], d - j);
  });
  const froth = color(243, 245, 230),
    bubble = color(200, 229, 217),
    lace = color(169, 212, 209);
  const wetSand = Array.from({ length: 64 }, (_, i) => mix([230, 177, 119], [165, 147, 123], i / 63));
  const grain = new Float32Array(65536),
    ripples = new Float32Array(65536);
  let seed = 43;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  for (let i = 0; i < grain.length; i++) grain[i] = random();
  for (let j = 0; j < 256; j++)
    for (let i = 0; i < 256; i++) {
      const k = j * 256 + i;
      ripples[k] = grain[(k >> 2) & 65535] * 0.52 + grain[(k >> 3) & 65535] * 0.27 + grain[k] * 0.21;
    }
  let lastFrame = -1,
    lastLeft = 0,
    lastRight = 0;
  function water(ctx, map, cam, t) {
    if (cam.y + cam.h < 776 * scale) return;
    const frame = floor(t * 20),
      start = max(0, floor(cam.x / scale)),
      end = min(1536, Math.ceil((cam.x + cam.w) / scale));
    if (frame !== lastFrame || start < lastLeft || end > lastRight) {
      lastFrame = frame;
      lastLeft = max(0, start - 15);
      lastRight = min(1536, end + 15);
      const now = frame / 20,
        rowCount = min(248, Math.ceil((cam.y + cam.h) / scale) - 776 + 18);
      const drag = floor(now * 5),
        flow = floor(now * 12),
        swell = Math.round(now * 2.7);
      for (let x = lastLeft; x < lastRight; x++) {
        const base = coast(x),
          shift = surge(x, now);
        const noise = grain[(x + drag) & 65535];
        const edge = round(base + shift + sin(0.24 * x + now * 2) + noise * 1.75);
        const beach = round(785 + 1.7 * sin(x * 0.12) + 1.8 * grain[x]);
        const peak =
          now * 12.5 +
          sin(0.017 * x - now * 0.62) * 6 +
          sin(x * 0.082 + now * 0.9) * 2 +
          sin(x * 0.029) * 3;
        const strip = floor(5 * sin(x * 0.036 + now * 0.8)),
          waveX = x + floor(2 * cos(now + x * 0.011));
        for (let row = 0; row < rowCount; row++) {
          const y = row + 776,
            idx = row * 1536 + x,
            d = y - edge;
          if (d < 0) {
            rgba[idx] =
              y >= beach
                ? wetSand[min(63, floor((y - beach) * 1.15 + grain[(x + y * 91) & 65535] * 4))]
                : 0;
            continue;
          }
          const n = grain[((y + flow) * 677 + x) & 65535];
          const shimmer = ripples[(((y + swell + strip) >> 1) * 256 + ((waveX + drag) & 255)) & 65535];
          const fine = ripples[((y + drag) * 256 + ((x - drag) & 255)) & 65535];
          const depth = y - base;
          const crest = (y + peak + 1510 + n * 2) % 58;
          const line = crest < 10 ? crest : crest - 58;
          const h = sinWave[floor((y + x * 0.03) * 2 + now * 5) & 255];
          let c =
            colors[max(0, min(255, round(18 + depth + 30 * (shimmer - 0.5) + 25 * (fine - 0.5) + h)))];
          if (d < 2 || (d < 5 && n > 0.37 + d * 0.087)) c = froth;
          else if (d < 4 || (d < 9 && n > 0.84)) c = bubble;
          else if (d < 14 && n > 0.94) c = lace;
          else if (depth > 18 && abs(line) < 1.3 && n > 0.22 && fine > 0.2) c = froth;
          else if (depth > 14 && line > 0 && line < 4 && n > 0.46 + line * 0.1) c = bubble;
          else if (line > 0 && line < 6 && fine > 0.56) c = lace;
          else if (fine > 0.88) c = shimmer > 0.6 ? bubble : lace;
          else if (fine > 0.79 || shimmer > 0.86) c = colors[max(0, floor(depth - 16))];
          rgba[idx] = c;
        }
      }
      pen.putImageData(pixels, 0, 0, lastLeft, 0, lastRight - lastLeft, rowCount);
    }
    ctx.drawImage(canvas, 0, 776 * scale, width, 248 * scale);
    // As rochas quebram a corrente nas duas pontas da praia.
    if (start < 125 || end > 1400) {
      ctx.save();
      ctx.scale(scale, scale);
      ctx.clip(rockMask);
      ctx.drawImage(map, 0, 0);
      ctx.restore();
    }
  }
  const sinWave = Array.from({ length: 256 }, (_, i) => 4 * sin((i * Math.PI) / 8));
  const rockMask = new Path2D(
    'M4 835 L18 812 32 810 37 798 58 793 74 810 77 834 59 841 17 840Z M69 842L83 828 98 825 113 844 94 855 68 849Z M0 837L23 850 25 867 0 867Z M1461 813L1470 790 1480 784 1494 767 1536 761 1536 842 1494 839 1465 822Z M1419 854L1425 836 1448 817 1467 816 1480 846 1460 860Z M1486 880L1497 858 1520 848 1536 858 1536 889Z',
  );
  function drawCoast(ctx, map, cam, t) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(map, 0, 0, width, height);
    water(ctx, map, cam, t);
    if (cam.y < 950 && cam.x < 1110) {
      for (let i = 0; i < 37; i++) {
        const p = (t * 1.31 + i * 0.293) % 1;
        ctx.fillStyle = i % 3 ? '#d4f4ecaf' : '#fffdfc90';
        ctx.fillRect(
          scale * (262 + ((i * 11) % 28)),
          scale * floor(168 + p * 58),
          scale,
          scale * (2 + (i % 5)),
        );
      }
      for (let i = 0; i < 8; i++) {
        const p = (t * 0.73 + i * 0.291) % 1;
        ctx.strokeStyle = 'rgba(232,251,243,' + (0.6 - 0.6 * p) + ')';
        ctx.lineWidth = 2.3;
        ctx.beginPath();
        ctx.ellipse(
          (230 + ((i * 37) % 64)) * scale,
          (230 + i * 6) * scale,
          scale * (6 + p * 12),
          scale * (2 + p * 3),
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
  // Grupos baixos de seixos e capim. Cada ilha de vegetação tem uma silhueta própria.
  const details = [];
  function scatter(x, y, kind) {
    const image = document.createElement('canvas');
    image.width = 110;
    image.height = 58;
    const g = image.getContext('2d');
    function rect(x, y, w, h, col) {
      g.fillStyle = col;
      g.fillRect(round(x), round(y), w, h);
    }
    for (let j = 0; j < 19; j++) {
      let a = random() * 96 + 6,
        b = 31 + random() * 16;
      rect(a, b, 1 + floor(random() * 4), 1, '#c899668a');
      rect(a - 1, b - 1, 2, 1, '#fff0c9a5');
    }
    const n = 2 + floor(random() * 4);
    for (let j = 0; j < n; j++) {
      const a = 20 + random() * 61,
        b = 30 + random() * 10,
        w = 3 + floor(random() * 7);
      rect(a - 2, b, w + 5, 1, '#9d754680');
      rect(a, b - 2, w, 3, '#826e60');
      rect(a + 1, b - w / 2, w - 2, round(w / 2), '#b5a69a');
      rect(a + 1, b - w / 2, round(w * 0.46), 1, '#e0d2bb');
    }
    if (kind === 'grass') {
      for (let k = 0; k < 6; k++) {
        const a = 18 + random() * 66,
          b = 25 + random() * 13;
        rect(a - 6, b, 19, 2, '#95733b6c');
        rect(a - 3, b - 1, 9, 2, '#87813b');
        for (let j = 0; j < 11; j++) {
          const lean = random() * 2 - 1,
            h = 6 + random() * 16 * (1 - abs(lean) * 0.45);
          for (let i = 0; i < h; i++) {
            const left = a + lean * (2 + (i * i) / 19);
            rect(
              left,
              b - i,
              i / h > 0.7 ? 1 : 2,
              1,
              i / h > 0.7 ? '#adac59' : i / h > 0.38 ? '#838e44' : '#666932',
            );
            if (j % 3 === 0) rect(left - 1, b - i, 1, 1, i / h > 0.48 ? '#d4c376' : '#909341');
          }
        }
      }
    }
    details.push({ ...point(x, y), image, kind });
  }
  for (const [x, y] of [
    [197, 373],
    [323, 507],
    [471, 322],
    [589, 479],
    [676, 390],
    [856, 467],
    [804, 307],
    [902, 315],
    [996, 593],
    [1130, 331],
    [1265, 608],
    [1346, 460],
    [555, 638],
    [394, 600],
    [945, 706],
    [151, 562],
  ])
    scatter(x, y, 'grass');
  for (const [x, y] of [
    [620, 693],
    [677, 743],
    [848, 716],
    [796, 686],
    [655, 550],
    [771, 480],
    [954, 405],
    [991, 353],
    [574, 424],
    [502, 356],
    [858, 548],
    [875, 385],
    [687, 296],
    [204, 664],
    [559, 527],
    [361, 692],
    [716, 587],
    [1023, 618],
    [1205, 589],
    [1127, 702],
    [1291, 502],
    [1092, 292],
  ])
    scatter(x, y, 'stone');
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
    for (const { x, y, image, kind } of details) {
      if (x < cam.x - 150 || x > cam.x + cam.w + 150 || y < cam.y - 70 || y > cam.y + cam.h + 105)
        continue;
      const k = kind === 'grass' ? 2.25 : 1.66;
      ctx.drawImage(image, x - 55 * k, y - 38 * k, 110 * k, 58 * k);
    }
    // Passadas laterais curtas e pausas entre elas.
    for (const [bx, by] of crabs) {
      const cycle = t * 0.83 + bx,
        offset = max(-1, min(1, sin(cycle) * 1.6));
      const x = round(bx * scale + offset * 54),
        y = round(by * scale + 6 * cos(cycle * 2));
      if (x < cam.x - 30 || x > cam.x + cam.w + 30 || y < cam.y - 30 || y > cam.y + cam.h + 30) continue;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(2, 2);
      ctx.fillStyle = '#77543650';
      ctx.fillRect(-7, 0, 15, 2);
      const pose = abs(offset) < 1 ? floor(t * 13) % 2 : 0;
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.scale(side, 1);
        ctx.fillStyle = '#773826';
        for (let i = 0; i < 3; i++) {
          ctx.fillRect(3 + i, -1 - i, 3, 1);
          ctx.fillRect(5 + i + ((pose + i) % 2), -i, 1, 2);
        }
        ctx.fillRect(4, -4, 3, 2);
        ctx.fillRect(5, -6, 3, 2);
        ctx.fillStyle = '#c6623d';
        ctx.fillRect(5, -6, 2, 2);
        ctx.restore();
      }
      ctx.fillStyle = '#643729';
      ctx.fillRect(-5, -3, 10, 3);
      ctx.fillRect(-3, -4, 6, 5);
      ctx.fillStyle = '#b95331';
      ctx.fillRect(-4, -3, 8, 3);
      ctx.fillStyle = '#e89056';
      ctx.fillRect(-3, -4, 6, 2);
      ctx.fillStyle = '#422c26';
      ctx.fillRect(-3, -5, 1, 2);
      ctx.fillRect(2, -5, 1, 2);
      ctx.restore();
    }
    ctx.restore();
  }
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
      const shadow = ctx.createRadialGradient(0, 0, 5, 0, 0, 442);
      shadow.addColorStop(0, '#23314326');
      shadow.addColorStop(1, '#20314600');
      ctx.fillStyle = shadow;
      ctx.fillRect(-442, -442, 884, 884);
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
    drawCoast,
    detailsAt,
    strand,
    weather,
    point,
  };
})();
