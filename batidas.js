// Duas batidas • o diário e as falas leem as mesmas marcas da partida.
const batidas = (() => {
  function status(state) {
    const has = (id) => state.examined.includes('poste.' + id);
    const cord = has('corda'),
      peg = has('pino');
    const ready = cord && peg,
      fixed = has('preso'),
      done = has('sinal');
    const active = has('pedido') && !done;
    const action = fixed ? 'Dar duas batidas' : ready ? 'Prender a cortina' : 'Examinar o poste';
    const hint = ready
      ? state.area === 'dormitorio'
        ? action
        : 'Volte aos dormitórios'
      : state.area !== 'comum'
        ? 'Vá ao salão comunitário'
        : cord
          ? 'Peça o pino à Ione'
          : peg
            ? 'Peça a corda à Brina'
            : 'Fale com Brina e Ione';
    return { active, cord, peg, ready, fixed, done, action, hint };
  }

  function request(id, state) {
    const s = status(state);
    if (s.done || s.fixed) return;
    if (id === 'zelia' && !s.active)
      return {
        id: 'poste.pedido',
        label: 'Quer ajuda com a cortina?',
        lines: [
          [
            'Zélia',
            state.examined.includes('zelia.oculos')
              ? 'Chega mais perto. De óculos, por favor. Tá vendo a ponta do pino que quebrou?'
              : 'Seu nó ficou ótimo. O problema é o pino. Olha a rachadura, bem aqui.',
          ],
          ['Exilado', 'Se alguém puxar o pano, cai tudo de novo.'],
          ['Zélia', 'Pega um pino com a Ione e uma corda com a Brina? As duas estão no salão.'],
          ['Zélia', 'E não precisa contar como a gente descobriu isso.'],
        ],
      };
    if (!s.active) return;
    if (id === 'brina' && !s.cord)
      return {
        id: 'poste.corda',
        label: 'Vim buscar a corda da Zélia.',
        lines: [
          ['Brina', 'Pisa nessa ponta pra mim? Só falta apertar a trança.'],
          ['Exilado', 'Ué, e os outros vinte e nove nós?'],
          ['Brina', 'Você tá pisando neles. Toma, deixei uma alça pra quem vem de fora.'],
          ['Exilado', 'Uma alça?'],
          ['Brina', 'Pra bater antes de entrar. Foi uma ideia que me ocorreu hoje de manhã.'],
        ],
      };
    if (id === 'ione' && !s.peg)
      return {
        id: 'poste.pino',
        label: 'Tem um pino pro poste da Zélia?',
        lines: [
          ['Ione', 'Outro? Me dá a mão.'],
          ['Exilado', 'Por que tá medindo meu dedo?'],
          ['Ione', 'Pra fazer o pino da grossura certa. Esse aqui serve.'],
          [
            'Ione',
            s.cord
              ? 'Passa a alça da Brina por esse furo. Quando puxar, a madeira bate no poste.'
              : 'Pede pra Brina deixar uma alça na corda. Passa pelo furo e você ganha um batedor.',
          ],
        ],
      };
  }

  function greeting(id, state) {
    const s = status(state);
    if (id === 'brina' && s.cord)
      return s.done ? 'Três batidas? Ela me jurou que só ia dar duas.' : 'E aí, ficou comprida o bastante?';
    if (id === 'ione' && s.peg)
      return s.done ? 'Ouvi daqui. Madeira boa, hein?' : 'Lembra de deixar o pino um pouco solto pra bater.';
    if (id !== 'zelia') return;
    if (s.done) return 'Entra. Já reconheço sua batida.';
    if (s.fixed) return 'Vamos testar? Puxa a alça duas vezes.';
    if (s.ready) return 'Você trouxe tudo! Vem, eu seguro o pano. Prende a corda no poste aqui do lado.';
    if (s.active)
      return s.peg
        ? 'Só falta a corda da Brina.'
        : s.cord
          ? 'A Ione tem um pino que serve.'
          : 'Brina e Ione estão no salão. Espero que ainda não tenham se falado.';
  }

  function journal(s) {
    if (s.done) return 'A cortina ficou de pé. Duas batidas pra pedir licença. A Zélia respondeu com três.';
    if (s.fixed) return 'Falta testar o batedor. Vou puxar a alça duas vezes no poste ao lado da Zélia.';
    if (s.ready) return 'Tenho a corda e o pino. Já posso prender o pano no poste ao lado da Zélia.';
    if (s.cord) return 'Brina me deu a corda. Falta buscar o pino com Ione, à esquerda do salão.';
    if (s.peg) return 'Ione me deu um pino de madeira. Falta a corda da Brina, à direita do salão.';
    if (s.active)
      return 'Preciso de um pino da Ione e de uma corda da Brina. As duas estão no salão comunitário.';
    return 'O pano da Zélia mal se sustenta. Posso oferecer ajuda a ela nos dormitórios.';
  }

  function post(state, say, remember) {
    const s = status(state);
    if (!s.ready) {
      return say([
        ['Exilado', s.active ? journal(s) : 'O pino rachou bem no meio. Será que a Zélia viu isso?'],
      ]);
    }
    say(
      [
        ['Exilado', 'Segura desse lado. A corda passa por aqui… e o pino entra assim.'],
        ['Zélia', 'Pode soltar.'],
        ['Exilado', 'Ficou de pé!'],
        ['Zélia', 'Agora puxa a alça duas vezes. Quero ver se dá pra ouvir do outro lado.'],
      ],
      () => remember('poste.preso'),
    );
  }

  // A sequência é curta e também pode ser acompanhada sem som pelo movimento do pino.
  const beats = [0.12, 0.41, 1.15, 1.43, 1.71];
  function tick(time, dt, effect) {
    for (const at of beats) {
      if (time < at || time - dt >= at) continue;
      const strength = at < 1 ? 1 : 0.72;
      effect(182, 0.14, 0.13 * strength);
      effect(497, 0.057, 0.068 * strength);
      effect(1241, 0.029, 0.033 * strength);
    }
    return time >= 2.1;
  }
  function reply(state, say, save) {
    if (status(state).done) {
      return say([['Zélia', 'Você vai ficar aí puxando a cordinha ou vai entrar?']]);
    }
    say(
      [
        ['Exilado', 'Eu bati duas vezes. Você respondeu com três.'],
        [
          'Zélia',
          state.examined.includes('zelia.oculos')
            ? 'É. Agora vem cá. Quero ver de novo como você fica sem os óculos.'
            : 'É. Dessa vez é pra você entrar e fechar a cortina.',
        ],
        ['Exilado', 'E se a cortina cair de novo?'],
        ['Zélia', 'Aí eu já sei quem chamar.'],
      ],
      () => {
        state.examined.push('poste.sinal');
        save();
      },
    );
  }

  // A alça gira no encaixe do poste da arte original. O impacto se dissipa entre as batidas.
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const loops = new Path2D('M-10 0 Q4 6 20 -1 M-10 5 Q3 12 19 4 M-10 10 Q5 17 20 9');
  const pin = new Path2D('M-21 45 L3 48 M-12 0 L9 3');
  const rope = new Path2D('M0 1 Q-12 29 -10 52 C-35 83 4 92 -10 52');
  function draw(g, scale, elapsed) {
    let sway = 0,
      pulse = 0;
    if (elapsed != null)
      for (const t of beats) {
        const age = elapsed - t;
        if (age >= -0.11 && age < 0.35) {
          sway += age < 0 ? 0.45 * Math.sin(age * 28.56) : 0.26 * Math.sin(age * 34) * Math.exp(-age * 10);
          if (age >= 0) pulse = Math.max(pulse, 1 - age / 0.26);
        }
      }
    g.save();
    g.scale(scale, scale);
    g.translate(411, 296);
    g.scale(0.9, 0.9);
    g.lineCap = 'round';
    g.lineJoin = 'round';
    const stroke = (d, w, color) => {
      g.strokeStyle = color;
      g.lineWidth = w;
      g.stroke(d);
    };
    stroke(loops, 7, '#291a14');
    stroke(loops, 4, '#99623b');
    g.translate(0, -1);
    stroke(loops, 1.5, '#e1b779');
    g.translate(-6, 7);
    if (!reduced.matches) g.rotate(sway);
    stroke(rope, 8, '#211511');
    stroke(rope, 5, '#9c4e2e');
    g.setLineDash([3, 3]);
    stroke(rope, 3, '#dca871');
    g.setLineDash([]);
    stroke(pin, 11, '#301a0e');
    stroke(pin, 7, '#ae7044');
    g.translate(0, -2);
    stroke(pin, 2, '#f9cf8c');
    if (pulse > 0) {
      g.globalAlpha = Math.min(1, pulse * 1.7);
      g.beginPath();
      g.arc(-7, 47, reduced.matches ? 26 : 19 + 26 * (1 - pulse), 3.5, 6.1);
      g.strokeStyle = '#fff2bc';
      g.lineWidth = 2.5;
      g.stroke();
    }
    g.restore();
  }
  return { status, request, greeting, journal, post, tick, reply, draw };
})();
