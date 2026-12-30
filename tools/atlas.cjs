// node tools/atlas.cjs — dependências de desenvolvimento: @napi-rs/canvas e sharp.
// Modelo em coordenadas da prancha original. Eixos do esqueleto: lateral, frente, altura.
const { createCanvas, loadImage } = require('@napi-rs/canvas'),
  sharp = require('sharp');
process.chdir(__dirname);
async function recortar(file) {
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4) {
    let r = data[i],
      g = data[i + 1],
      b = data[i + 2];
    if (r > 100 && b > 105 && g < 75 && Math.min(r, b) - g > 92) data[i + 3] = 0;
    else if (b > 80 && r > 80 && g < 50 && b - g > 45 && r - g > 45) {
      data[i] = Math.min(r, 48);
      data[i + 2] = Math.min(b, 52);
    }
  }
  return sharp(data, { raw: info });
}
async function compor(src) {
  let img = await loadImage(src);
  const W = 144,
    H = 176,
    N = 24;
  const canvas = createCanvas;
  const atlas = canvas(W * N, H * 8),
    sheet = atlas.getContext('2d');
  const cell = canvas(W * 7, H * 7),
    c = cell.getContext('2d');
  const PI = Math.PI,
    rad = PI / 180,
    { sin, cos } = Math;
  const models = [180, 537, 882, 1236, 1598];
  // Máscaras do tronco, sem braços. O perfil fica sob a manga mais próxima.
  const masks = [
    [
      [79, 164],
      [280, 164],
      [245, 244],
      [241, 305],
      [248, 350],
      [242, 359],
      [249, 397],
      [110, 397],
      [117, 347],
      [120, 295],
      [114, 248],
    ],
    [
      [462, 164],
      [601, 163],
      [598, 287],
      [600, 349],
      [605, 393],
      [482, 393],
      [490, 355],
      [486, 304],
      [494, 255],
    ],
    [
      [842, 151],
      [939, 155],
      [943, 353],
      [929, 389],
      [841, 389],
    ],
    [
      [1161, 162],
      [1308, 162],
      [1263, 235],
      [1256, 297],
      [1269, 347],
      [1282, 398],
      [1191, 398],
      [1197, 337],
      [1186, 278],
    ],
    [
      [1490, 161],
      [1700, 161],
      [1657, 235],
      [1652, 312],
      [1653, 350],
      [1660, 394],
      [1538, 394],
      [1540, 343],
      [1541, 244],
    ],
  ];
  function poly(p) {
    c.beginPath();
    p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.closePath();
  }
  function copy(x, y, w, h, tx = x, ty = y, tw = w, th = h) {
    c.drawImage(img, x, y, w, h, tx, ty, tw, th);
  }
  function clip(p, fn) {
    c.save();
    poly(p);
    c.clip();
    fn();
    c.restore();
  }
  function at(x, y, angle, fn) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    fn();
    c.restore();
  }
  function bone(a, b, orig, mir, fn) {
    const x = b.x - a.x,
      y = b.y - a.y;
    at(a.x, a.y, -Math.atan2(x, y), () => {
      c.scale(mir, Math.hypot(x, y) / orig);
      fn();
    });
  }
  function circle(x, y, r, col) {
    c.fillStyle = col;
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.fill();
  }
  function curve(a, t) {
    let u = (t % 1) * a.length,
      i = Math.floor(u),
      f = u - i;
    const get = (k) => a[(i + k + a.length) % a.length],
      p = get(-1),
      q = get(0),
      r = get(1),
      s = get(2);
    return q + 0.5 * f * (r - p + f * (2 * p - 5 * q + 4 * r - s + f * (3 * (q - r) + s - p)));
  }
  const walk = [
    [29, 23, 6, -9, -18, 2, 26, 34],
    [18, -7, -9, -15, -41, -63, -45, 0],
    [-24, -18, -4, 10, 20, 17, 2, -14],
    [-14, -9, 10, 24, 38, 31, 18, -3],
  ];
  const run = [
    [42, 28, 4, -17, -26, 6, 44, 59],
    [18, -19, -29, -41, -79, -111, -86, -29],
    [-52, -31, -6, 15, 32, 21, -4, -39],
    [12, 30, 61, 87, 112, 97, 69, 31],
  ];
  function frame(d, t, action) {
    const dir = Math.min(d, 8 - d),
      m = models[dir],
      v = (dir * PI) / 4,
      side = sin(v),
      depth = cos(v);
    const runNow = action === 2,
      idle = action === 0,
      cycle = runNow ? run : walk;
    const breath = cos(2 * PI * t),
      sway = sin(2 * PI * t),
      lean = runNow ? 0.195 : 0.047;
    const limbs = [-1, 1].map((sign) => {
      const phase = t + (sign > 0 ? 0.5 : 0);
      const [thigh, calf, upper, lower] = cycle.map((row) => rad * curve(row, phase));
      const k = 208 * sin(thigh),
        z = 208 * cos(thigh),
        f = k + 191 * sin(calf),
        h = z + 191 * cos(calf);
      return { sign, phase, thigh, calf, upper, lower, k, z, f, h };
    });
    // Leve elevação do quadril na passagem. O apoio do pé determina o chão.
    const floor = Math.max(...limbs.map((l) => l.h));
    const hip = runNow ? curve([444, 420, 392, 390, 444, 420, 392, 390], t) : 792 - floor;
    const strafe = depth * (runNow ? 8 : 13) * sway;
    const point = (lat, fwd, height) => ({
      x: strafe + lat * depth + fwd * side,
      y: hip + height + (fwd * depth - lat * side) * 0.31,
    });
    const torso = point(0, 0, 0);
    function leg(l) {
      const { sign: s, k, z, f, h, calf, phase } = l;
      const hip1 = point(38 * s, 0, 0),
        knee = point(42 * s, k, z),
        ankle = point((runNow ? 42 : 48) * s, f, h);
      c.save();
      if (s === 1 && dir !== 4 && dir !== 0) c.filter = 'brightness(78%)';
      circle(hip1.x, hip1.y, 40, '#242133');
      bone(hip1, knee, 197, -s, () => {
        c.save();
        c.translate(-138, -392);
        clip(
          [
            [106, 364],
            [173, 368],
            [175, 437],
            [161, 526],
            [153, 609],
            [91, 609],
            [86, 550],
          ],
          () => copy(85, 363, 94, 248),
        );
        c.restore();
        // Complete the inner trouser seam where the source legs meet.
        c.fillStyle = '#201b2b';
        poly([
          [31, -15],
          [40, -12],
          [40, 43],
          [29, 107],
          [25, 102],
          [33, 37],
        ]);
        c.fill();
      });
      circle(knee.x, knee.y, 26, '#323044');
      bone(knee, ankle, 202, -s, () => {
        c.save();
        c.translate(-114, -592);
        clip(
          [
            [90, 568],
            [153, 568],
            [146, 724],
            [145, 801],
            [83, 801],
            [76, 659],
          ],
          () => copy(74, 568, 82, 236),
        );
        c.restore();
      });
      let tilt =
        curve(runNow ? [-13, 0, 5, 26, 58, 78, 60, 21] : [-12, 0, 0, 5, 25, 49, 36, 4], phase) *
        rad *
        side;
      at(ankle.x, ankle.y, tilt, () => {
        if (dir === 2) copy(810, 780, 130, 86, -39, -12);
        else if (dir === 1) copy(532, 779, 114, 86, -33, -12);
        else if (dir === 3) copy(1228, 779, 111, 86, -33, -12);
        else {
          c.scale(-s, 1);
          if (dir === 0) copy(62, 778, 77, 87, -52, -12);
          else copy(1490, 777, 73, 87, -46, -12);
        }
      });
      c.restore();
    }
    function arm(l) {
      let { sign: s, upper, lower } = l;
      const root = point(s * 83 + side * s * 6, lean * 194, -191);
      const elbow = point(s * 106, lean * 194 + 123 * sin(upper), -191 + 123 * cos(upper));
      const hand = point(
        s * 99,
        lean * 194 + 123 * sin(upper) + 113 * sin(lower),
        -191 + 123 * cos(upper) + 113 * cos(lower),
      );
      const far = s === 1 && side > 0.1;
      c.save();
      if (far) c.filter = 'brightness(85%)';
      // Antebraço e mão em continuidade com o cotovelo
      bone(elbow, hand, 100, -s, () => {
        copy(48, 315, 61, 93, -29, -9, 61, 98);
        if (!runNow) copy(48, 396, 51, 99, -25, 79);
        else {
          copy(48, 395, 51, 53, -25, 79);
          circle(-1, 127, 22, '#2d1c2c');
          circle(-2, 124, 18, '#e5a272');
          circle(-7, 119, 12, '#ffcf95');
        }
      });
      bone(root, elbow, 118, -s, () => {
        c.save();
        c.translate(-88, -204);
        circle(91, 215, 34, '#321d2c');
        circle(91, 215, 29, '#f8dfb1');
        clip(
          [
            [36, 180],
            [94, 181],
            [115, 194],
            [120, 257],
            [118, 301],
            [110, 335],
            [39, 335],
          ],
          () => copy(38, 175, 85, 166),
        );
        c.restore();
      });
      c.restore();
    }
    function body() {
      at(torso.x, torso.y, side * lean, () => {
        c.translate(-m, -393);
        c.fillStyle = '#292538';
        c.fillRect(m - 51, 327, 105, 87);
        c.fillStyle = '#353247';
        c.fillRect(m - 43, 363, 88, 45);
        if (dir === 2 || dir === 3) {
          c.fillStyle = '#302033';
          c.fillRect(m - 53, 209, 79, 150);
          c.fillStyle = '#dcc19f';
          c.fillRect(m - 46, 198, 66, 145);
        }
        clip(masks[dir], () => copy(m - 130, 150, 260, 253));
        if (dir === 2) {
          c.fillStyle = '#ead1af';
          c.fillRect(839, 187, 43, 151);
          c.fillStyle = '#c09a80';
          poly([
            [835, 330],
            [882, 259],
            [868, 331],
          ]);
          c.fill();
          copy(493, 343, 53, 19, 834, 343, 53, 19);
        }
        if (dir === 0) copy(205, 360, 52, 57);
        if (dir === 2) copy(885, 359, 53, 59);
        if (dir === 4) copy(1513, 360, 55, 60);
        // Cabeça estabilizada independentemente do balanço dos ombros.
        at(m, 160, -side * lean * 0.53, () => {
          let dx = runNow ? 9 * side : 0;
          c.translate(-m + dx, -160 + 4 * sin(t * 4 * PI));
          copy(m - 86, 10, 172, 154);
        });
      });
    }
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, cell.width, cell.height);
    c.translate(cell.width / 2, 160 * 7);
    c.scale(d > 4 ? -1.13 : 1.13, 1.13);
    c.translate(0, -861);
    if (idle) {
      const shift = 6 * breath;
      copy(m - 154, 490, 308, 382, -154, 490);
      copy(m - 154, 160, 308, 330, -154, 160 + shift, 308, 330 - shift);
      copy(m - 154, 10, 308, 150, -154, 10 + shift);
      if (t === 0.75 && dir <= 1) {
        c.fillStyle = '#533128';
        for (const x of dir === 0 ? [-16, 17] : [18, 42]) c.fillRect(x - 6, 97 + shift, 11, 5);
      }
    } else {
      leg(limbs[1]);
      leg(limbs[0]);
      if (side > 0.1) {
        arm(limbs[1]);
        body();
        arm(limbs[0]);
      } else if (dir === 0) {
        body();
        arm(limbs[0]);
        arm(limbs[1]);
      } else {
        arm(limbs[0]);
        arm(limbs[1]);
        body();
      }
    }
    sheet.imageSmoothingQuality = 'high';
    sheet.drawImage(cell, Math.round(t * N) * W, d * H, W, H);
  }
  let sheets = [];
  for (let a = 0; a < 3; a++) {
    sheet.clearRect(0, 0, W * N, H * 8);
    for (let d = 0; d < 8; d++) for (let i = 0; i < N; i++) frame(d, i / N, a);
    sheets.push(atlas.toDataURL().split(',')[1]);
  }
  return sheets;
}
(async () => {
  const src =
    'data:image/png;base64,' +
    (await (await recortar('modelo.png')).png().toBuffer()).toString('base64');

  {
    const images = await compor(src);
    for (const [n, base64] of images.entries()) {
      const name = ['repouso', 'caminhada', 'corrida'][n];
      await sharp(Buffer.from(base64, 'base64'))
        .png({ palette: true, colours: 240, dither: 0 })
        .toFile('../assets/' + name + '.png');
    }
    await sharp(Buffer.from(src.split(',')[1], 'base64'))
      .extract({ left: 421, top: 0, width: 224, height: 226 })
      .resize(192, 192)
      .png()
      .toFile('../assets/rosto.png');
  }
})();
