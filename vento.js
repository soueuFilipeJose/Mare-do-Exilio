// Vento da Praia do Sul. As coordenadas das folhas são locais ao PNG original.
// Cada folha possui articulação, flexibilidade e atraso próprios. Os cocos e o
// tronco permanecem no fundo, presos às raízes, mesmo quando a câmera se move.
const vento = (() => {
  const { sin, min, max } = Math;
  const palmas = {
    // [eixo x, eixo y, resposta, contorno de uma folha ou leque]
    coqueiro: [
      [199, 108, 0.76, 'M185 92 Q170 48 75 36 L75 -2 L225 -2 L210 64 L201 107Z'],
      [207, 102, 0.94, 'M202 106 L211 60 L243 22 L297 38 L306 88 L258 91 L218 97Z'],
      [184, 106, 0.95, 'M182 106 L124 101 L89 101 L-3 152 L-3 35 L98 44 Q176 54 189 100Z'],
      [
        176,
        109,
        1.14,
        'M187 120 L154 137 Q92 170 67 215 L46 254 L1 257 L0 146 L91 103 L148 97 L184 107Z',
      ],
      [161, 139, 1.28, 'M165 126 L180 185 L160 258 L153 319 L67 317 L69 224 L111 167Z'],
      [216, 112, 1.14, 'M213 101 L264 86 L324 88 L337 188 L280 163 L227 126 L215 124Z'],
      [234, 133, 0.99, 'M230 125 L281 154 L308 214 L270 224 L230 154Z'],
    ],
    palmeira: [
      [202, 118, 0.77, 'M195 113 L140 77 L52 35 L53 -3 L224 -3 L220 79 L210 121Z'],
      [225, 118, 0.86, 'M215 120 L225 -3 L380 -3 L358 32 L272 66 L234 122Z'],
      [236, 115, 1.02, 'M225 125 L267 53 L334 37 L400 50 L414 98 L329 110 L266 124 L234 136Z'],
      [185, 123, 0.98, 'M195 132 L119 112 L-1 118 L-1 53 L100 46 L178 90Z'],
      [197, 145, 1.11, 'M198 146 Q120 155 60 206 L-2 222 L-2 119 L98 108 Q168 114 198 146Z'],
      [186, 165, 1.23, 'M191 147 L196 196 L158 312 L114 352 L37 328 L30 227 L107 174Z'],
      [258, 137, 1.17, 'M244 133 L307 104 L427 103 L427 224 L365 187 L302 148Z'],
      [258, 156, 1.29, 'M255 142 L311 150 L377 200 L401 294 L324 298 L268 211Z'],
      [250, 215, 0.84, 'M254 207 L288 217 L322 287 L312 330 L273 324 L247 235Z'],
    ],
    coqueiros: [
      [103, 144, 0.94, 'M95 154 L93 64 L139 -3 L301 -3 L289 51 L167 81 L109 148Z'],
      [94, 146, 0.89, 'M92 156 L39 136 L44 13 L136 13 L99 74Z'],
      [116, 141, 1.02, 'M107 151 L158 76 L268 51 L344 56 L345 136 L244 117 L164 127Z'],
      [114, 160, 1.12, 'M111 159 L162 122 L260 117 L346 136 L346 222 L280 204 L176 163Z'],
      [122, 172, 1.22, 'M113 157 L163 153 L269 197 L287 276 L198 261 L126 193Z'],
      [112, 207, 0.89, 'M107 205 L133 195 L187 248 L158 292 L116 251Z'],
      [125, 375, 1.69, 'M124 382 L56 378 L56 318 L119 287 L195 280 L235 349 L200 405 L142 393Z'],
    ],
  };
  // Período e flexibilidade variam entre plantas. As copas densas cedem menos.
  const profiles = {
    coqueiro: [1.85, 0.057],
    coqueiros: [2.04, 0.061],
    palmeira: [1.76, 0.056],
    bosque: [1.27, 0.013],
    figueira: [1.39, 0.014],
    gameleira: [1.18, 0.009],
    heliconia: [2.48, 0.051],
    uvaia: [1.64, 0.021],
    capim: [3.85, 0.177],
    palha: [4.1, 0.151],
    samambaia: [3.1, 0.094],
    arbusto: [2.6, 0.062],
    bananeira: [2.3, 0.058],
  };
  function layer(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c.getContext('2d');
  }
  // Sobreposição na junção com os frutos evita frestas no balanço das folhas.
  const troncos = {
    coqueiro:
      'M135 95 L202 69 L250 96 L268 159 L236 170 L385 349 L385 458 L266 458 L254 305 L181 166 L164 161 L168 131 L128 135Z',
    palmeira:
      'M148 120 L173 101 L214 70 L282 117 L296 157 L265 169 L272 228 L248 240 L216 391 L271 468 L114 468 L147 314 L220 241 L193 225 L182 162 L141 164Z',
    coqueiros:
      'M36 136 L96 116 L149 111 L184 161 L143 177 L137 218 L104 236 L82 275 L56 367 L88 412 L100 430 L0 430 L0 323 L81 219 L29 233Z M108 356 L141 359 L167 419 L110 428 L98 392Z',
  };
  function split(image, sprite) {
    const parts = palmas[sprite];
    const w = image.width,
      h = image.height,
      base = layer(w, h);
    base.clip(new Path2D(troncos[sprite]));
    base.drawImage(image, 0, 0);
    const leaves = parts.map(([x, y, flex, path], i) => {
      const shape = new Path2D(path);
      // A caixa inclui os pontos de controle das curvas de Bézier.
      const coords = path.match(/-?\d+/g).map(Number);
      let left = w,
        top = h,
        right = 0,
        bottom = 0;
      for (let j = 0; j < coords.length;) {
        const p = coords[j++],
          q = coords[j++];
        left = min(left, p);
        right = max(right, p);
        top = min(top, q);
        bottom = max(bottom, q);
      }
      const g = layer(right - left + 4, bottom - top + 4);
      g.translate(2 - left, 2 - top);
      g.clip(shape);
      g.drawImage(image, 0, 0);
      return { image: g.canvas, left: left - 2 - x, top: top - 2 - y, x, y, flex, delay: i * 1.79 };
    });
    return { base: base.canvas, leaves };
  }
  function prepare(props) {
    const atlas = new Map();
    for (const o of props) {
      const config = profiles[o.sprite];
      if (!config) continue;
      const [rate, flex] = config;
      const phase = (o.x * 0.067 + o.y * 0.104) % 6.283;
      o.wind = {
        delay: (o.x * 0.73 - o.y * 0.43) / 440,
        phase,
        rate: rate * (1 + 0.08 * sin(phase)),
        flex,
        angle: 0,
      };
      if (palmas[o.sprite]) {
        if (!atlas.has(o.sprite)) atlas.set(o.sprite, split(o.image, o.sprite));
        o.wind.palm = atlas.get(o.sprite);
      }
    }
  }
  // O vento chega do mar em rajadas diagonais. A resposta é contínua no tempo
  // e em coordenadas do mapa, inclusive quando uma árvore volta a ficar visível.
  function update(o, t) {
    const v = o.wind;
    const u = t - v.delay;
    const gust = 0.64 + 0.23 * sin(1.19 * u) + 0.13 * sin(0.54 * u + 1.35);
    const a = u * v.rate + v.phase * 0.43;
    const speed = 0.23 + 0.78 * sin(a) + 0.28 * sin(a * 1.84 + v.phase) + 0.13 * sin(a * 3.2 + v.phase);
    v.angle = (o.flip ? -1 : 1) * gust * v.flex * speed;
    v.pulse = gust * v.flex;
    v.time = a;
  }
  function draw(ctx, o) {
    const v = o.wind;
    if (!v.palm) {
      // Um pivô na base mantém o contato com o chão e a colisão original.
      const x = o.flip ? o.left + o.w - o.x : o.x - o.left,
        y = o.y - o.top;
      ctx.translate(x, y);
      ctx.rotate(v.angle);
      ctx.drawImage(o.image, -x, -y, o.w, o.h);
      return;
    }
    const { base, leaves } = v.palm;
    ctx.scale(o.w / base.width, o.h / base.height);
    ctx.drawImage(base, 0, 0);
    for (const part of leaves) {
      const { x, y, flex, delay } = part;
      const angle =
        v.angle * flex +
        v.pulse * (0.42 * sin(2.02 * v.time + delay) + 0.15 * sin(3.1 * v.time - delay));
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.drawImage(part.image, part.left, part.top);
      ctx.restore();
    }
  }
  return { prepare, update, draw };
})();
