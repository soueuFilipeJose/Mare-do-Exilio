// Recorte lateral para a galeria. As duas passadas têm 24 poses.
// Para reconstruir, execute node tools/galeria.cjs na raiz do jogo.
const { createCanvas, loadImage, Path2D } = require('@napi-rs/canvas');
const sharp = require('sharp');
process.chdir(__dirname);
const { sin, cos, PI, hypot, atan2, sqrt } = Math;
const stage = createCanvas(768, 1024),
  g = stage.getContext('2d');
const sheet = createCanvas(192 * 24, 256 * 2),
  out = sheet.getContext('2d');
const ink = '#251920',
  cream = '#f8dfb5',
  linen = '#d4ad84',
  jade = '#19524c',
  gold = '#d5aa57';
let head;
function path(d, fill, border = 0) {
  const p = new Path2D(d);
  if (border) {
    g.strokeStyle = ink;
    g.lineWidth = border;
    g.stroke(p);
  }
  g.fillStyle = fill;
  g.fill(p);
}
function joint(a, r, f) {
  g.save();
  g.translate(...a);
  g.rotate(r);
  f();
  g.restore();
}
function bone(a, b, w, h, color, shade) {
  joint(a, -atan2(b[0] - a[0], b[1] - a[1]), () => {
    const l = hypot(b[0] - a[0], b[1] - a[1]);
    path(`M${-w} 0 Q0 ${-1.8 * w} ${w} 0 L${h} ${l} Q0 ${l + 1.9 * h} ${-h} ${l}Z`, color, 11);
    path(`M${-w} 0 L${-0.18 * w} 3 L${-0.66 * h} ${l} L${-h} ${l}Z`, shade);
  });
}
function walk(elf, a) {
  const skin = elf ? '#d19363' : '#edab7d',
    shadow = elf ? '#99553f' : '#bb684b';
  const bob = 9 * cos(a * 2 - 0.24);
  const leg = (far) => {
    const p = (a / (PI * 2) + (far ? 0.5 : 0)) % 1;
    const swing = p >= 0.57 ? (p - 0.57) / 0.43 : 0;
    const x = swing ? -144 * cos(PI * swing) : 144 - (288 * p) / 0.57;
    const y = 354 - bob - 53 * sin(PI * swing) ** 1.47 * (1 + 0.42 * cos(PI * swing));
    const ratio = sqrt(Math.max(0, (191 * 191) / (x * x + y * y) - 0.25));
    const knee = [x * 0.5 + y * ratio, y * 0.5 - x * ratio];
    const ankle = [x, y];
    const col = elf ? (far ? shadow : skin) : far ? '#513636' : '#765042',
      s = elf ? '#7c4535' : '#462d2a';
    bone([0, 0], knee, elf ? 45 : 54, elf ? 32 : 40, col, s);
    joint(ankle, 0.39 * sin(PI * swing * 1.22), () => {
      path('M-28 -36L27 -36L32 5Q44 28 73 34L82 48L74 55H-32Z', elf ? col : '#57362a', 11);
      path('M-32 45L20 41L82 44L81 56L-34 56Z', '#342326', 5);
      path('M-25 28L29 6L41 16L-23 38Z', elf ? '#975331' : '#ae7650', 4);
    });
    bone(knee, ankle, elf ? 31 : 38, elf ? 19 : 26, col, s);
    joint(knee, -atan2(x - knee[0], y - knee[1]), () => {
      path(
        elf ? 'M-19 114L22 104L23 120L-20 129Z' : 'M-32 80L36 69L31 104L-32 108Z',
        elf ? gold : '#956749',
        5,
      );
    });
  };
  function arm(far) {
    const s = (far ? -1 : 1) * cos(a + 0.12),
      b = -0.46 * s - 0.1;
    const top = [-10, -209],
      elbow = [top[0] + sin(b) * 117, top[1] + cos(b) * 117];
    const wrist = [elbow[0] + sin(b + 0.33) * 112, elbow[1] + cos(b + 0.33) * 112];
    bone(top, elbow, elf ? 26 : 32, elf ? 19 : 24, far ? shadow : skin, shadow);
    bone(elbow, wrist, elf ? 22 : 25, 16, far ? shadow : skin, shadow);
    joint(top, -b, () => {
      if (!elf) {
        path('M-37 5Q-13 -50 28 -15L42 85H-44Z', far ? '#b6906d' : cream, 11);
        path('M-41 73H39V87H-43Z', jade);
        path('M-34 9L-22 -7L-11 41L20 22L-18 72L-38 71Z', linen);
      } else path('M-27 48L24 37V54L-25 66Z', gold, 6);
    });
    joint(wrist, -b - 0.33, () => {
      path('M-17 -1L18 -4L24 23L14 52L-7 54L-21 29Z', far ? shadow : skin, 10);
      path('M10 7L22 12L15 34L9 35Z', shadow);
      if (elf) {
        for (let i = 0; i < 3; i++)
          joint([0, -6 - i * 11], 0.14 - i * 0.13, () =>
            path('M-22 -8H22V3H-22Z', i === 1 ? gold : cream, 5),
          );
      } else if (!far) {
        path('M-21 -82L23 -86L18 -11L-19 -9Z', cream, 6);
        for (let i = 0; i < 4; i++)
          joint([0, -78 + 17 * i], i % 2 ? 0.16 : -0.17, () => path('M-19 0H21V6H-19Z', linen));
      }
    });
  }
  g.save();
  g.translate(374, 554 + bob);
  leg(true);
  leg(false);
  arm(true);
  g.rotate(0.038 + 0.007 * cos(2 * a));
  if (elf) {
    path('M-48 -241L17 -275L73 -210Q106 -179 56 -136L43 -64L67 -38L66 32L-72 36L-55 -95Z', skin, 11);
    path('M-50 -239L11 -263L71 -213Q122 -161 58 -133L-54 -134Z', jade, 11);
    path('M-39 -231L-14 -256L63 -205L77 -174L67 -177Z', cream);
    path(`M-72 -47Q-94 23 ${-128 + 13 * sin(a)} 168L-42 186L53 93L72 7L59 -57Z`, jade, 11);
    path('M-69 -12L55 -40L-34 60L-73 94L-25 82L-87 141Z', '#103938');
    path('M60 -15Q41 69 -81 163L-62 171Q60 80 66 16Z', cream);
  } else {
    path('M-63 -242L-10 -275L43 -259L71 -205L64 -75L88 62Q18 82 -91 65L-68 -88Z', cream, 12);
    path('M-65 -210L-28 -82L50 -133L-18 -48L-28 2L-46 66L-85 63L-62 -74Z', linen);
    path('M-44 -251Q23 -210 49 -237L67 -209L59 -251L1 -271Z', jade, 6);
    path('M-84 49L78 48L82 63L-87 65Z', jade);
  }
  path('M-75 -48Q0 -36 66 -54L71 -29Q12 -11 -77 -24Z', gold, 8);
  path('M-69 -43L60 -43L5 -32L-62 -34Z', cream);
  path('M-35 -301L20 -298L25 -239L-26 -250Z', shadow, 6);
  joint([2, -262], -0.02 + 0.014 * sin(a * 2), () => {
    if (!elf) {
      g.drawImage(head, 781, 12, 192, 161, -96, -168, 192, 161);
      path('M17 -82L42 -91L44 -80L19 -70Z', cream, 3);
    } else {
      path('M-46 -117Q40 -161 55 -93L59 -68L72 -49L60 -46Q53 -9 41 -9L-34 -34Z', skin, 10);
      path(
        'M-14 -78Q-68 -39 -28 3Q-129 -24 -91 -112Q-57 -182 18 -148Q71 -130 62 -72Q21 -123 9 -119Q27 -85 4 -63L-6 -19Z',
        '#42292a',
        11,
      );
      path('M-60 -132Q-143 -95 -132 -162Q-126 -217 -57 -194Q-4 -165 -60 -132Z', '#39262a', 10);
      path('M-128 -154Q-107 -203 -69 -179Q-104 -174 -112 -149Z', '#845440');
      path('M-135 -114L-28 -172L-20 -165L-131 -106Z', gold, 3);
      path('M-76 -100Q-37 -158 21 -134Q-25 -130 -76 -100Z', '#81503b');
      path('M3 -60L-120 -97Q-29 -15 -5 -29Z', skin, 8);
      path('M-71 -76L-8 -58L-23 -46Z', shadow);
      path('M20 -73L51 -78L43 -59L33 -59Z', ink);
      path('M34 -69H42V-62H34Z', '#68baa2');
      path('M17 -90L49 -84L39 -90Z', ink, 4);
      path('M38 -34L57 -36L51 -31Z', '#692f23');
      joint([-13, -28], -0.1 + 0.17 * sin(a), () => path('M0 0Q-24 32 0 44Q21 30 0 0Z', cream, 6));
    }
  });
  arm(false);
  g.restore();
}
(async () => {
  head = await loadImage('modelo.png');
  for (let row = 0; row < 2; row++)
    for (let frame = 0; frame < 24; frame++) {
      g.clearRect(0, 0, 768, 1024);
      g.lineJoin = 'round';
      walk(row, (frame * PI) / 12);
      out.drawImage(stage, frame * 192, row * 256, 192, 256);
    }
  await sharp(sheet.toBuffer('image/png'))
    .png({ palette: true, colours: 240, dither: 0 })
    .toFile('../assets/palacio/passos.png');
})();
