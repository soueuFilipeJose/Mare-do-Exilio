// Interior da tenda central. A arte tem 1536 × 1024, o chão usa a escala do herói.
// Cada ponto tem um alvo de caminhada e uma área de toque sobre a ilustração.
const enfermaria = (() => {
  const width = 672,
    height = 448;
  const spawn = { x: 336, y: 314, d: 4 };
  const healer = {
    id: 'cura',
    name: 'Curandeira',
    x: 472,
    y: 237,
    radius: 96,
    lift: 106,
    half: 30,
    action: 'Falar com a curandeira',
    w: 44,
    h: 110,
    columns: 6,
    left: 450,
    top: 131,
    flip: true,
  };
  const places = [
    healer,
    {
      id: 'cama',
      x: 156,
      y: 249,
      radius: 94,
      lift: 142,
      box: [58, 72, 172, 278],
      action: 'Examinar a cama',
    },
    {
      id: 'copo',
      x: 207,
      y: 153,
      radius: 78,
      lift: 64,
      box: [173, 86, 238, 162],
      action: 'Examinar o copo',
    },
    {
      id: 'ervas',
      x: 537,
      y: 171,
      radius: 82,
      lift: 133,
      box: [415, 28, 602, 185],
      action: 'Examinar as ervas',
    },
    {
      id: 'voltar',
      x: 336,
      y: 396,
      radius: 83,
      lift: 33,
      box: [253, 350, 418, 447],
      action: 'Sair da tenda',
    },
  ];
  let scene;
  function prepare(images) {
    scene = images.interior;
  }
  function hit(o, x, y) {
    if (o.name) return vila.hit(o, x, y);
    const [left, top, right, bottom] = o.box;
    return x >= left && x <= right && y >= top && y <= bottom;
  }
  function walkable(x, y) {
    if (x < 64 || x > 600 || y < 134 || y > 408) return false;
    if (y > 337 && Math.abs(x - 336) > 44) return false;
    if (x < 182 && y < 287) return false;
    if (x < 247 && y < 170) return false;
    if (x > 406 && y < 192) return false;
    if (x > 548 && y < 208) return false;
    return ((x - healer.x) / 31) ** 2 + ((y - healer.y + 5) / 23) ** 2 >= 1;
  }
  const figures = [healer];
  function draw(g, cam) {
    g.fillStyle = '#020204';
    g.fillRect(cam.x - 2, cam.y - 2, cam.w + 4, cam.h + 4);
    g.drawImage(scene, 0, 0, width, height);
    g.fillStyle = '#35200b60';
    g.beginPath();
    g.ellipse(healer.x, healer.y - 1, 22, 5, 0, 0, Math.PI * 2);
    g.fill();
    return figures;
  }
  // Pólen na fresta da lona e luz oscilante da lamparina.
  const motes = Array.from({ length: 26 }, (_, i) => ({
    x: 160 + ((i * 53) % 100),
    y: (i * 113) % 177,
    speed: 3 + (i % 6),
  }));
  function weather(g, cam, time) {
    const { sin, cos } = Math;
    g.save();
    g.globalCompositeOperation = 'lighter';
    const flame = 0.78 + 0.14 * sin(time * 8.4) + 0.08 * cos(time * 13);
    const x = 579 + sin(time * 8) * 0.65,
      y = 93 - 2.8 * flame;
    const light = g.createRadialGradient(x, y, 1, x, y, 51 * flame);
    light.addColorStop(0, '#ff9a3685');
    light.addColorStop(0.36, '#ff802415');
    light.addColorStop(1, '#e5680800');
    g.fillStyle = light;
    g.fillRect(x - 54, y - 54, 108, 108);
    g.fillStyle = '#ffbf4860';
    g.beginPath();
    g.ellipse(x, y, 1.75, 8 * flame, sin(time * 9) * 0.16, 0, 2 * Math.PI);
    g.fill();
    g.fillStyle = '#ffde8d';
    for (const m of motes) {
      const y = (m.y + time * m.speed) % 177;
      g.globalAlpha = 0.6 * sin((y * Math.PI) / 177) ** 2 * (0.67 + 0.33 * cos(m.x + time * 1.9));
      g.fillRect(Math.round(m.x + y * 0.17 + 5 * sin(m.y + time * 0.58)), Math.round(56 + y), 1.15, 1.15);
    }
    g.restore();
  }
  return { width, height, spawn, places, prepare, walkable, hit, draw, weather };
})();
