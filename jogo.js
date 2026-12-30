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
  const load = (id, src) =>
    new Promise((done, fail) => {
      const img = (images[id] = new Image());
      img.onload = done;
      img.onerror = fail;
      img.src = 'assets/' + src;
    });
  const storageKey = 'mare.exilio.demo.1',
    initial = () => ({
      wood: [],
      flint: false,
      fire: false,
      note: false,
      plume: false,
      end: false,
      water: false,
    });
  let state = initial(),
    hero = { x: 641, y: 546, d: 1, action: 0, frame: 0 },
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
  const steps = [],
    specks = [];
  const idle = () => {
    hero.action = 0;
    hero.frame = 0;
  };
  const count = () => state.wood.length;
  const wood = [
    { x: 430, y: 431 },
    { x: 921, y: 640 },
    { x: 1017, y: 371 },
  ].map((obj, i) => ({ ...obj, id: 'lenha' + i, icon: 0, w: 65, action: 'Pegar lenha', index: i }));
  const chest = { x: 265, y: 557, id: 'bau', icon: 5, w: 81, action: 'Abrir baú' };
  const camp = { x: 764, y: 487, id: 'fogo', icon: 1, w: 98, action: 'Fogueira' };
  const bottle = { x: 554, y: 711, id: 'carta', icon: 2, w: 49, action: 'Ler carta' };
  const plume = { x: 970, y: 433, id: 'pena', icon: 3, w: 61, action: 'Pegar pena' };
  const arch = { x: 1168, y: 235, id: 'arco', action: 'Examinar arco', radius: 96 };
  const source = { x: 315, y: 265, id: 'fonte', action: 'Beber água', radius: 84 };
  const woodLeft = () => wood.filter((w) => !state.wood.includes(w.index));
  function active() {
    return [
      ...woodLeft(),
      ...(state.flint ? [] : [chest]),
      ...(state.note ? [] : [bottle]),
      camp,
      arch,
      source,
      ...(state.fire && !state.plume ? [plume] : []),
    ];
  }
  function goal() {
    if (count() < 3)
      return [
        'Recolha lenha na praia',
        count() + ' / 3',
        woodLeft().sort((a, b) => dist(a, hero) - dist(b, hero))[0],
      ];
    if (!state.flint) return ['Procure o baú do naufrágio', '', chest];
    if (!state.fire) return ['Acenda a fogueira', '', camp];
    if (!state.plume) return ['Siga o brilho azul', '', plume];
    if (!state.end) return ['Investigue o arco élfico', '', arch];
    return ['Enseada explorada', '', null];
  }
  function updateHUD() {
    const [label, n] = goal();
    $('goal').textContent = label;
    $('count').textContent = n;
    $('when').textContent = state.fire ? 'Dia 3 · Alvorada' : 'Dia 1 · Manhã';
  }
  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify({ ...state, x: hero.x, y: hero.y, d: hero.d }));
    } catch {}
  }
  function restore() {
    try {
      const s = JSON.parse(localStorage.getItem(storageKey));
      if (
        s &&
        Array.isArray(s.wood) &&
        walkable(s.x, s.y) &&
        Number.isInteger(s.d) &&
        s.d >= 0 &&
        s.d < 8
      ) {
        Object.assign(state, s);
        Object.assign(hero, { x: s.x, y: s.y, d: s.d });
      }
    } catch {}
    updateHUD();
  }
  function notice(msg) {
    $('notice').textContent = msg;
    $('notice').hidden = false;
    showUntil = clock + 2.15;
  }
  const music = new Audio('assets/mare.mp3');
  music.loop = true;
  music.volume = 0.42;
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
    } else music.pause();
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
  // A costa e a vegetação têm contornos independentes do desenho dos sprites.
  const forest = [
    [80, 350],
    [205, 312],
    [300, 279],
    [420, 306],
    [535, 265],
    [620, 282],
    [750, 337],
    [896, 282],
    [996, 298],
    [1096, 284],
    [1121, 263],
    [1127, 203],
    [1210, 203],
    [1226, 268],
    [1263, 310],
    [1380, 350],
    [1430, 440],
  ];
  const tide = [
    [80, 671],
    [151, 654],
    [262, 682],
    [345, 710],
    [417, 697],
    [541, 758],
    [694, 741],
    [817, 783],
    [926, 770],
    [1000, 800],
    [1108, 743],
    [1220, 749],
    [1360, 684],
    [1430, 680],
  ];
  function at(line, x) {
    for (let i = 1; i < line.length; i++) {
      let a = line[i - 1],
        b = line[i];
      if (x <= b[0]) return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]);
    }
    return line.at(-1)[1];
  }
  function walkable(x, y) {
    if (!(x > 110 && x < 1410 && y >= at(forest, x) && y <= at(tide, x) + 17)) return false;
    if (
      (x < 204 && y < 618) ||
      (x < 251 && y > 404 && y < 544) ||
      (x < 272 && y > 469 && y < 501) ||
      (x < 142 && y < 642)
    )
      return false;
    if ((x > 1350 && y > 505 && y < 604) || (x > 1389 && y > 404 && y < 516)) return false;
    if (((x - camp.x) / 44) ** 2 + ((y - camp.y) / 22) ** 2 < 1) return false;
    if (((x - chest.x) / 35) ** 2 + ((y - chest.y) / 20) ** 2 < 1) return false;
    return true;
  }
  function clearPath(a, b) {
    const steps = Math.ceil(dist(a, b) / 6);
    for (let n = 1; n <= steps; n++)
      if (!walkable(a.x + ((b.x - a.x) * n) / steps, a.y + ((b.y - a.y) * n) / steps)) return false;
    return true;
  }
  // Caminho por toque. O ponto mais próximo acessível permite tocar nos próprios objetos.
  function navigate(x, y, obj = null) {
    if (mode !== 'play') return;
    path = [];
    target = obj;
    const dest = { x, y };
    if (walkable(x, y) && clearPath(hero, dest)) {
      path = [dest];
      return;
    }
    const queue = [{ x: hero.x, y: hero.y }],
      visited = new Set([0]);
    let best = queue[0],
      delta = dist(best, dest);
    for (let i = 0; i < queue.length && delta > 8; i++) {
      const a = queue[i];
      for (const [dx, dy] of [
        [0, -1],
        [1, 0],
        [0, 1],
        [-1, 0],
        [1, 1],
        [-1, 1],
        [-1, -1],
        [1, -1],
      ]) {
        const q = { x: a.x + dx * 15, y: a.y + dy * 15, from: a },
          key = round(q.x - hero.x) + round(q.y - hero.y) * 3000;
        if (visited.has(key) || !walkable(q.x, q.y)) continue;
        visited.add(key);
        queue.push(q);
        const r = dist(q, dest);
        if (r < delta) {
          delta = r;
          best = q;
        }
      }
    }
    while (best.from) {
      path.unshift(best);
      let next = best.from;
      while (next.from && clearPath(best, next.from)) next = next.from;
      best = next;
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
    $('story').hidden = mode !== 'story';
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
    const [person, phrase] = story.shift();
    $('speakerName').textContent = person;
    $('phrase').textContent = phrase;
    $('face').hidden = person !== 'Exilado';
    $('next').textContent = story.length ? 'Continuar  ▸' : 'Fechar  ◆';
  }
  function burst(x, y, blue = false) {
    for (let i = 0; i < 15; i++) {
      const angle = Math.random() * TAU,
        speed = 15 + Math.random() * 55;
      specks.push({ x, y, vx: cos(angle) * speed, vy: sin(angle) * speed - 49, age: 0, blue });
    }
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
    if (o.index !== undefined) {
      if (state.wood.includes(o.index)) return;
      state.wood.push(o.index);
      notice('Lenha seca  ·  ' + count() + ' / 3');
      burst(o.x, o.y);
      effect();
    } else
      switch (o.id) {
        case 'bau':
          state.flint = true;
          burst(o.x, o.y);
          effect(540);
          say([
            [
              'Exilado',
              'Uma pederneira. Tiraram até meu nome da lista da tripulação, mas esqueceram de esvaziar o baú.',
            ],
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
              'Água doce. E aqui, na pedra… marcas de um balde. Alguém vem buscar água nesta queda.',
            ],
          ]);
          break;
        case 'fogo':
          if (state.fire) {
            say([['Exilado', 'Ainda há brasa. Durante a noite, alguém empilhou mais lenha aqui.']]);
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
                  : 'Falta uma faísca. Talvez tenha sobrado alguma coisa no baú perto do barco.',
              ],
            ]);
            break;
          }
          state.fire = true;
          effect(170, 0.6);
          burst(o.x, o.y - 16);
          say([['Exilado', 'Agora tenho fogo. Se algum navio passar, vai ver a fumaça.']], () => {
            sceneTime = 0;
            transition('night');
          });
          break;
        case 'pena':
          state.plume = true;
          burst(o.x, o.y, true);
          effect(1080, 0.65);
          say([
            ['Exilado', 'Isto não é uma pena de ave. O fio de ouro está quente.'],
            ['Exilado', 'O mesmo desenho do arco entre as árvores.'],
          ]);
          break;
        case 'arco':
          if (state.end) {
            say([
              [
                'Além do arco',
                'As vozes seguem pela mata. O caminho da aldeia fica para o próximo capítulo.',
              ],
            ]);
            break;
          }
          if (!state.plume) {
            say([
              [
                'Exilado',
                state.fire
                  ? 'O canto vem daqui. O brilho na areia parece responder a ele.'
                  : 'Degraus sem musgo. Alguém cuida deste lugar. Preciso garantir abrigo antes de entrar.',
              ],
            ]);
            break;
          }
          state.end = true;
          burst(o.x, o.y - 60, true);
          effect(950, 1);
          say(
            [
              [
                'Além do arco',
                'O ouro da pena vibra na sua mão. Entre as raízes, uma arqueira de orelhas pontudas baixa o arco.',
              ],
              [
                'Sentinela élfica',
                'Você também ouviu o canto? É o aviso das vigias. Ela encontrou nossa aldeia.',
              ],
              ['Sentinela élfica', 'Se quiser viver, apague aquela fogueira e venha comigo.'],
            ],
            () => show('end'),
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
    panel.close();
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
      btn('Continuar', resume, 'primary');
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
      words('O progresso desta partida será apagado neste navegador.');
      btn('Manter partida', resume, 'primary');
      btn('Recomeçar na praia', () => {
        state = initial();
        Object.assign(hero, { x: 641, y: 546, d: 1 });
        steps.length = specks.length = 0;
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
        'Toque no chão para ir até lá ou em um objeto para examiná-lo. Arraste o direcional até a borda para correr. A estrela dourada na borda da tela leva ao próximo objetivo.',
      );
      words(
        'J abre o diário, P mostra os movimentos, M alterna o som e Esc pausa. O progresso é salvo neste navegador quando disponível.',
      );
      btn('Voltar', () => show('menu'), 'primary');
    } else if (view === 'journal') {
      top('Diário do exilado', $('when').textContent);
      words(
        state.end
          ? 'Havia uma aldeia além do arco. E alguém à caça das elfas.'
          : state.fire
            ? 'Na terceira manhã ouvi um canto. Entre a fogueira e as ruínas, algo azul flutua sobre a areia.'
            : 'Me deixaram nesta ilha para morrer. Antes de escurecer, preciso juntar três feixes de lenha e achar uma pederneira no naufrágio.',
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
      } else item(4, 'Pederneira  ·  Fogueira acesa');
      if (state.note) item(2, 'Ordem de exílio');
      if (state.plume) item(3, 'Pena élfica');
      if (state.water) words('Encontrei água doce na cachoeira.');
      if (state.note) words('“Se ouvir alguém cantando, apague o fogo.”');
      words(goal()[0], 'objective');
      btn('Voltar à praia', resume, 'primary');
    } else if (view === 'preview') {
      top('O exilado', '22 anos · Humano');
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
      btn('Voltar à praia', resume, 'primary');
    } else if (view === 'end') {
      top('Além do arco', 'Fim da demonstração');
      words(
        'No terceiro dia de exílio, encontrei a primeira habitante da ilha. Quem será que as elfas tanto temem?',
      );
      if (!state.note) words('Ainda há uma garrafa com uma carta na beira do mar.');
      btn('Continuar explorando', resume, 'primary');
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
    if (o) navigate(o.x, o.y, o);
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
    if (document.hidden) {
      music.pause();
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
        hypot(x - o.x, y - o.y + 12) < (o.radius || 48) || (o === arch && abs(x - o.x) < 92 && y < 230),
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
    let f = hero.frame < 12 ? -1 : 1;
    steps.push({
      x: hero.x + dy * f * 6,
      y: hero.y - dx * f * 4,
      t: clock,
      a: Math.atan2(dy, dx),
      wet: hero.y > at(tide, hero.x) - 17,
    });
    if (steps.length > 30) steps.shift();
    effect(100 + 25 * Math.random(), 0.09, 0.042);
  }
  function tick(dt) {
    if (mode === 'night') {
      clock += dt;
      sceneTime += dt;
      if (sceneTime > 3)
        say([
          ['Exilado', 'Duas noites e nem uma vela no horizonte. Mas hoje acordei com alguém cantando.'],
          ['Exilado', 'Tem alguma coisa brilhando entre a fogueira e o arco.'],
        ]);
      return;
    }
    if (mode === 'story') {
      clock += dt;
      return;
    }
    if (mode !== 'play') return;
    clock += dt;
    if (surf) surf.gain.value = 0.033 + 0.019 * sin(clock * 1.05) + 0.014 * sin(clock * 0.48) ** 2;
    if (clock > showUntil) $('notice').hidden = true;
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
    if (path.length) {
      const p = path[0];
      dx = p.x - hero.x;
      dy = p.y - hero.y;
      limit = hypot(dx, dy);
      if (limit < 3) {
        path.shift();
        dx = dy = 0;
      }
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
      if (walkable(x + dx * speed, y)) hero.x += dx * speed;
      if (walkable(hero.x, y + dy * speed)) hero.y += dy * speed;
      moved = hypot(hero.x - x, hero.y - y);
      if (path.length && moved === 0) {
        path = [];
        target = null;
      }
    }
    if (moved > 0.02) {
      const previous = hero.action ? hero.frame : 0;
      hero.action = sprint ? 2 : 1;
      hero.frame = (previous + (24 * moved) / (sprint ? 128 : 91)) % 24;
      if (previous < 12 !== hero.frame < 12) footfall(dx, dy);
    } else {
      if (hero.action) idle();
      hero.frame = (hero.frame + dt * 8) % 24;
    }
    const nearby = active()
      .filter((o) => dist(hero, o) < (o.radius || 76))
      .sort((a, b) => dist(a, hero) - dist(b, hero))[0];
    if (nearby !== near) {
      near = nearby;
      $('act').hidden = !near;
      if (near)
        $('act').querySelector('span').textContent =
          near === camp && !state.fire && state.flint && count() === 3 ? 'Acender fogo' : near.action;
    }
    for (let i = specks.length - 1; i >= 0; i--) {
      let p = specks[i];
      p.age += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += dt * 94;
      if (p.age > 0.8) specks.splice(i, 1);
    }
    follow(dt);
    const o = goal()[2],
      marker = $('marker');
    marker.hidden = true;
    if (o) {
      let x = ((o.x - cam.x) * innerWidth) / cam.w,
        y = ((o.y - cam.y) * innerHeight) / cam.h;
      if (x < 18 || x > innerWidth - 18 || y < 24 || y > innerHeight - 27) {
        marker.hidden = false;
        const mx = clamp(x, 30, innerWidth - 30),
          my = clamp(y, min(156, innerHeight * 0.39), innerHeight - min(158, innerHeight * 0.35));
        marker.style.left = mx + 'px';
        marker.style.top = my + 'px';
        marker.lastElementChild.style.transform =
          'rotate(' + Math.atan2(x - mx, my - y) + 'rad) translateY(-24px)';
      }
    }
  }
  function follow(dt) {
    const tx = clamp(hero.x - cam.w * 0.48, 0, 1536 - cam.w),
      ty = clamp(hero.y - cam.h * 0.55, 0, 1024 - cam.h);
    const k = dt ? 1 - Math.exp(-7.6 * dt) : 1;
    cam.x += (tx - cam.x) * k;
    cam.y += (ty - cam.y) * k;
  }
  function resize() {
    const ratio = innerWidth / innerHeight;
    const mobileLandscape = matchMedia('(pointer:coarse)').matches && innerHeight < 540 && ratio > 1.4;
    const h = min(984, 1536 / ratio, mobileLandscape ? 618 : ratio > 1.25 ? 804 : 875);
    cam = { w: h * ratio, h, x: 0, y: 0 };
    // Mais espaço vertical para os controles em telefones.
    if (ratio < 0.68) {
      cam.h = 980;
      cam.w = 980 * ratio;
    }
    const dpr = min(devicePixelRatio || 1, 2, 2304 / innerWidth, 1800 / innerHeight);
    screen.width = round(innerWidth * dpr);
    screen.height = round(innerHeight * dpr);
    follow(0);
  }
  window.addEventListener('resize', resize);
  const icons = [];
  function makeIcons() {
    for (let i = 0; i < 6; i++) {
      let canvas = document.createElement('canvas');
      canvas.width = canvas.height = 128;
      canvas
        .getContext('2d')
        .drawImage(images.items, (i % 3) * 160, floor(i / 3) * 160, 160, 160, 0, 0, 128, 128);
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
  function star(x, y, size, color) {
    if (size < 0.6) return;
    x = round(x);
    y = round(y);
    ctx.fillStyle = color;
    ctx.fillRect(x - 1, y - size, 2, size * 2);
    ctx.fillRect(x - size * 0.8, y - 1, size * 1.6, 2);
    if (size > 5) {
      ctx.fillRect(x - 2, y - 3, 4, 6);
      ctx.fillRect(x - 3, y - 2, 6, 4);
    }
  }
  function sea() {
    // Distorção restrita às cristas das ondas e à água abaixo de cada trecho de praia.
    const t = clock;
    ctx.drawImage(images.map, 0, 0);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, 613);
    for (const [x, y] of tide) ctx.lineTo(x, y - 47);
    ctx.lineTo(1536, 618);
    ctx.lineTo(1536, 1024);
    ctx.lineTo(0, 1024);
    ctx.closePath();
    ctx.clip();

    for (let j = 0; j < 1536; j += 32) {
      if (j < cam.x - 46 || j > cam.x + cam.w + 46) continue;
      const wave = sin(t * 1.5 + j * 0.011) * 5 + cos(t * 0.89 - j * 0.019) * 2;
      const top = at(tide, j) - 58;
      ctx.drawImage(images.map, j, top, 32, 150, j, top, 32, 150 + wave);
      ctx.drawImage(
        images.map,
        j,
        top + 150,
        32,
        1024 - top - 150,
        j,
        top + 149 + wave,
        32,
        1025 - top - 149 - wave,
      );
    }
    ctx.restore();
    for (let i = 0; i < 75; i++) {
      const x = (i * 239.19) % 1536,
        y = at(tide, x) + 22 + ((i * 67.053) % 225);
      const p = max(0, sin(i * 83 + t * 2.4)) ** 9;
      if (p > 0.04) {
        ctx.globalAlpha = p;
        star(x, y + 3 * sin(t + i), 2 + p * (3 + (i % 6)), '#ffffe3');
      }
    }
    ctx.globalAlpha = 1;
    for (let i = 0; i < 25; i++) {
      const p = (i * 0.219 + t * 0.98) % 1;
      ctx.fillStyle = 'rgba(214,255,255,' + (0.25 + sin(p * PI) * 0.5) + ')';
      ctx.fillRect(311 + ((i * 7) % 22) + 3 * sin(t * 3 + i) - p * 12, 157 + p * 87, 1.5, 4 + (i % 9));
    }
  }
  function fire() {
    const { x, y } = camp,
      t = floor(clock * 16) / 16;
    glow(x, y - 26, 85, '255,150,29', 0.53 + sin(t * 5) * 0.09);
    // Línguas sobrepostas, em degraus de dois pixels.
    const colors = ['#a03c2c', '#f15b21', '#ff9d16', '#ffe152', '#fff5af'];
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
      star(x + sin(i * 5 + t * 4) * 15 + p * 23, y - 24 - p * 92, 2, '#fff29e');
    }
    ctx.globalAlpha = 1;
  }
  function drawItem(o) {
    const t = clock,
      { x, y, w, icon } = o,
      bob = o === plume ? 5 * sin(t * 3) - 5 : o === bottle ? 2 * sin(t * 1.6) : 0;
    if (o === arch || o === source) return;
    ellipse(x + 3, y + 2, w * 0.4, w * 0.12, '#683a2344');
    ellipse(x, y + 2, w * 0.31, w * 0.09, '#66263241');
    if (o === plume) glow(x, y - 24, 58, '74,255,255', 0.75);
    ctx.drawImage(
      images.items,
      (icon % 3) * 160,
      floor(icon / 3) * 160,
      160,
      160,
      x - w / 2,
      y - w * (icon === 0 ? 0.68 : icon === 1 ? 0.61 : 0.81) + bob,
      w,
      w,
    );
    if (o === chest && state.flint) return;
    if (o === camp && state.fire) {
      fire();
      return;
    }
    if (o === camp && (!state.flint || count() < 3)) return;
    const sy = y - w * 0.8 - 6 + 3 * sin(t * 2 + x),
      size = 7 + sin(t * 3 + x) * 2;
    glow(x, sy, 20, '255,192,51', 0.78);
    star(x, sy, size + 2, '#be7439');
    star(x, sy, size, '#fffde0');
    star(x + 10, sy - 9, 2.5 + sin(t * 4), '#fffcd4');
  }
  function renderHero() {
    let { x, y, d, frame, action } = hero;
    const wet = y >= at(tide, x) - 7;
    const w = 123,
      h = (w * 176) / 144;
    ellipse(x + 9, y - 1, 26, 8, wet ? '#00536145' : '#85483138', -0.12);
    ellipse(x + 1, y, 17, 5, '#4b2a2963');
    ctx.save();
    ctx.translate(round(x), round(y));
    const src = images[action],
      cell = floor(frame);
    ctx.globalAlpha = 0.16;
    ctx.save();
    ctx.transform(0.92, 0, -0.64, 0.4, 0, 0);
    ctx.filter = 'brightness(0.15)';
    ctx.drawImage(src, cell * 144, d * 176, 144, 176, -w / 2, (-h * 160) / 176, w, h);
    ctx.restore();
    ctx.globalAlpha = 1;
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(src, cell * 144, d * 176, 144, 176, -w / 2, (-h * 160) / 176, w, h);
    if (wet) {
      ellipse(0, 2, 19, 4, '#edffff9c');
      ellipse(1, 2, 16, 2, '#57c6cc80');
      star(12 * sin(clock * 4), -2, 3, '#fff');
    }
    ctx.restore();
  }
  function magic() {
    const t = clock;
    glow(1167, 46, 48, '55,255,241', 0.3 + 0.21 * sin(t * 3));
    if (state.fire) {
      glow(1169, 171, 123, '46,246,243', 0.24 + 0.12 * sin(t * 2));
      for (let i = 0; i < 33; i++) {
        let p = (t * 0.29 + i * 0.061) % 1;
        star(1168 + sin(i * 11 + t) * 60, 245 - 160 * p, 3.6 * sin(p * PI), '#b7ffff');
      }
    }
    for (let i = 0; i < 6; i++) {
      const p = i * 51.45 + t * 0.72,
        x = [353, 470, 1097, 1203, 1315, 811][i] + sin(p) * 41,
        y = [321, 294, 328, 312, 432, 352][i] + sin(p * 2) * 19 + cos(p * 0.76) * 23;
      let w = abs(sin(p * 12)) * 4 + 0.25;
      for (let s of [-1, 1]) {
        ellipse(x + s * w * 0.7, y, w * 0.8, 4, '#104363', s * 0.5);
        ellipse(x + s * w * 0.8, y - 1, w * 0.62, 3, '#46edff', s * 0.5);
      }
    }
    for (let i = 0; i < 65; i++) {
      const p = (t * 0.075 + i * 0.1111) % 1,
        x = (i * 91.338 + p * 245 + sin(t + i) * 24) % 1536,
        y = 85 + 465 * p + 97 * sin(i * 34) + sin(i + t * 2) * 6;
      ctx.globalAlpha = sin(p * PI) * 0.86;
      ellipse(x, y, 1 + abs(2.5 * sin(t * 2 + i)), 1.8, i % 3 ? '#ffc6ec' : '#fff9d8', t + i);
    }
    ctx.globalAlpha = 1;
    for (const p of specks) {
      star(p.x, p.y, 4 - p.age * 5, p.blue ? '#5cfff6' : '#fffbdb');
    }
  }
  function draw() {
    const t = clock;
    ctx.setTransform(screen.width / cam.w, 0, 0, screen.height / cam.h, 0, 0);
    ctx.translate(-cam.x, -cam.y);
    sea();
    for (const s of steps) {
      const age = t - s.t;
      if (age > 6) continue;
      if (s.wet) {
        if (age < 0.8) {
          ctx.strokeStyle = 'rgba(255,255,255,' + (0.9 - age) + ')';
          ctx.beginPath();
          ctx.ellipse(s.x, s.y, 6 + age * 26, 2 + age * 8, 0, 0, TAU);
          ctx.stroke();
        }
      } else {
        ctx.globalAlpha = 0.28 * (1 - age / 6);
        ellipse(s.x, s.y, 5, 2.4, '#9d5331', s.a);
        ellipse(s.x - 7 * cos(s.a), s.y - 7 * sin(s.a), 1.6, 2.3, '#9d5331', s.a);
      }
    }
    ctx.globalAlpha = 1;
    if (path.length) {
      let { x, y } = path.at(-1);
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#fffbe6';
      ctx.beginPath();
      ctx.ellipse(x, y, 13, 6, 0, 0, TAU);
      ctx.stroke();
      star(x, y, 5, '#fff');
    }
    const objects = active();
    if (state.flint) objects.push(chest);
    objects.push(hero);
    objects.sort((a, b) => a.y - b.y);
    for (const o of objects) {
      if (o === hero) renderHero();
      else drawItem(o);
    }
    if (state.fire) {
      ctx.fillStyle = '#5a439515';
      ctx.fillRect(0, 0, 1536, 1024);
      glow(227, 0, 930, '255,185,121', 0.22);
    }
    magic();
  }
  function loop(time) {
    const dt = min(0.055, (time - oldTime) / 1000);
    oldTime = time;
    uiTime += dt;
    tick(dt);
    if (mode === 'play' || mode === 'night' || mode === 'story') draw();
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
    load('map', 'enseada.webp'),
    load('items', 'itens.png'),
    ...acts.map((name, i) => load(i, name.toLowerCase() + '.png')),
  ])
    .then(() => {
      makeIcons();
      restore();
      resize();
      transition('play');
      $('loading').hidden = true;
      draw();
      requestAnimationFrame(loop);
    })
    .catch((err) => {
      console.error(err);
      $('loading').textContent = 'Não foi possível carregar a ilha. Recarregue a página.';
    });
})();
