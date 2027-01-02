// Gera os ciclos de movimento e as poses da queda e do banho. Não é executado no navegador.
const { createCanvas, loadImage } = require('@napi-rs/canvas');
const sharp = require('sharp');
process.chdir(__dirname);
const { PI, sin, cos, min, max, hypot, round, sqrt, atan2 } = Math;
const unit = 0.145,
  frames = 24,
  width = 144,
  height = 176;
const canvas = createCanvas(1024, 1024),
  g = canvas.getContext('2d');
const ink = '#1b1522',
  dark = '#211e33',
  pants = '#393547',
  fabric = '#ebd3b2',
  skin = '#f0aa78';
let img;
function poly(points, fill, outline = 0) {
  g.beginPath();
  for (let i = 0; i < points.length; i += 2) g.lineTo(points[i], points[i + 1]);
  g.closePath();
  if (fill) {
    g.fillStyle = fill;
    g.fill();
  }
  if (outline) {
    g.strokeStyle = ink;
    g.lineWidth = outline;
    g.stroke();
  }
}
function oval(p, w, h, fill) {
  g.beginPath();
  g.ellipse(p.x, p.y, w, h, 0, 0, 2 * PI);
  g.fillStyle = fill;
  g.fill();
}
function at(p, angle, fn) {
  g.save();
  g.translate(p.x, p.y);
  g.rotate(angle);
  fn();
  g.restore();
}
function curve(a, t) {
  const v = t * a.length,
    j = Math.floor(v),
    f = v - j;
  const tap = (i) => a[(j + i + a.length) % a.length];
  const p = tap(-1),
    q = tap(0),
    r = tap(1),
    s = tap(2);
  return q + 0.5 * f * (r - p + f * (2 * p - 5 * q + 4 * r - s + f * (3 * (q - r) + s - p)));
}
// Deslocamento longitudinal, altura do tornozelo, inclinação da bota e
// altura do quadril. O pé apoiado recua à mesma velocidade que o chão.
const walk = [
  [142, 81, 20, -41, -102, -163, -190, -165, -104, -20, 77, 131],
  [58, 55, 55, 55, 63, 79, 101, 134, 130, 100, 73, 61],
  [-10, 0, 0, 0, 5, 18, 34, 46, 41, 24, 8, -4],
  [383, 393, 402, 406, 393, 383],
];
const run = [
  [171, 82, -5, -92, -174, -236, -263, -212, -95, 23, 136, 191],
  [62, 55, 58, 78, 113, 167, 232, 249, 217, 176, 123, 82],
  [-12, 0, 2, 19, 38, 56, 73, 87, 61, 33, 9, -9],
  [377, 355, 350, 362, 382, 397],
];
// As duas metades do membro compartilham o mesmo contorno no encaixe.
// A silhueta completa é desenhada antes do volume e das dobras do tecido.
function limb(a, b, c, radii, cloth, far) {
  const fill = cloth ? (far ? '#2c293d' : pants) : far ? '#c58059' : skin;
  const shadow = cloth ? (far ? '#181729' : dark) : far ? '#99533c' : '#bb684b';
  const light = cloth ? (far ? '#3d374c' : '#524858') : far ? '#da925f' : '#ffca92';
  function section(p, q, r0, r1, edge) {
    const length = hypot(q.x - p.x, q.y - p.y);
    at(p, -atan2(q.x - p.x, q.y - p.y), () => {
      const w = (r0 + r1) * 0.53;
      if (edge) {
        poly(
          [
            -r0 - 6,
            0,
            -w - 6,
            length * 0.45,
            -r1 - 6,
            length,
            r1 + 6,
            length,
            w + 6,
            length * 0.45,
            r0 + 6,
            0,
          ],
          ink,
        );
        oval({ x: 0, y: 0 }, r0 + 6, r0 + 6, ink);
        oval({ x: 0, y: length }, r1 + 6, r1 + 6, ink);
      } else {
        oval({ x: 0, y: 0 }, r0, r0, fill);
        oval({ x: 0, y: length }, r1, r1, fill);
        poly([-r0, 0, -w, length * 0.45, -r1, length, r1, length, w, length * 0.45, r0, 0], fill);
        poly(
          [
            r0 * 0.65,
            -4,
            w * 0.96,
            length * 0.45,
            r1,
            length,
            r1 * 0.3,
            length,
            r1 * 0.57,
            length * 0.6,
          ],
          shadow,
        );
        poly(
          [
            -r0 * 0.8,
            0,
            -w * 0.86,
            length * 0.46,
            -r1 * 0.78,
            length * 0.78,
            -w * 0.45,
            length * 0.42,
            -r0 * 0.34,
            0,
          ],
          light,
        );
        if (cloth) {
          poly(
            [
              -r1,
              length - 15,
              w * 0.52,
              length * 0.65,
              -r1 * 0.13,
              length - 11,
              r1 * 0.74,
              length - 3,
              -r1,
              length + 4,
            ],
            shadow,
          );
          poly(
            [-r1, length - 25, -r1 * 0.5, length - 38, r1 * 0.38, length * 0.62, -r1 * 0.6, length - 28],
            light,
          );
        }
      }
    });
  }
  for (const edge of [true, false]) {
    section(a, b, radii[0], radii[1], edge);
    section(b, c, radii[1], radii[2], edge);
  }
}
// Centros das cinco vistas na prancha.
const centers = [178, 543, 877, 1234, 1595];
const chest = [
  [
    104, 176, 247, 176, 257, 253, 243, 330, 267, 417, 244, 404, 228, 435, 218, 426, 205, 466, 178, 430,
    153, 449, 134, 396, 110, 427, 88, 423, 107, 348, 106, 264,
  ],
  [
    486, 170, 588, 176, 626, 228, 604, 311, 601, 354, 619, 422, 606, 409, 590, 450, 577, 465, 562, 439,
    544, 439, 521, 393, 493, 426, 463, 412, 482, 351, 482, 265,
  ],
  [
    826, 172, 892, 170, 949, 226, 945, 344, 956, 449, 934, 429, 922, 451, 899, 425, 862, 433, 823, 455,
    806, 474, 819, 374, 828, 305,
  ],
  [
    1188, 170, 1284, 170, 1308, 211, 1271, 302, 1298, 417, 1271, 398, 1240, 450, 1227, 438, 1210, 459,
    1199, 440, 1177, 469, 1169, 415, 1176, 340, 1149, 242,
  ],
  [
    1508, 172, 1670, 172, 1685, 221, 1657, 337, 1684, 431, 1653, 406, 1632, 440, 1614, 457, 1596, 441,
    1570, 462, 1553, 472, 1530, 406, 1504, 433, 1527, 346, 1526, 245,
  ],
];
function body(dir, hip, lean, breath, tilt, bob) {
  const m = centers[dir];
  at(hip, lean, () => {
    g.translate(-m, -429);
    // O tecido sob o braço também precisa existir no perfil.
    const w = [74, 68, 55, 68, 74][dir];
    poly([m - w, 429, m - w, 233, m - 43, 186, m + 42, 186, m + w, 234, m + w, 429], pants, 5);
    poly(
      [m - w, 380, m - w, 217, m - 33, 178, m + 34, 178, m + w, 240, m + w, 369, m + 39, 404, m, 421],
      fabric,
      6,
    );
    g.save();
    g.translate(0, 429);
    g.scale(1, 1 + breath / 255);
    g.translate(0, -429);
    poly(chest[dir]);
    g.clip();
    g.drawImage(img, m - 142, 164, 284, 320, m - 142, 164, 284, 320);
    if (dir === 2) {
      poly(
        [814, 219, 876, 226, 870, 321, 883, 376, 861, 419, 843, 433, 827, 452, 812, 420, 819, 344],
        fabric,
        5,
      );
      poly([816, 298, 875, 249, 832, 330, 853, 318, 817, 369], '#aa8576');
      poly([819, 381, 916, 328, 880, 378, 898, 370, 835, 404], '#b9957e');
      poly(
        [878, 214, 886, 288, 871, 319, 864, 414, 879, 424, 900, 424, 875, 395, 879, 326, 894, 251],
        fabric,
      );
    }
    g.restore();
    // A cabeça acompanha o pescoço e compensa parte da inclinação.
    at({ x: m, y: 183 - breath + bob }, tilt, () => {
      poly([-34, -40, 28, -41, 29, 9, 2, 23, -32, 10], dir >= 3 ? '#a46953' : '#dc8c61');
      g.drawImage(img, m - 96, 12, 192, 162, -96, -171, 192, 162);
    });
  });
}
const toes = [
  [60, 738, 80, 113, 49],
  [533, 737, 119, 105, 38],
  [807, 741, 130, 111, 39],
  [1221, 737, 118, 114, 36],
  [1481, 740, 76, 111, 43],
];
function boot(p, dir, angle, s) {
  const [x, y, w, h, ax] = toes[dir];
  at(p, angle, () => {
    if (dir === 0 || dir === 4) g.scale(-s, 1);
    g.drawImage(img, x, y, w, h, -ax, 55 - h, w, h);
  });
}
// Um plano de flexão por perna. A posição do joelho é a interseção de
// dois círculos no plano do passo, antes da projeção nas oito direções.
function leg(l, dir, project, drop) {
  const { s, far, f, z, lift, ankleAngle } = l;
  const root = project(43 * s, 0, 0);
  let u, v, ankle;
  if (drop) {
    u = 180 * sin(l.thigh);
    v = 180 * cos(l.thigh);
    ankle = project(55 * s, u + 181 * sin(l.calf), v + 181 * cos(l.calf));
  } else {
    const d = hypot(f, z),
      offset = sqrt(max(0, (lift > 50 ? 176.5 : 184) ** 2 - (d * 0.5) ** 2)) / d;
    u = f * 0.5 + z * offset;
    v = z * 0.5 - f * offset;
    ankle = project(s * lift, f, z);
  }
  const knee = project(51 * s, u, v);
  limb(root, knee, ankle, [42, 33, 26], true, far);
  at(knee, -atan2(ankle.x - knee.x, ankle.y - knee.y), () => {
    if (dir <= 2 && s === 1) {
      poly([-31, 2, 24, -14, 15, 11, -8, 13], '#c07e59', 6);
      poly([-16, 0, 17, -8, 7, 3], skin);
    } else poly([-31, -4, 31, -16, 22, -5, -24, 11], dark);
  });
  boot(ankle, dir, ankleAngle, s);
  // Punho da calça cobrindo a borda da bota.
  const cuff = { x: ankle.x + 0.26 * (knee.x - ankle.x), y: ankle.y + 0.26 * (knee.y - ankle.y) };
  at(cuff, -atan2(ankle.x - knee.x, ankle.y - knee.y), () => {
    poly([-32, -15, -35, 4, -25, 14, 24, 13, 33, 6, 30, -20, 12, -12], far ? dark : '#302b42', 5);
    poly([-29, -13, -8, -5, 20, -11, -12, 2, -24, 0], far ? pants : '#51485a');
  });
}
function arm(l, project, root, relaxed) {
  const { s, upper, lower, far } = l;
  const joint = (height, x, y) => {
    const off = project(height * s, x, y);
    return { x: root.x + off.x - project(0, 0, 0).x, y: root.y + off.y - project(0, 0, 0).y };
  };
  const elbow = joint(15, 110 * sin(upper), 110 * cos(upper));
  const wrist = joint(16, 110 * sin(upper) + 106 * sin(lower), 110 * cos(upper) + 106 * cos(lower));
  limb(root, elbow, wrist, [30, 23, 17], false, far);
  at(wrist, -atan2(wrist.x - elbow.x, wrist.y - elbow.y), () => {
    g.scale(-s, 1);
    const len = relaxed ? 63 : 44;
    poly(
      [-16, -6, -23, 17, -19, len - 9, -4, len + 4, 14, len - 2, 21, 14, 16, -7],
      far ? '#c17e55' : skin,
      6,
    );
    poly([-14, -8, -16, 30, -9, len - 11, -3, len - 7, 2, -8], far ? '#de9168' : '#ffbf88');
    poly([5, 3, 21, 9, 21, 30, 12, 30, 6, 21], far ? '#aa674c' : '#e99a6e', 4);
  });
  at(root, -atan2(elbow.x - root.x, elbow.y - root.y), () => {
    g.scale(-s, 1);
    poly(
      [
        -32, -14, -13, -31, 16, -33, 37, -15, 42, 51, 39, 84, 20, 66, 12, 81, 1, 63, -13, 77, -18, 60,
        -40, 76, -35, 42,
      ],
      far ? '#b29681' : fabric,
      6,
    );
    poly([-32, 22, -22, 57, -3, 29, -10, 65, -17, 53, -33, 62], far ? '#876453' : '#b89781');
    poly([33, -10, 22, 54, 39, 79, 36, 28], far ? '#76584c' : '#98746a');
    poly([-27, 7, -15, -10, 8, -7, 2, 9, -17, 18], far ? '#ad6945' : skin, 4);
    poly([-25, 28, 22, 8, 18, 19, -20, 35], far ? '#d3b595' : '#fff1c9');
  });
}
function pose(d, t, action, drop = null) {
  const dir = min(d, 8 - d),
    v = (dir * PI) / 4,
    side = sin(v),
    depth = cos(v);
  const idle = action === 0,
    running = action === 2;
  const cycle = running ? run : walk,
    a = t * PI * 2,
    beat = cos(2 * a);
  const lean = drop
    ? (drop[0] * PI) / 180
    : side * (idle ? 0 : running ? 0.207 + 0.026 * beat : 0.053 + 0.01 * beat);
  const breath = idle ? 5 * cos(a) : 1.5 * beat;
  const hip = {
    x: drop || idle ? 0 : depth * 9 * sin(a),
    y: drop ? 0 : idle ? -408 : -curve(cycle[3], 2 * t),
  };
  const project = (u, f, h) => ({
    x: hip.x + u * depth + f * side,
    y: hip.y + h + (f * depth - u * side) * (drop ? 0 : 0.216),
  });
  const limbs = [1, -1].map((s, i) => {
    const p = t + i * 0.5;
    // O braço avança quando a perna do mesmo lado recua.
    const swing = -cos(2 * PI * (p + 0.04)),
      back = running ? 0.96 : 0.51;
    const armAngle = idle ? -0.035 + 0.025 * sin(a) : back * swing - (running ? 0.24 : 0.08);
    const delta = drop ? drop.slice(i ? 5 : 1, i ? 9 : 5).map((n) => (n * PI) / 180) : [];
    return {
      s,
      far: i === 0 && dir !== 0 && dir !== 4,
      f: idle ? 0 : curve(cycle[0], p),
      z: idle ? 353 : -hip.y - curve(cycle[1], p),
      lift: idle ? 60 : 48,
      ankleAngle: drop ? PI / 2 - delta[1] - 0.94 : idle ? 0 : (side * curve(cycle[2], p) * PI) / 180,
      upper: drop ? delta[2] : armAngle,
      lower: drop
        ? delta[3]
        : armAngle + (idle ? 0.1 : running ? 1.47 + 0.08 * swing : 0.32 + 0.13 * swing),
      thigh: delta[0],
      calf: delta[1],
    };
  });
  const paintArm = (l) => {
    // O ombro é transformado junto com o tronco, inclusive na queda.
    const dx = l.s * 96 * depth,
      dy = -201 - breath - l.s * side * 13;
    const root = {
      x: hip.x + dx * cos(lean) - dy * sin(lean),
      y: hip.y + dx * sin(lean) + dy * cos(lean),
    };
    arm(l, project, root, idle);
  };
  const paintBody = () =>
    body(dir, hip, lean, breath, drop ? (drop[9] * PI) / 180 : -lean * 0.57, idle ? 0 : beat * 2);
  if (dir === 0 || dir === 4) limbs.sort((a, b) => (a.f - b.f) * depth);
  leg(limbs[0], dir, project, drop);
  leg(limbs[1], dir, project, drop);
  if (dir === 4) {
    limbs.forEach(paintArm);
    paintBody();
  } else if (dir === 0) {
    paintBody();
    limbs.forEach(paintArm);
  } else {
    paintArm(limbs[0]);
    paintBody();
    paintArm(limbs[1]);
  }
}
// Inclinação, coxa, canela, braço e antebraço de cada lado, nuca.
// A mão tenta alcançar a borda, depois protege o rosto na descida.
const keys = [
  [0, 4, 25, 16, -32, -3, -19, -34, 21, 42, -2],
  [5, 9, 45, 36, -72, -25, -18, -42, 47, 82, 4],
  [10, -16, 56, 43, -101, -75, 16, -3, 104, 137, 13],
  [15, -42, 75, 56, -89, -116, 66, 40, 126, 147, 21],
  [18, -52, 79, 60, -30, -62, 93, 41, 79, 142, 32],
  [22, -25, 92, 53, -27, -55, 112, 29, 47, 115, 25],
  [27, -37, 87, 55, -45, -32, 101, 32, 59, 133, 32],
  [31, -21, 85, 51, -13, -65, 118, 31, 57, 128, 21],
  [35, -35, 92, 52, -38, -18, 105, 37, 63, 139, 30],
  [39, -48, 98, 65, -43, -8, 113, 56, 73, 145, 26],
  [43, -66, 111, 78, -33, -70, 127, 65, 80, 136, 34],
  [47, -88, 104, 76, -59, -98, 117, 62, 86, 115, 6],
  [52, -74, 111, 83, -70, -101, 102, 79, 78, 120, 14],
  [57, -87, 96, 86, -87, -91, 113, 66, 79, 90, -3],
  [63, -88, 91, 89, -87, -91, 106, 73, 80, 91, -2],
];
function fall(index) {
  const k = keys.findIndex((row) => row[0] >= index),
    b = keys[k],
    a = keys[max(0, k - 1)];
  const t = (index - a[0]) / max(1, b[0] - a[0]);
  return a.slice(1).map((n, i) => n + (b[i + 1] - n) * t);
}
async function render(action, name) {
  const falling = action === 3,
    cols = falling ? 8 : frames;
  const w = falling ? 240 : width,
    h = falling ? 224 : height;
  const sheet = createCanvas(w * cols, h * 8),
    c = sheet.getContext('2d');
  const factor = 4,
    scale = falling ? 0.179 : unit;
  canvas.width = w * factor;
  canvas.height = h * factor;
  for (let row = 0; row < 8; row++)
    for (let i = 0; i < cols; i++) {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, canvas.width, canvas.height);
      g.lineJoin = 'round';
      g.lineCap = 'round';
      g.translate(canvas.width / 2, falling ? canvas.height / 2 : 160 * factor);
      g.scale((!falling && row > 4 ? -1 : 1) * factor * scale, factor * scale);
      pose(falling ? 2 : row, i / cols, action, falling ? fall(row * cols + i) : null);
      c.imageSmoothingQuality = 'high';
      c.drawImage(canvas, i * w, row * h, w, h);
    }
  await sharp(sheet.toBuffer('image/png'))
    .png({ palette: true, colours: 224, dither: 0, effort: 7 })
    .toFile('../assets/' + name + '.png');
}
// Perfil do exilado. O apoio dos pés fica fixo enquanto os joelhos dobram.
// A primeira sequência leva a água ao rosto. A segunda esfrega e torce o pano.
function rinse(i, washing) {
  const ease = (t) => 0.5 - 0.5 * cos(PI * min(1, max(0, t)));
  const reach = ease(i / 9) * ease((47 - i) / 9);
  const phase = (i - 9) / 29;
  const lift = washing ? 0.5 - 0.5 * cos(phase * 6 * PI) : ease((i - 11) / 8) * ease((37 - i) / 8);
  const liftHand = reach * lift;
  const lean = reach * (washing ? 0.93 - 0.23 * lift : 1.03 - 0.69 * lift);
  const hip = { x: -78 * reach, y: -408 + reach * (washing ? 189 : 240) };
  const project = (u, f, h) => ({ x: hip.x + f, y: hip.y + h - u * 0.21 });
  const arms = [1, -1].map((s, j) => {
    const far = !j;
    leg({ s, far, f: (far ? 91 : 22) * reach, z: -hip.y - 55, lift: 55, ankleAngle: 0 }, 2, project, false);
    const shoulder = 201 + s * 13;
    const root = { x: hip.x + shoulder * sin(lean), y: hip.y - shoulder * cos(lean) };
    const x = reach * (washing ? 135 - 81 * lift : 84 + 42 * lift);
    const y = 205 + reach * (washing ? -34 - 90 * lift : -92 - 182 * lift);
    const d = min(215, hypot(x, y));
    const upper = atan2(x, y) - Math.acos((d * d + 110 * 110 - 106 * 106) / (220 * d));
    const lower = atan2(x - 110 * sin(upper), y - 110 * cos(upper));
    const palm = {
      x: root.x + 110 * sin(upper) + 126 * sin(lower),
      y: root.y + 110 * cos(upper) + 126 * cos(lower),
    };
    return { palm, paint: () => arm({ s, upper, lower, far }, project, root, false) };
  });
  arms[0].paint();
  body(2, hip, lean, 2 * sin(i * 0.27), -0.5 * lean + liftHand * 0.2, 0);
  if (washing && reach > 0.15) {
    at(arms[1].palm, -0.25 + 0.38 * lift, () => {
      poly(
        [-54, 9, -19, -26, 39, -31, 80, -6, 66, 42, 41, 31, 24, 95, -22, 79, -59, 90, -41, 36],
        '#d7c298',
        6,
      );
      poly([-54, 9, 11, 24, 15, 76, -11, 61, -35, 73, -20, 39], '#998069');
      poly([19, 22, 63, -6, 41, 18, 16, 73], '#fff2ce');
      poly([-44, 65, -16, 54, 30, 76, 28, 84, -16, 62, -49, 74], '#625646');
    });
  }
  arms[1].paint();
}
async function renderBath() {
  const sheet = createCanvas(width * 24, height * 4);
  const out = sheet.getContext('2d');
  canvas.width = width * 4;
  canvas.height = height * 4;
  for (let k = 0; k < 96; k++) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, canvas.width, canvas.height);
    g.lineJoin = g.lineCap = 'round';
    g.translate(width * 2, 160 * 4);
    g.scale(4 * unit, 4 * unit);
    rinse(k % 48, k >= 48);
    out.imageSmoothingQuality = 'high';
    out.drawImage(canvas, (k % 24) * width, Math.floor(k / 24) * height, width, height);
  }
  await sharp(sheet.toBuffer('image/png'))
    .webp({ lossless: true, effort: 6 })
    .toFile('../assets/refugio/gestos.webp');
}

(async () => {
  img = await loadImage('modelo.png');
  if (process.argv.includes('--banho')) return renderBath();
  for (const [i, name] of ['repouso', 'caminhada', 'corrida', 'queda'].entries()) await render(i, name);
  await sharp('modelo.png')
    .extract({ left: 424, top: 11, width: 225, height: 225 })
    .resize(192)
    .png({ palette: true, colours: 224, dither: 0 })
    .toFile('../assets/rosto.png');
})();
