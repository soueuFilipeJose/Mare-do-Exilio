'use strict';
(() => {
  const $ = (id) => document.getElementById(id);
  const screen = $('world'),
    ctx = screen.getContext('2d', { alpha: false }),
    panel = $('panel');
  const { sin, cos, PI, hypot, abs, floor, round, min, max } = Math,
    TAU = PI * 2;
  const clamp = (n, a, b) => min(max(n, a), b),
    dist = (a, b) => hypot(a.x - b.x, a.y - b.y);
  const dirs = ['Sul', 'Sudeste', 'Leste', 'Nordeste', 'Norte', 'Noroeste', 'Oeste', 'Sudoeste'];
  const acts = ['Repouso', 'Caminhada', 'Corrida'],
    images = {};
  // O tom da praia é aplicado uma vez por imagem. O navegador não precisa
  // filtrar a tela inteira em todos os quadros, inclusive os de movimento.
  const palette = 'saturate(0.73) brightness(0.97)';
  const tint = 'filter' in ctx;
  if (!tint) screen.style.filter = palette;
  function artwork(img) {
    if (!tint) return img;
    const c = document.createElement('canvas');
    c.width = img.width;
    c.height = img.height;
    const p = c.getContext('2d');
    p.filter = palette;
    p.drawImage(img, 0, 0);
    return c;
  }
  const load = (id, src) =>
    new Promise((done, fail) => {
      const img = (images[id] = new Image());
      img.onload = () => {
        if (typeof id === 'string' && id !== 'colheita' && !src.startsWith('palacio/'))
          images[id] = artwork(img);
        done();
      };
      img.onerror = fail;
      img.src = 'assets/' + src + (typeof id === 'number' ? '?v=gruta1' : '');
    });
  // O link de teste tem seu próprio progresso, sem substituir a partida da praia.
  const params = new URLSearchParams(location.search);
  const previewForest = params.get('cenario') === '2';
  const previewPalace = previewForest && params.get('inicio') === 'palacio';
  const previewCave = previewForest && (params.get('inicio') === 'gruta' || previewPalace);
  const storageKey = previewPalace
      ? 'mare.exilio.palacio.teste.1'
      : previewCave
        ? 'mare.exilio.gruta.teste.1'
        : previewForest
          ? 'mare.exilio.mata.teste.1'
          : 'mare.exilio.praia-sul.1',
    initial = () => ({
      wood: [],
      flint: false,
      fire: false,
      note: false,
      plume: false,
      end: false,
      water: false,
      area: 'praia-sul',
      ribbon: false,
      crossed: false,
      spring: false,
      rescued: false,
      audience: false,
    });
  let map = praia,
    state = initial(),
    hero = { ...praia.spawn, action: 0, frame: 0 },
    clock = 0,
    uiTime = 0,
    oldTime = 0,
    cam = {};
  let keys = new Set(),
    stick = { x: 0, y: 0 },
    path = [],
    target = null,
    near = null,
    mode = 'loading',
    showUntil = 0,
    sceneTime = 0;
  let story = [],
    onFinish,
    tab = '',
    previewDir = 1,
    previewMode = 1;
  const steps = [];
  const idle = () => {
    hero.action = 0;
    hero.frame = 0;
  };
  const count = () => state.wood.length;
  const wood = [
    [708, 711],
    [829, 604],
    [975, 534],
    [485, 506],
    [332, 379],
    [1335, 554],
    [1192, 705],
    [301, 653],
  ].map(([x, y], i) => ({
    ...praia.point(x, y),
    id: 'lenha' + i,
    icon: 0,
    w: 74,
    action: 'Pegar lenha',
    index: i,
  }));
  const bag = { ...praia.point(1096, 544), id: 'bolsa', icon: 5, w: 84, action: 'Revistar bolsa' };
  const camp = { ...praia.point(1262, 446), id: 'fogo', icon: 1, w: 120, action: 'Fogueira' };
  const bottle = { ...praia.point(804, 757), id: 'carta', icon: 2, w: 57, action: 'Ler carta' };
  const plume = { ...praia.point(948, 366), id: 'pena', icon: 3, w: 62, action: 'Pegar pena' };
  const trail = { ...praia.point(757, 145), id: 'trilha', action: 'Olhar a trilha', radius: 103 };
  const source = { ...praia.point(269, 302), id: 'fonte', action: 'Beber água', radius: 104 };
  const woodLeft = () => wood.filter((w) => !state.wood.includes(w.index));
  function closest(list, withinReach = false) {
    let nearest,
      smallest = Infinity;
    for (const o of list) {
      const d = (hero.x - o.x) ** 2 + (hero.y - o.y) ** 2;
      if (d >= smallest || (withinReach && d >= (o.radius || 76) ** 2)) continue;
      nearest = o;
      smallest = d;
    }
    return nearest;
  }
  const sites = mata.places,
    locations = Object.values(sites);
  function active() {
    if (map === mata) return locations;
    return [
      ...(count() < 3 ? woodLeft() : []),
      ...(state.flint ? [] : [bag]),
      ...(state.note ? [] : [bottle]),
      camp,
      trail,
      source,
      ...(state.fire && !state.plume ? [plume] : []),
    ];
  }
  function goal() {
    if (map === mata) {
      if (state.rescued && !state.audience) return ['Continue no palácio pelo diário', '', null];
      if (state.rescued) return ['Explore a mata ou reveja a queda', '', null];
      if (!state.crossed) {
        if (!state.ribbon) return ['Examine o laço vermelho', '', sites.laço];
        return ['Atravesse a ponte e veja o sinal', '', sites.ponte];
      }
      return ['Procure abrigo a oeste', '', sites.gruta];
    }
    if (count() < 3) return ['Recolha lenha na praia', count() + ' / 3', closest(woodLeft())];
    if (!state.flint) return ['Procure a bolsa junto às rochas', '', bag];
    if (!state.fire) return ['Acenda a fogueira', '', camp];
    if (!state.plume) return ['Siga as pegadas na areia', '', plume];
    if (!state.end) return ['Vá até a entrada da mata', '', trail];
    return ['Entrar na Mata das Vigias', '', trail];
  }
  function updateHUD() {
    const [label, n] = goal();
    $('goal').textContent = label;
    $('count').textContent = n;
    const name = map === mata ? 'Mata das Vigias' : 'Praia do Sul';
    $('game').dataset.scene = state.area;
    $('profile').querySelector('strong').textContent = name;
    document.title = 'Maré do Exílio • ' + name;
    screen.setAttribute(
      'aria-label',
      name + '. Use as setas, WASD ou toque para caminhar. E para interagir.',
    );
    sites.gruta.action = state.rescued ? 'Rever a queda' : 'Entrar na caverna';
    trail.action = state.end ? 'Entrar na mata' : 'Olhar a trilha';
    $('when').textContent = state.end
      ? 'Dia 3 · Manhã'
      : state.fire
        ? 'Dia 3 · Alvorada'
        : 'Dia 1 · Manhã';
  }
  function save() {
    if (mode === 'loading') return;
    try {
      localStorage.setItem(storageKey, JSON.stringify({ ...state, x: hero.x, y: hero.y, d: hero.d }));
    } catch {}
  }
  let forestReady;
  function loadForest() {
    if (!forestReady) {
      forestReady = Promise.all(mata.arquivos.map((file) => load(file.split('.')[0], 'mata/' + file)))
        .then(() => mata.prepare(images, ctx))
        .catch((err) => {
          forestReady = null;
          throw err;
        });
    }
    return forestReady;
  }
  function setMap(next) {
    if (next !== map || !grid) {
      map = next;
      buildRoutes();
    }
    state.area = map === mata ? 'mata' : 'praia-sul';
    steps.length = 0;
    near = null;
    $('act').hidden = $('marker').hidden = $('notice').hidden = true;
    showUntil = 0;
  }
  async function travel(next) {
    transition('loading');
    if (next === mata) {
      $('loading').hidden = false;
      try {
        await loadForest();
      } catch (err) {
        console.error(err);
        transition('play');
        notice('Falha ao abrir a mata. Tente de novo na trilha.');
        return;
      } finally {
        $('loading').hidden = true;
      }
    }
    setMap(next);
    Object.assign(hero, map === mata ? mata.spawn : { ...praia.point(757, 190), d: 0 });
    updateHUD();
    resize();
    transition('play');
    save();
    draw();
  }
  function forestTest() {
    return {
      ...initial(),
      wood: [0, 1, 2],
      flint: true,
      fire: true,
      plume: true,
      end: true,
      area: 'mata',
      ...mata.spawn,
      ...(previewCave ? { x: 1035, y: 861, d: 4, ribbon: true, crossed: true } : {}),
    };
  }
  async function restore() {
    try {
      const s = JSON.parse(localStorage.getItem(storageKey));
      if (
        s &&
        Array.isArray(s.wood) &&
        Number.isFinite(s.x) &&
        Number.isFinite(s.y) &&
        Number.isInteger(s.d) &&
        s.d >= 0 &&
        s.d < 8
      ) {
        // Descarta só os campos de missões que saíram da demonstração.
        for (const key of Object.keys(state)) if (Object.hasOwn(s, key)) state[key] = s[key];
        Object.assign(state, { x: s.x, y: s.y, d: s.d });
      }
    } catch {}
    if (previewCave) state = { ...forestTest(), rescued: previewPalace };
    else if (previewForest) {
      if (state.x === undefined) state = forestTest();
      else if (state.area !== 'mata') Object.assign(state, { area: 'mata', ...mata.spawn });
    }
    if (state.area === 'mata') await loadForest();
    setMap(state.area === 'mata' ? mata : praia);
    if (state.x !== undefined) {
      const s = state;
      // Um arquivo antigo pode deixar o exilado sobre uma pedra nova.
      let pos = s;
      if (!roomy(s.x, s.y)) {
        let best = Infinity;
        pos = map.spawn;
        for (let i = 0; i < grid.length; i++) {
          if (!grid[i]) continue;
          const p = nodePos(i),
            d = dist(p, s);
          if (d < best) {
            best = d;
            pos = p;
          }
        }
      }
      Object.assign(hero, { x: pos.x, y: pos.y, d: s.d });
    }
    updateHUD();
  }
  function notice(msg) {
    $('notice').textContent = msg;
    $('notice').hidden = false;
    showUntil = clock + 2.15;
  }
  const music = new Audio('assets/mare.mp3');
  let valley;
  function forestAmbience() {
    if (!valley) {
      valley = new Audio('assets/mata/vale.mp3');
      valley.loop = true;
      valley.volume = 0;
    }
    if (enabled && !document.hidden && showingMovie && (shot || elapsed >= desfiladeiro.wake)) {
      valley.volume = shot
        ? shot === 'galeria'
          ? 0.18
          : 0.078
        : 0.23 * clamp((elapsed - desfiladeiro.wake) / 1.5, 0, 1);
      if (valley.paused) valley.play().catch(() => {});
    }
  }
  music.loop = true;
  music.volume = 0.13;
  let context,
    master,
    surf,
    enabled = false;
  function audioSwitch(on) {
    enabled = on;
    if (enabled && !context) {
      try {
        context = new (window.AudioContext || window.webkitAudioContext)();
        master = context.createGain();
        master.connect(context.destination);
        const buffer = context.createBuffer(1, context.sampleRate * 4, context.sampleRate),
          noise = buffer.getChannelData(0);
        for (let i = 0; i < noise.length; i++) noise[i] = Math.random() * 2 - 1;
        const wave = context.createBufferSource(),
          filter = context.createBiquadFilter();
        surf = context.createGain();
        wave.buffer = buffer;
        wave.loop = true;
        filter.type = 'lowpass';
        filter.frequency.value = 1600;
        surf.gain.value = 0.04;
        wave.connect(filter).connect(surf).connect(master);
        wave.start();
      } catch {}
    }
    if (enabled) {
      context?.resume().catch(() => {});
      music.play().catch(() => {});
      if (showingMovie) {
        if (surf) surf.gain.value = 0;
        forestAmbience();
      }
    } else {
      music.pause();
      valley?.pause();
    }
    if (master) master.gain.value = enabled ? 1 : 0;
    const label = enabled ? 'Silenciar' : 'Ativar som';
    $('sound').title = label + ' (M)';
    $('sound').setAttribute('aria-label', label);
    $('sound')
      .querySelector('use')
      .setAttribute('href', enabled ? '#speaker' : '#mute');
  }
  function effect(freq = 740, duration = 0.28, gain = 0.085) {
    if (!enabled || !master) return;
    const now = context.currentTime,
      osc = context.createOscillator(),
      amp = context.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    osc.frequency.exponentialRampToValueAtTime(freq * 1.15, now + duration);
    amp.gain.setValueAtTime(gain, now);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(amp).connect(master);
    osc.start();
    osc.stop(now + duration);
  }
  function walkable(x, y) {
    if (map === mata) return mata.walkable(x, y);
    if (!praia.walkable(x, y)) return false;
    if (((x - camp.x) / 48) ** 2 + ((y - camp.y) / 23) ** 2 < 1) return false;
    return true;
  }
  function roomy(x, y) {
    return (
      walkable(x, y) &&
      walkable(x + 5, y) &&
      walkable(x - 5, y) &&
      walkable(x, y + 5) &&
      walkable(x, y - 5)
    );
  }
  function clearPath(a, b) {
    const length = dist(a, b),
      steps = Math.ceil(length / 4);
    for (let n = 1; n <= steps; n++) {
      const x = a.x + ((b.x - a.x) * n) / steps,
        y = a.y + ((b.y - a.y) * n) / steps;
      if (!(n <= 3 || n >= steps - 3 ? walkable(x, y) : roomy(x, y))) return false;
    }
    return true;
  }
  // A área atual determina o tamanho da grade e as oito direções de cada célula.
  const routeCell = 16;
  let columns, grid, offsets, links, queue, from;
  const nodePos = (id) => ({ x: (id % columns) * routeCell, y: floor(id / columns) * routeCell });
  function buildRoutes() {
    columns = Math.ceil(map.width / routeCell);
    const rows = Math.ceil(map.height / routeCell);
    grid = new Uint8Array(columns * rows);
    offsets = [-columns, 1, columns, -1, -columns + 1, -columns - 1, columns + 1, columns - 1];
    links = new Uint8Array(grid.length);
    queue = new Int32Array(grid.length);
    from = new Int32Array(grid.length);
    for (let i = 0; i < grid.length; i++) {
      grid[i] = roomy((i % columns) * routeCell, floor(i / columns) * routeCell) ? 1 : 0;
    }
    for (let i = 0; i < grid.length; i++) {
      if (!grid[i]) continue;
      let mask = 0;
      for (let j = 0; j < 8; j++) if (grid[i + offsets[j]]) mask |= 1 << j;
      if (mask !== 255) {
        const a = nodePos(i);
        for (let j = 0; j < 8; j++)
          if (mask & (1 << j)) {
            const b = nodePos(i + offsets[j]);
            if (!roomy((a.x + b.x) * 0.5, (a.y + b.y) * 0.5)) mask &= ~(1 << j);
          }
      }
      links[i] = mask;
    }
  }
  function route(dest) {
    if (walkable(dest.x, dest.y) && clearPath(hero, dest)) return [dest];
    const start = round(hero.y / routeCell) * columns + round(hero.x / routeCell);
    from.fill(-1);
    let read = 0,
      write = 0,
      best = -1;
    let delta = (hero.x - dest.x) ** 2 + (hero.y - dest.y) ** 2;
    for (let y = -1; y <= 1; y++)
      for (let x = -1; x <= 1; x++) {
        const id = start + x + y * columns;
        if (grid[id] && clearPath(hero, nodePos(id))) {
          queue[write++] = id;
          from[id] = -2;
        }
      }
    while (read < write) {
      const id = queue[read++],
        mask = links[id];
      const d =
        ((id % columns) * routeCell - dest.x) ** 2 + (floor(id / columns) * routeCell - dest.y) ** 2;
      if (d < delta) {
        best = id;
        delta = d;
        if (delta < (routeCell * 0.74) ** 2) break;
      }
      for (let j = 0; j < 8; j++) {
        if (!(mask & (1 << j))) continue;
        const next = id + offsets[j];
        if (from[next] !== -1) continue;
        from[next] = id;
        queue[write++] = next;
      }
    }
    // Reutiliza a fila para encurtar a rota entre pontos com passagem livre.
    const result = [];
    if (best === -1) return result;
    if (clearPath(nodePos(best), dest)) result.push(dest);
    let count = 0;
    while (best >= 0) {
      queue[count++] = best;
      best = from[best];
    }
    for (let i = 0; i < count;) {
      const p = nodePos(queue[i]);
      result.push(p);
      if (clearPath(hero, p)) break;
      let step = 2;
      while (i + step < count && clearPath(p, nodePos(queue[i + step]))) step *= 2;
      let lo = i + step / 2,
        hi = min(i + step, count);
      while (hi - lo > 1) {
        const mid = (lo + hi) >> 1;
        if (clearPath(p, nodePos(queue[mid]))) lo = mid;
        else hi = mid;
      }
      i = lo;
    }
    return result.reverse();
  }
  function navigate(x, y, obj = null, guide = false) {
    if (mode !== 'play') return;
    path = [];
    target = obj;
    if (!obj) {
      x = clamp(x, 54, map.width - 54);
      y = map === praia ? clamp(y, praia.woods(x), praia.tide(x) + 42) : clamp(y, 54, map.height - 54);
    }
    path = route({ x, y });
    if (guide) {
      let left = 382,
        p = hero;
      for (let i = 0; i < path.length; i++) {
        const next = path[i],
          d = dist(p, next);
        if (d > left) {
          path[i] = { x: p.x + ((next.x - p.x) * left) / d, y: p.y + ((next.y - p.y) * left) / d };
          path.length = i + 1;
          if (dist(path[i], obj) > 50) target = null;
          break;
        }
        left -= d;
        p = next;
      }
    }
    if (!path.length && obj && dist(hero, obj) < (obj.radius || 76)) interact(obj);
  }

  function cancel() {
    keys.clear();
    path = [];
    target = null;
    stick.x = stick.y = 0;
    $('stick').firstElementChild.style.transform = '';
    idle();
  }
  function transition(next) {
    cancel();
    mode = next;
    $('hud').hidden = mode !== 'play';
    $('story').hidden = mode !== 'story' && mode !== 'choice';
    $('line').hidden = mode === 'choice';
    $('answers').hidden = mode !== 'choice';
    $('veil').hidden = mode !== 'night';
  }
  function say(lines, after) {
    story = lines.slice();
    onFinish = after;
    transition('story');
    advance();
  }
  function advance() {
    if (!story.length) {
      transition('play');
      if (onFinish) onFinish();
      return;
    }
    const [person, phrase, glance] = story.shift();
    if (showingMovie) {
      const previous = speech?.glance;
      speech = despertar.line(person, phrase, elapsed, glance);
      speech.newRoute = glance === 'rota' && previous !== 'rota';
      $('story').dataset.voice = person;
    } else delete $('story').dataset.voice;
    $('speakerName').textContent = person;
    $('phrase').textContent = phrase;
    $('face').hidden = !!shot || person !== 'Exilado';
    $('next').textContent = story.length
      ? 'Continuar  ▸'
      : shot
        ? (actionText || 'Concluir') + '  ▸'
        : showingMovie
          ? 'Fechar os olhos  ▸'
          : onFinish === enterCave
            ? 'Entrar  ▸'
            : 'Fechar  ◆';
  }

  // As ilustrações mais pesadas só são requisitadas ao examinar a caverna.
  let movie,
    speech,
    showingMovie = false,
    elapsed = 0;
  function loadMovie() {
    if (!movie)
      movie = Promise.all([
        load('desfiladeiro', 'mata/desfiladeiro.webp'),
        load('colheita', 'mata/colheita.webp'),
        load('queda', 'queda.png'),
      ]).then(
        () => true,
        () => {
          movie = null;
          return false;
        },
      );
    return movie;
  }
  async function enterCave() {
    panel.close();
    transition('loading');
    $('loading').hidden = false;
    const ready = await loadMovie();
    $('loading').hidden = true;
    if (!ready) {
      transition('play');
      notice('A caverna não carregou. Tente entrar de novo.');
      return;
    }
    shot = null;
    palacio.release();
    showingMovie = true;
    speech = null;
    elapsed = 0;
    oldTime = 0;
    resize();
    if (surf) surf.gain.value = 0;
    music.volume = 0.055;
    if (valley) {
      valley.pause();
      valley.currentTime = 0;
    }
    if (enabled) forestAmbience();
    transition('film');
  }
  function awaken() {
    loadPalace();
    say(despertar.lines, () => {
      state.rescued = true;
      updateHUD();
      save();
      fadeTo('tenda');
    });
  }
  // A continuação é carregada durante a conversa no vale. O jogo da praia
  // e a exploração da mata não aguardam o download das ilustrações.
  let palaceReady,
    shot = null,
    actionText = '',
    curtain = 0,
    destination;
  function loadPalace() {
    if (!palaceReady) {
      palaceReady = Promise.all(
        ['tenda', 'galeria', 'audiencia', 'mapa', 'passos'].map((id) =>
          load(id, 'palacio/' + id + (id === 'passos' ? '.png' : '.webp')),
        ),
      ).then(
        () => true,
        () => {
          palaceReady = null;
          return false;
        },
      );
    }
    return palaceReady;
  }
  function fadeTo(next) {
    destination = next;
    curtain = 0;
    transition('curtain');
  }
  async function enterPalace() {
    panel.close();
    transition('loading');
    $('loading').hidden = false;
    const ready = await loadPalace();
    $('loading').hidden = true;
    if (!ready) {
      resume();
      notice('Não foi possível abrir a ala de cura. Tente novamente pelo diário.');
      return;
    }
    state.rescued = true;
    despertar.release();
    showingMovie = true;
    if (surf) surf.gain.value = 0;
    music.volume = 0.104;
    updateHUD();
    startShot('tenda');
    resize();
    save();
  }
  function startShot(id) {
    shot = id;
    speech = null;
    elapsed = 0;
    oldTime = 0;
    curtain = 0;
    actionText = palacio.scenes[shot].action;
    const place =
      shot === 'tenda' ? 'Ala de cura' : shot === 'galeria' ? 'Galeria do palácio' : 'Sala dos mapas';
    document.title = 'Maré do Exílio • ' + place;
    screen.setAttribute(
      'aria-label',
      'Dia 4. ' + place + '. Avance as falas com um toque, E, Espaço ou Enter.',
    );
    if (enabled) forestAmbience();
    transition('film');
  }
  function askAyla() {
    const options = palacio.questions(state.note);
    const box = $('answers');
    box.replaceChildren();
    for (const [i, { text, lines }] of options.entries()) {
      const b = document.createElement('button');
      b.textContent = text;
      b.setAttribute('aria-keyshortcuts', String(i + 1));
      b.onclick = () => {
        actionText = 'Examinar o mapa';
        say(lines, () => fadeTo('mapa'));
      };
      box.append(b);
    }
    transition('choice');
    box.firstElementChild.focus({ preventScroll: true });
  }
  function finishShot() {
    const scene = palacio.scenes[shot];
    if (!scene.lines) return fadeTo(scene.next);
    say(scene.lines, () => {
      if (shot === 'audiencia') return askAyla();
      if (scene.next) return fadeTo(scene.next);
      state.audience = true;
      save();
      show('end');
    });
  }
  function exploreForest(o) {
    switch (o.id) {
      case 'saida':
        return travel(praia);
      case 'laço':
        state.ribbon = true;
        say([['Exilado', 'A mesma linha vermelha da pena. A trilha da direita parece mais batida.']]);
        break;
      case 'nascente':
        state.spring = true;
        say([['Exilado', 'A água some por baixo da rocha. Deve alimentar a cachoeira da praia.']]);
        break;
      case 'ponte':
        state.crossed = true;
        say([
          [
            'Exilado',
            'Tem pegadas dos dois lados da ponte. As mais recentes viram para oeste, junto às pedras.',
          ],
        ]);
        break;
      case 'gruta':
        hero.d = 4;
        loadMovie();
        if (state.rescued) return enterCave();
        say(
          [
            [
              'Exilado',
              'Três pedras empilhadas… E olha como a rocha está gasta. Alguém passa por aqui.',
            ],
            ['Exilado', 'Parece seco lá dentro. Vai ser um ótimo abrigo por enquanto.'],
          ],
          enterCave,
        );
        break;
    }
    updateHUD();
    save();
  }
  function interact(o = near) {
    if (mode !== 'play') return;
    if (!o) {
      notice('Aproxime-se de algo para interagir.');
      return;
    }
    cancel();
    near = null;
    $('act').hidden = true;
    $('notice').hidden = true;
    if (dist(o, hero) > 8) hero.d = direction(o.x - hero.x, o.y - hero.y);
    if (map === mata) return exploreForest(o);
    if (o.index !== undefined) {
      if (state.wood.includes(o.index)) return;
      state.wood.push(o.index);
      notice('Lenha seca  ·  ' + count() + ' / 3');

      effect();
    } else
      switch (o.id) {
        case 'bolsa':
          state.flint = true;

          effect(540);
          say([
            ['Exilado', 'A alça arrebentou. Pelo menos a pederneira ainda está aqui. Vou levar só ela.'],
            [
              'Exilado',
              count() === 3
                ? 'Já tenho lenha. Posso acender a fogueira.'
                : 'Preciso juntar lenha seca antes que a maré suba.',
            ],
          ]);
          break;
        case 'carta':
          state.note = true;
          effect(530);
          say([
            [
              'Ordem de exílio',
              '“Deixem o condenado na primeira enseada ao sul. A ilha é desabitada. Proibido desembarcar uma segunda vez.”',
            ],
            ['Exilado', 'A tinta borrou no fim. Alguém escreveu mais uma linha por cima da assinatura.'],
            ['Na margem da carta', '“Se ouvir alguém cantando, apague o fogo.”'],
          ]);
          break;
        case 'fonte':
          state.water = true;
          effect(480);
          say([
            [
              'Exilado',
              'Água doce. E esses sulcos na pedra têm a largura de um balde. Quem vem buscar água aqui?',
            ],
          ]);
          break;
        case 'fogo':
          if (state.fire) {
            say([
              [
                'Exilado',
                state.end
                  ? 'A areia abafou as últimas brasas.'
                  : 'Ainda há brasa. Durante a noite, alguém empilhou mais lenha aqui.',
              ],
            ]);
            break;
          }
          if (count() < 3 || !state.flint) {
            say([
              [
                'Exilado',
                count() < 3
                  ? 'Preciso de mais ' +
                    (3 - count() === 1 ? 'um feixe' : count() === 1 ? 'dois feixes' : 'três feixes') +
                    ' de lenha seca. Tem galhos espalhados pela areia.'
                  : 'Deixei a pederneira na bolsa. Vi uma alça de couro na areia, a sudoeste dessas pedras.',
              ],
            ]);
            break;
          }
          state.fire = true;
          effect(170, 0.6);

          say([['Exilado', 'Agora tenho fogo. Se algum navio passar, vai ver a fumaça.']], () => {
            sceneTime = 0;
            transition('night');
          });
          break;
        case 'pena':
          state.plume = true;

          effect(1080, 0.65);
          say([
            ['Exilado', 'Uma pena de gaivota. Alguém amarrou um fio vermelho na ponta.'],
            ['Exilado', 'As pegadas seguem por entre as árvores.'],
          ]);
          break;
        case 'trilha':
          if (state.end) return travel(mata);
          if (!state.plume) {
            say([
              [
                'Exilado',
                state.fire
                  ? 'O canto vem daqui. Há pegadas na areia, mais abaixo.'
                  : 'Ainda está escuro entre as árvores. Primeiro preciso de fogo e um lugar seco pra dormir.',
              ],
            ]);
            break;
          }
          state.end = true;
          say(
            [
              ['Exilado', 'O canto parou. Só ouço as folhas e, mais longe, água correndo.'],
              [
                'Exilado',
                'Melhor apagar as brasas. Vou seguir a trilha e procurar um abrigo antes que escureça.',
              ],
            ],
            () => travel(mata),
          );
          break;
      }
    updateHUD();
    save();
  }
  function btn(text, fn, cls = '') {
    const el = document.createElement('button');
    el.textContent = text;
    el.onclick = fn;
    el.className = cls;
    $('content').append(el);
    return el;
  }
  function words(text, cls = '', type = 'p') {
    const el = document.createElement(type);
    el.textContent = text;
    el.className = cls;
    $('content').append(el);
    return el;
  }
  function resume() {
    const leavingFilm = showingMovie;
    shot = null;
    curtain = 0;
    palacio.release();
    showingMovie = false;
    speech = null;
    panel.close();
    if (leavingFilm) {
      music.volume = 0.13;
      despertar.release();
      valley?.pause();
      updateHUD();
      resize();
    }
    transition('play');
    $('notice').hidden = true;
  }
  function show(view) {
    transition('panel');
    tab = view;
    $('content').replaceChildren();
    const top = (title, cap = 'Maré do Exílio') => {
      $('heading').textContent = title;
      $('overline').textContent = cap;
    };
    if (view === 'menu') {
      top('Maré do Exílio', 'Jogo pausado');
      if (previewForest) words('Teste do cenário 2 · Progresso separado');
      if (state.rescued)
        btn(state.audience ? 'Rever a audiência' : 'Continuar no palácio', enterPalace, 'primary');
      btn('Continuar', resume, state.rescued ? '' : 'primary');
      btn('Diário e inventário', () => show('journal'));
      btn('Ver personagem', () => show('preview'));
      btn('Controles', () => show('help'));
      if (document.fullscreenEnabled)
        btn(document.fullscreenElement ? 'Sair da tela cheia' : 'Tela cheia', async () => {
          try {
            if (document.fullscreenElement) await document.exitFullscreen();
            else await document.documentElement.requestFullscreen();
            resume();
          } catch {
            resume();
            notice('Tela cheia indisponível.');
          }
        });
      btn('Recomeçar', () => show('reset'), 'plain');
    } else if (view === 'reset') {
      top('Voltar ao início?');
      words(
        previewForest
          ? 'Apenas o progresso do teste da mata será apagado. A partida principal fica intacta.'
          : 'O progresso desta partida será apagado neste navegador.',
      );
      btn('Manter partida', resume, 'primary');
      btn(previewForest ? 'Recomeçar na mata' : 'Recomeçar na praia', () => {
        state = previewForest ? forestTest() : initial();
        setMap(previewForest ? mata : praia);
        Object.assign(hero, previewCave ? { x: state.x, y: state.y, d: state.d } : map.spawn);
        clock = 0;
        updateHUD();
        save();
        resume();
        resize();
      });
    } else if (view === 'help') {
      top('Controles');
      words(
        'Use WASD ou as setas para andar. Segure Shift para correr. E, Espaço ou Enter interagem e avançam os diálogos.',
      );
      words(
        'Toque no chão para ir até lá ou em um objeto para examiná-lo. Arraste o direcional até a borda para correr. A seta na borda indica o próximo objetivo. Toque nela para avançar nessa direção.',
      );
      words(
        'J abre o diário, P mostra os movimentos, M alterna o som e Esc pausa. O progresso é salvo neste navegador quando disponível.',
      );
      btn('Voltar', () => show('menu'), 'primary');
    } else if (view === 'journal') {
      top('Diário do exilado', state.audience ? 'Dia 4 · Palácio do vale' : $('when').textContent);
      if (state.rescued)
        btn(state.audience ? 'Rever a audiência' : 'Continuar no palácio', enterPalace, 'primary');
      words(
        state.audience
          ? 'Acordei na ala de cura com uma túnica nova. Nara me levou à princesa Ayla. Prometi voltar com ela à enseada na maré baixa.'
          : state.rescued
            ? 'Caí na gruta da encosta e fui parar no fundo de um vale, no centro da ilha. Duas colhedoras me encontraram. Lia foi buscar ajuda. Nara ficou comigo.'
            : state.crossed
              ? 'A trilha dobra para oeste depois da ponte. Talvez encontre um abrigo entre as rochas.'
              : state.ribbon
                ? 'A linha vermelha da pena também aparece nos marcos da trilha. Há uma ponte a leste.'
                : state.end
                  ? 'As vozes sumiram. Segui as pegadas para dentro da mata em busca de um lugar seco.'
                  : state.fire
                    ? 'Na terceira manhã ouvi um canto na mata. Vi pegadas descalças entre a fogueira e as dunas.'
                    : 'Me jogaram na água perto da praia. Quando consegui ficar de pé, o barco já ia longe. Preciso de três feixes de lenha seca e da pederneira que deixei na bolsa.',
      );
      words('Inventário', '', 'h2');
      const item = (n, title) => {
        const row = words('', 'item', 'div'),
          img = icons[n];
        row.append(img, document.createTextNode(title));
      };
      if (!state.fire) {
        item(0, 'Lenha seca  ·  ' + count() + ' / 3');
        if (state.flint) item(4, 'Pederneira');
      } else item(4, state.end ? 'Pederneira' : 'Pederneira  ·  Fogueira acesa');
      if (state.spring) words('A nascente na mata alimenta a cachoeira da praia.');
      if (state.note) item(2, 'Ordem de exílio');
      if (state.plume) item(3, 'Pena com fio vermelho');
      if (state.water) words('Encontrei água doce no riacho.');
      if (state.note) words('“Se ouvir alguém cantando, apague o fogo.”');
      words(goal()[0], 'objective');
      if (map === mata)
        btn('Caminhar até a saída para a praia', () => {
          resume();
          const o = sites.saida;
          navigate(o.x, o.y, o);
        });
      btn('Voltar ao jogo', resume, 'primary');
    } else if (view === 'preview') {
      top('O exilado', '20 anos · Humano');
      const wrap = words('', 'preview', 'div'),
        viewCanvas = document.createElement('canvas');
      viewCanvas.width = 144;
      viewCanvas.height = 176;
      viewCanvas.id = 'sample';
      const label = words('', '', 'div'),
        tabs = words('', 'tabs', 'div');
      const update = () => {
        label.textContent = dirs[previewDir] + '  ·  24 quadros';
        [...tabs.children].forEach((el, i) => el.setAttribute('aria-pressed', i === previewMode));
      };
      function rotate(direction) {
        const b = btn(direction < 0 ? '‹' : '›', () => {
          previewDir = (previewDir + direction + 8) % 8;
          update();
        });
        b.setAttribute('aria-label', direction < 0 ? 'Direção anterior' : 'Próxima direção');
        return b;
      }
      wrap.append(rotate(-1), viewCanvas, rotate(1));
      acts.forEach((s, i) =>
        tabs.append(
          btn(s, () => {
            previewMode = i;
            update();
          }),
        ),
      );
      update();
      btn('Voltar ao jogo', resume, 'primary');
    } else if (view === 'palacePreview') {
      top('O palácio do vale', 'Dia 4 · Ala de cura');
      words(
        'Lembro da voz de Nara. Depois, de passos na trilha e do balanço de uma maca. Quando abri os olhos, já era dia.',
      );
      btn(
        'Entrar com som',
        () => {
          audioSwitch(true);
          enterPalace();
        },
        'primary',
      );
      btn('Entrar sem som', enterPalace);
    } else if (view === 'cavePreview') {
      top('A gruta', 'Dia 3 · Mata das Vigias');
      words('A pedra está gasta. Alguém passa por aqui. Pelo menos lá dentro eu vou dormir no seco.');
      btn(
        'Entrar com som',
        () => {
          audioSwitch(true);
          enterCave();
        },
        'primary',
      );
      btn('Entrar sem som', enterCave);
    } else if (view === 'end') {
      top('A sétima onda', 'Dia 4 · Fim da demonstração');
      words(
        'Ayla me devolveu a pena. Lá embaixo, o mar sumia por trás das árvores. Pela primeira vez desde que me jogaram naquela praia, eu tinha combinado de encontrar alguém no dia seguinte.',
      );
      btn('Rever a audiência', enterPalace, 'primary');
      btn('Rever desde a queda', enterCave);
      btn('Explorar a mata antes da queda', resume);
      btn('Recomeçar', () => show('reset'));
    }
    if (!panel.open) panel.showModal();
    panel.scrollTop = 0;
    $('content').querySelector('button')?.focus({ preventScroll: true });
  }
  $('profile').onclick = () => show('preview');
  $('menu').onclick = () => show('menu');
  $('quest').onclick = $('journal').onclick = () => show('journal');
  $('sound').onclick = () => audioSwitch(!enabled);
  $('marker').onclick = () => {
    const o = goal()[2];
    if (o) navigate(o.x, o.y, o, true);
  };
  $('act').onclick = () => interact();
  $('line').onclick = advance;
  $('closePanel').onclick = resume;
  panel.addEventListener('cancel', (e) => {
    e.preventDefault();
    resume();
  });
  panel.onclick = (e) => {
    if (e.target === panel) {
      const p = panel.getBoundingClientRect();
      if (e.clientX < p.left || e.clientX > p.right || e.clientY < p.top || e.clientY > p.bottom)
        resume();
    }
  };
  const arrows = ['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD'];
  window.addEventListener('keydown', (e) => {
    const k = e.code,
      action = ['Enter', 'Space', 'KeyE'].includes(k);
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    if (mode === 'panel') {
      if ((tab === 'journal' && k === 'KeyJ') || (tab === 'preview' && k === 'KeyP')) resume();
      return;
    }
    if (showingMovie && k === 'KeyM') {
      audioSwitch(!enabled);
      return;
    }
    if (mode === 'choice') {
      const options = $('answers').children;
      if (k === 'Digit1' || k === 'Digit2') {
        e.preventDefault();
        options[k === 'Digit1' ? 0 : 1].click();
      } else if (k === 'ArrowUp' || k === 'ArrowDown') {
        e.preventDefault();
        options[document.activeElement === options[0] ? 1 : 0].focus();
      } else if (action) {
        e.preventDefault();
        (document.activeElement === options[1] ? options[1] : options[0]).click();
      }
      return;
    }
    if (mode === 'story' && (action || k === 'Escape')) {
      e.preventDefault();
      advance();
      return;
    }
    if (mode !== 'play') return;
    if (
      e.target instanceof HTMLButtonElement &&
      action &&
      e.target.matches(':focus-visible') &&
      k !== 'KeyE'
    )
      return;
    if (arrows.includes(k) || k.startsWith('Shift')) {
      e.preventDefault();
      keys.add(k);
      if (arrows.includes(k)) {
        target = null;
        path = [];
        document.activeElement?.blur();
      }
      return;
    }
    if (action) {
      e.preventDefault();
      interact();
    }
    if (k === 'KeyJ') show('journal');
    if (k === 'KeyP') show('preview');
    if (k === 'KeyM') audioSwitch(!enabled);
    if (k === 'Escape') show('menu');
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));
  window.addEventListener('blur', () => {
    if (mode === 'play') {
      cancel();
      save();
    }
  });
  document.addEventListener('visibilitychange', () => {
    oldTime = 0;
    if (document.hidden) {
      music.pause();
      valley?.pause();
      context?.suspend();
      if (mode === 'play') save();
    } else if (enabled) audioSwitch(true);
  });
  window.addEventListener('pagehide', save);
  let dragId = null;
  const joy = $('stick');
  function steer(e) {
    const rect = joy.getBoundingClientRect(),
      x = e.clientX - rect.left - rect.width / 2,
      y = e.clientY - rect.top - rect.height / 2;
    const scale = max(hypot(x, y), rect.width * 0.34);
    stick.x = x / scale;
    stick.y = y / scale;
    joy.firstElementChild.style.transform =
      'translate(' + stick.x * rect.width * 0.27 + 'px,' + stick.y * rect.width * 0.27 + 'px)';
  }
  joy.onpointerdown = (e) => {
    dragId = e.pointerId;
    joy.setPointerCapture(dragId);
    target = null;
    path = [];
    steer(e);
  };
  joy.onpointermove = (e) => {
    if (dragId === e.pointerId) steer(e);
  };
  joy.onlostpointercapture = () => {
    dragId = null;
    stick.x = stick.y = 0;
    joy.firstElementChild.style.transform = '';
  };
  function pointer(e) {
    const x = cam.x + (cam.w * e.clientX) / innerWidth,
      y = cam.y + (cam.h * e.clientY) / innerHeight;
    let obj = active().find(
      (o) =>
        (o.lift &&
          abs(x - o.x) < (o === sites.gruta ? 94 : 46) &&
          y > o.y - o.lift - 20 &&
          y < o.y + 16) ||
        hypot(x - o.x, y - o.y + (o.w ? o.w * 0.34 : 10)) < (o.radius || Math.max(52, o.w * 0.57)) ||
        (o === trail && abs(x - o.x) < 92 && y < 457),
    );
    return { x, y, obj };
  }
  screen.onpointerdown = (e) => {
    if (mode !== 'play' || e.button !== 0) return;
    const { x, y, obj } = pointer(e);
    if (obj) navigate(obj.x, obj.y, obj);
    else navigate(x, y);
  };
  screen.onpointermove = (e) => {
    if (mode === 'play') screen.style.cursor = pointer(e).obj ? 'pointer' : 'crosshair';
  };
  function direction(x, y) {
    return (round((Math.atan2(x, y) * 4) / PI) + 8) % 8;
  }
  function footfall(dx, dy) {
    if (map === mata) {
      effect(mata.deck(hero.x, hero.y) ? 168 : 94, 0.072, 0.035);
      return;
    }
    let f = hero.frame < 12 ? -1 : 1;
    steps.push({
      x: hero.x + dy * f * 6,
      y: hero.y - dx * f * 4,
      t: clock,
      a: Math.atan2(dy, dx),
      wet: hero.y >= praia.wetLine(hero.x, clock),
    });
    if (steps.length > 30) steps.shift();
    effect(100 + 25 * Math.random(), 0.09, 0.042);
  }
  function tick(dt) {
    if (mode === 'curtain') {
      if (document.hidden) return;
      elapsed += dt;
      curtain += dt / 0.65;
      if (curtain >= 1) {
        if (destination === 'tenda') enterPalace();
        else startShot(destination);
      }
      return;
    }
    if (mode === 'film') {
      if (document.hidden) return;
      if (shot) {
        if (shot === 'galeria' && enabled && master)
          palacio.steps(elapsed, elapsed + dt, context, master);
        elapsed += dt;
        if (elapsed >= palacio.scenes[shot].duration) finishShot();
        return;
      }
      if (enabled && master) desfiladeiro.sound(elapsed, elapsed + dt, context, master);
      elapsed += dt;
      if (enabled) {
        const { wake, blackout } = desfiladeiro;
        music.volume =
          0.055 * (clamp((blackout - elapsed) / 1.4, 0, 1) + clamp((elapsed - wake) / 3, 0, 1));
        if (elapsed >= wake && elapsed - dt < wake + 1.5) forestAmbience();
      }
      if (elapsed >= desfiladeiro.duration) awaken();
      return;
    }
    if (mode === 'night') {
      clock += dt;
      sceneTime += dt;
      if (sceneTime > 3)
        say([
          ['Exilado', 'Duas noites e nem uma vela no horizonte. Mas hoje acordei com alguém cantando.'],
          ['Exilado', 'Essas pegadas ao lado da fogueira não são minhas. Vão na direção da mata.'],
        ]);
      return;
    }
    if (mode === 'story' || mode === 'choice') {
      clock += dt;
      if (showingMovie) {
        if (!document.hidden) elapsed += dt;
      } else if (map === mata) follow(dt);
      return;
    }
    if (mode !== 'play') return;
    clock += dt;
    if (surf && enabled) {
      const coast = map === mata ? 0 : clamp((hero.y - 440) / 1890, 0, 1);
      surf.gain.value =
        (0.008 + coast * coast * 0.055) *
        (0.77 - 0.24 * sin(clock * 1.03) + 0.14 * sin(clock * 0.59) ** 2);
      music.volume = 0.16 - 0.12 * coast;
    }
    if (showUntil && clock > showUntil) {
      $('notice').hidden = true;
      showUntil = 0;
    }
    const down = (a, b) => Number(keys.has(a) || keys.has(b));
    let dx = down('ArrowRight', 'KeyD') - down('ArrowLeft', 'KeyA'),
      dy = down('ArrowDown', 'KeyS') - down('ArrowUp', 'KeyW');
    let sprint = keys.has('ShiftLeft') || keys.has('ShiftRight'),
      len = hypot(stick.x, stick.y),
      limit = Infinity;
    if (len > 0.13) {
      dx = stick.x;
      dy = stick.y;
      sprint = len > 0.82;
    }
    if (target && dist(hero, target) < (target.radius ? target.radius - 22 : 51)) {
      interact(target);
      return;
    }
    // Avança pelas curvas sem inserir uma pose de repouso entre dois trechos.
    while (path.length && dist(hero, path[0]) < 0.02) path.shift();
    if (path.length) {
      const p = path[0];
      dx = p.x - hero.x;
      dy = p.y - hero.y;
      limit = hypot(dx, dy);
      sprint = sprint || path.length > 1 || limit > 125;
    }
    let mag = hypot(dx, dy),
      moved = 0;
    if (mag > 0) {
      dx /= mag;
      dy /= mag;
      hero.d = direction(dx, dy);
      const speed = min(limit, (sprint ? 222 : 119) * dt),
        x = hero.x,
        y = hero.y;
      const x1 = x + dx * speed,
        y1 = y + dy * speed;
      if (walkable(x1, y1)) {
        hero.x = x1;
        hero.y = y1;
      } else if (dx && walkable(x1, y)) hero.x = x1;
      else if (dy && walkable(x, y1)) hero.y = y1;
      moved = hypot(hero.x - x, hero.y - y);
      if (path.length && moved < 0.0001) {
        path = [];
        target = null;
      }
    }
    if (moved >= 0.0001) {
      const previous = hero.action ? hero.frame : 0;
      hero.action = sprint ? 2 : 1;
      hero.frame = (previous + (24 * moved) / (sprint ? 128 : 91)) % 24;
      if (previous < 12 !== hero.frame < 12) footfall(dx, dy);
    } else {
      if (hero.action) idle();
      hero.frame = (hero.frame + dt * 8) % 24;
    }
    const nearby = closest(active(), true);
    if (nearby !== near) {
      near = nearby;
      $('act').hidden = !near;
      if (near)
        $('act').querySelector('span').textContent =
          near === camp && !state.fire && state.flint && count() === 3 ? 'Acender fogo' : near.action;
    }

    follow(dt);
    const o = goal()[2],
      marker = $('marker');
    let showMarker = false;
    if (o) {
      const x = ((o.x - cam.x) * innerWidth) / cam.w,
        y = ((o.y - cam.y) * innerHeight) / cam.h;
      const blockedByHUD =
        y < (innerWidth < 680 || innerHeight < 540 ? 112 : 163) && x < (innerWidth < 680 ? 230 : 360);
      if (
        x < 22 ||
        x > innerWidth - 22 ||
        y < 40 ||
        (o.lift && y - (o.lift * innerHeight) / cam.h < 16) ||
        y > innerHeight - 36 ||
        blockedByHUD
      ) {
        const mx = clamp(x, 32, innerWidth - 32),
          my = clamp(
            y,
            min(innerHeight * 0.4, innerWidth < 680 || innerHeight < 540 ? 134 : 184),
            innerHeight - min(147, innerHeight * 0.32),
          );
        showMarker = true;
        marker.style.left = mx + 'px';
        marker.style.top = my + 'px';
        marker.firstElementChild.style.transform =
          'rotate(' + Math.atan2(o.x - hero.x, hero.y - o.y) + 'rad)';
      }
    }
    if (marker.hidden === showMarker) marker.hidden = !showMarker;
  }
  function follow(dt) {
    const tx = clamp(hero.x - cam.w * 0.5, 0, map.width - cam.w);
    // Amplia a vista do rochedo na aproximação e dá espaço à fala na entrada.
    const look =
      map === mata && mode === 'play'
        ? clamp((1580 - hero.x) / 360, 0, 1) * clamp((1160 - hero.y) / 260, 0, 1)
        : 0;
    const anchor = cam.anchor + look * (cam.h * 0.702 - cam.anchor);
    const ty = clamp(hero.y - anchor, 0, map.height - cam.h);
    const k = dt ? 1 - Math.exp(-8.6 * dt) : 1;
    cam.x += (tx - cam.x) * k;
    cam.y += (ty - cam.y) * k;
  }
  function resize() {
    const ratio = innerWidth / innerHeight;
    const h = min(map.width / ratio, ratio < 0.69 ? 952 : ratio >= 1.9 && innerHeight < 540 ? 736 : 804);
    cam = { w: h * ratio, h, anchor: min(442, h * 0.58), x: 0, y: 0 };
    // Um pixel do mapa por pixel do Canvas. O navegador ajusta a superfície à tela.
    // Preserve os detalhes dos rostos em telas verticais, sem ampliar o mapa.
    const filmScale = showingMovie ? min(2, 1600 / cam.w, max(1, 900 / cam.w)) : 1;
    screen.width = round(cam.w * filmScale);
    screen.height = round(cam.h * filmScale);
    follow(0);
    if (images.areia?.width && (mode === 'panel' || showingMovie)) draw();
  }

  window.addEventListener('resize', resize);
  const icons = [];
  function makeIcons() {
    for (let i = 0; i < 6; i++) {
      let canvas = document.createElement('canvas');
      canvas.width = canvas.height = 60;
      canvas.getContext('2d').drawImage(images[cenarioPraia.itens[i]], 0, 0, 60, 60);
      icons.push(canvas);
    }
  }
  function ellipse(x, y, rx, ry, color, r = 0) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, r, 0, TAU);
    ctx.fillStyle = color;
    ctx.fill();
  }
  function glow(x, y, r, rgb, a) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')');
    g.addColorStop(1, 'rgba(' + rgb + ',0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  }

  function fire() {
    const { x, y } = camp,
      t = floor(clock * 16) / 16;
    glow(x, y - 21, 64, '215,121,40', 0.24 + sin(t * 5) * 0.06);
    // Línguas sobrepostas, em degraus de dois pixels.
    const colors = ['#733625', '#b84e21', '#d98734', '#edac5f', '#f8dca0'];
    for (let row = 0; row < 33; row++) {
      const h = row / 33,
        drift = sin(h * 7 - t * 6) * h * 5 + sin(h * 13 - t * 8) * 2;
      for (let j = -12; j <= 12; j++) {
        const dx = j - drift;
        const strength =
          1 -
          h -
          Math.pow(abs(dx) / 10, 1.5) +
          0.16 * sin(h * 9 - t * 7 + j * 0.83) +
          0.15 * sin(j * 1.18 + t * 5 - h * 8);
        if (strength < 0.045) continue;
        ctx.fillStyle = colors[clamp(floor(strength * 5.5), 0, 4)];
        ctx.fillRect(x + j * 2, y - 6 - row * 2, 2.2, 2.2);
      }
    }
    for (let i = 0; i < 10; i++) {
      let p = (i * 0.39 + t * 0.57) % 1;
      ctx.globalAlpha = 1 - p;
      ctx.fillStyle = '#ecaa63';
      ctx.fillRect(x + sin(i * 5 + t * 4) * 12 + p * 27, y - 23 - p * 76, 1.7, 2.8);
    }
    ctx.globalAlpha = 1;
  }
  function drawItem(o) {
    const { x, y, w, icon } = o;
    if (!w || x < cam.x - w || x > cam.x + cam.w + w || y < cam.y - w || y > cam.y + cam.h + w) return;
    const top = y - w * [0.68, 0.65, 0.77, 0.78, 0.72, 0.8][icon];
    ctx.save();
    ellipse(x + 2, y, w * 0.37, w * 0.085, '#6843273e');
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(images[cenarioPraia.itens[icon]], x - w / 2, top, w, w);
    ctx.restore();
    if (o === camp && state.fire && !state.end) fire();
  }
  // Os indicadores seguem os objetos sem emitir luz.
  function hint(o, focus) {
    if (o === near || (o === source && !focus) || (o === trail && !focus)) return;
    const y = o.y - (o.lift || (o.w ? o.w * (o.icon === 0 ? 0.44 : 0.61) : 24)) - 9;
    const x = o.x;
    if (x < cam.x - 6 || x > cam.x + cam.w + 6 || y < cam.y || y > cam.y + cam.h + 6) return;
    if (!focus && ((!o.w && !o.lift) || dist(hero, o) > 420 || o === camp)) return;
    const size = clamp(cam.w / innerWidth, 0.72, 1.6);
    ctx.save();
    ctx.translate(round(x), round(y));
    ctx.scale(size, size);
    ctx.lineWidth = 1.5;
    if (focus) {
      ctx.strokeStyle = '#473728e6';
      ctx.fillStyle = '#faf3dd';
      ctx.beginPath();
      ctx.moveTo(-7, -6);
      ctx.lineTo(0, 2);
      ctx.lineTo(7, -6);
      ctx.lineTo(0, -4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      ellipse(0, 0, 4.5, 4.5, '#34291fc7');
      ellipse(0, 0, 2.65, 2.65, '#e9dfc6');
    }
    ctx.restore();
  }
  const actor = document.createElement('canvas'),
    shade = document.createElement('canvas');
  actor.width = shade.width = 144;
  actor.height = shade.height = 176;
  const pose = actor.getContext('2d'),
    cast = shade.getContext('2d');
  let lastPose = -1;
  function renderHero() {
    const { x, y, d, frame, action } = hero;
    const wet = map === mata ? -30 : y - praia.wetLine(x, clock),
      w = 123,
      h = (w * 176) / 144;
    const src = images[action],
      cell = floor(frame);
    const id = 192 * action + 24 * d + cell;
    if (id !== lastPose) {
      lastPose = id;
      pose.clearRect(0, 0, 144, 176);
      if (tint) pose.filter = palette;
      pose.drawImage(src, cell * 144, d * 176, 144, 176, 0, 0, 144, 176);
      cast.clearRect(0, 0, 144, 176);
      cast.globalCompositeOperation = 'source-over';
      cast.drawImage(actor, 0, 0);
      cast.globalCompositeOperation = 'source-in';
      cast.fillStyle = '#100b0b';
      cast.fillRect(0, 0, 144, 176);
    }
    ellipse(x + 5, y, 24, 6, wet > 0 ? '#1b424858' : '#54372245');
    ellipse(x, y, 15, 4, '#31241b67');
    ctx.save();
    ctx.translate(round(x), round(y));
    ctx.save();
    ctx.globalAlpha = 0.13;
    ctx.transform(0.94, 0, -0.5, 0.26, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(shade, -w / 2, (-h * 160) / 176, w, h);
    ctx.restore();
    ctx.imageSmoothingEnabled = false;
    const sub = clamp(wet * 0.31 + 3, 0, 20);
    ctx.beginPath();
    ctx.rect(-w / 2, -h, w, h + 9 - sub);
    ctx.clip();
    ctx.drawImage(actor, -w / 2, (-h * 160) / 176, w, h);
    ctx.restore();
    if (wet > 0) {
      ctx.strokeStyle = '#deeee4b5';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(x, y + 7 - sub, 17 + 2 * sin(clock * 3), 4, 0, 0, PI);
      ctx.stroke();
    }
  }
  function print(x, y, a, alpha, bare = false) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#69492f';
    ctx.fillRect(-7, -3, 5, 6);
    ctx.fillRect(0, -3, 7, 6);
    if (bare) {
      ctx.fillRect(8, -3, 2, 2);
      ctx.fillRect(8, 0, 2, 2);
    }
    ctx.restore();
  }
  const footprints = [];
  function trailMarks() {
    let n = 0;
    const pts = [
      [1245, 453],
      [1248, 531],
      [1198, 555],
      [1090, 532],
      [986, 500],
      [962, 425],
      [948, 366],
      [887, 338],
      [778, 254],
      [757, 163],
    ].map(([x, y]) => praia.point(x, y));
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1],
        b = pts[i],
        d = dist(a, b),
        dx = (b.x - a.x) / d,
        dy = (b.y - a.y) / d;
      for (let l = 5; l < d; l += 37) {
        const shift = ++n % 2 ? 7 : -7;
        footprints.push([a.x + dx * l + dy * shift, a.y + dy * l - dx * shift, Math.atan2(dy, dx)]);
      }
    }
  }
  function drawBeach(t) {
    const scenery = praia.drawCoast(ctx, cam, t);
    if (
      cam.y + cam.h > praia.spawn.y - 10 &&
      Math.abs(cam.x + cam.w * 0.5 - praia.spawn.x) < cam.w * 0.5 + 140
    )
      praia.strand(ctx, t, state.fire);
    praia.detailsAt(ctx, cam, t);
    if (state.fire)
      for (const [x, y, a] of footprints) {
        if (x >= cam.x - 10 && x <= cam.x + cam.w + 10 && y >= cam.y - 10 && y <= cam.y + cam.h + 10)
          print(x, y, a, 0.4, true);
      }
    for (const s of steps) {
      const age = t - s.t;
      if (age > 9) continue;
      if (s.wet || s.y > praia.wetLine(s.x, t)) {
        s.wet = true;
        if (age < 0.8) {
          ctx.strokeStyle = 'rgba(240,249,232,' + (0.8 - age) + ')';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(s.x, s.y, 6 + age * 27, 2 + age * 8, 0, 0, TAU);
          ctx.stroke();
        }
      } else print(s.x, s.y, s.a, 0.27 * (1 - age / 9));
    }
    return scenery;
  }
  function draw() {
    if (showingMovie) {
      if (shot) palacio.draw(ctx, images, shot, elapsed, speech);
      else desfiladeiro.draw(ctx, images, elapsed, speech);
      if (mode === 'curtain') {
        ctx.save();
        ctx.resetTransform();
        ctx.globalAlpha = min(1, curtain);
        ctx.fillStyle = '#060f16';
        ctx.fillRect(0, 0, screen.width, screen.height);
        ctx.restore();
      }
      return;
    }
    const t = clock;
    ctx.setTransform(1, 0, 0, 1, -round(cam.x), -round(cam.y));
    const scenery = map === praia ? drawBeach(t) : mata.draw(ctx, cam, t);
    if (path.length) {
      const { x, y } = path.at(-1);
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#fcf6daf0';
      ctx.beginPath();
      ctx.ellipse(x, y, 13, 6, 0, 0, TAU);
      ctx.stroke();
    }
    const interactions = active(),
      objects = map === praia ? interactions.slice() : [],
      focus = goal()[2];
    if (map === praia && state.flint) objects.push(bag);
    if (map === praia && count() >= 3) objects.push(...woodLeft());
    objects.push(hero, ...scenery);
    objects.sort((a, b) => a.y - b.y);
    for (const o of objects) {
      if (o === hero) renderHero();
      else if (o.sprite) praia.drawObject(ctx, o, hero, t);
      else drawItem(o);
    }
    map.weather(ctx, cam, t);
    if (map === praia && state.fire) {
      ctx.fillStyle = '#71695814';
      ctx.fillRect(cam.x, cam.y, cam.w, cam.h);
    }
    for (const o of interactions) hint(o, o === focus);
  }

  let lastStoryFrame = -Infinity;
  function loop(time) {
    // Apenas a exploração precisa de passos curtos para calcular colisões.
    // A câmera, as poses e o áudio da cena usam o tempo real entre quadros.
    const delta = oldTime ? max(0, (time - oldTime) / 1000) : 0;
    const dt = showingMovie ? delta : min(0.055, delta);
    oldTime = time;
    uiTime += dt;
    tick(dt);
    if ((mode === 'story' || mode === 'choice') && showingMovie) {
      if (time - lastStoryFrame >= 32 && !document.hidden) {
        draw();
        lastStoryFrame = time;
      }
    } else if (
      mode === 'play' ||
      mode === 'film' ||
      mode === 'curtain' ||
      mode === 'night' ||
      mode === 'story'
    )
      draw();
    const preview = $('sample');
    if (preview) {
      const b = preview.getContext('2d');
      b.clearRect(0, 0, 144, 176);
      b.beginPath();
      b.ellipse(72, 160, 29, 6, 0, 0, TAU);
      b.fillStyle = '#03141e90';
      b.fill();
      const f = floor(uiTime * [8, 31.4, 41.6][previewMode]) % 24;
      b.drawImage(images[previewMode], f * 144, previewDir * 176, 144, 176, 0, 0, 144, 176);
    }
    requestAnimationFrame(loop);
  }
  Promise.all([
    ...cenarioPraia.arquivos.map((name) => load(name, 'praia/' + name + '.png')),
    ...acts.map((name, i) => load(i, name.toLowerCase() + '.png')),
  ])
    .then(async () => {
      praia.prepare(images, ctx, [...wood, bag, camp, bottle, plume, trail, source, praia.spawn]);
      makeIcons();
      trailMarks();
      await restore();
      resize();
      transition('play');
      $('loading').hidden = true;
      draw();
      if (previewPalace) {
        loadPalace();
        show('palacePreview');
      } else if (previewCave && params.get('cena') === '1') {
        loadMovie();
        show('cavePreview');
      }
      requestAnimationFrame(loop);
    })
    .catch((err) => {
      console.error(err);
      $('loading').textContent = 'Não foi possível carregar a ilha. Recarregue a página.';
    });
})();
