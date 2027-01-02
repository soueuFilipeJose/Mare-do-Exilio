// Ala médica de Iriá. A tenda na vila continua sendo o posto de Mira.
const ala = (() => {
  const treated = (state) => state.examined.includes('dalia.curativo');

  function create(door, prop, talk) {
    return {
      image: 'ala',
      scale: 1.1,
      actorScale: 1.1,
      extras: { doctor: 'retratos/dalia', treatment: 'refugio/consulta' },
      hint: 'Fale com Dália, a médica',
      note: 'Dália atende perto da maca à direita. A bancada fica sob a bandeira da folha branca. A escada ao sul leva de volta ao salão comunitário.',
      spawn: [899, 600, 4],
      fires: [
        [467, 184, 0.8],
        [1082, 183, 0.82],
      ],
      beams: [
        [351, -25, -292, 598, 89, 0.68],
        [518, -17, -271, 691, 98, 0.72],
        [1014, -13, -497, 590, 128, 0.94],
        [1119, -14, -534, 815, 92, 0.67],
        [1449, 47, -402, 770, 127, 0.55],
      ],
      spots: [
        [146, 364, 178, 72, -0.36, 351],
        [420, 461, 158, 59, -0.78, 518],
        [607, 457, 218, 65, -0.39, 1014],
        [353, 751, 156, 69, -0.57, 1119],
        [976, 594, 261, 73, -0.5, 1449],
        [742, 866, 178, 49, -0.56, 1119],
      ],
      paths: [
        [346, 391, 1189, 540],
        [337, 455, 1262, 553],
        [340, 510, 1310, 699],
        [294, 616, 1296, 725],
        [126, 700, 1365, 802],
        [221, 782, 1155, 831],
        [383, 820, 1034, 844],
        [545, 830, 930, 985],
      ],
      blocks: [[1164, 380, 1267, 380, 1249, 436, 1204, 459, 1165, 443]],
      front: [
        [1164, 812, 1194, 785, 1275, 782, 1312, 813, 1310, 935, 1164, 928],
        [292, 838, 300, 808, 352, 803, 363, 868, 292, 892],
      ],
      places: [
        door('comum', 750, 947, [530, 901, 951, 1023], [752, 811, 4], [754, 943, 'S']),
        talk(
          'dalia',
          988,
          505,
          [1010, 319, 1108, 472],
          'Dália',
          'Sou Dália, a médica daqui. Antes que você pergunte… sim, também vivo perdendo os óculos.',
          [
            [
              'O que significam as pinturas?',
              'Cada ramo é uma casa do vale. A cada criança que eu ajudo a vir ao mundo, a mãe pinta uma flor.',
              ['Exilado', 'E essa aqui, meio torta?'],
              'A mãe quis deixar a filha mais velha pintar. É a minha preferida.',
            ],
            [
              'Você trabalha com a Mira?',
              'Ela atende lá embaixo. Quando alguém precisa ficar uns dias deitado, a gente traz pra cá.',
              'A Mira foi minha primeira aprendiz. E a primeira a perceber que eu enxergava melhor de um olho só.',
              ['Exilado', 'Foi ela que arrumou a haste dos meus óculos.'],
              'Com linha de bordado? Vira um pouquinho… Eu conheço esse nó.',
            ],
          ],
        ),
        prop('maca', 1206, 508, [1177, 266, 1430, 486], 'Sentar na maca'),
        prop(
          'ervas',
          726,
          446,
          [511, 110, 1009, 383],
          'Examinar a bancada',
          'As tampas têm desenhos em relevo. Uma lua, uma folha, três pontinhos.',
          'Fecho os olhos. Ainda consigo distinguir cada pote pelo toque.',
        ),
        prop(
          'leitos',
          390,
          556,
          [19, 273, 330, 686],
          'Olhar os leitos',
          'Uma das camas tem um cordão com conchas na cabeceira. Quando puxo…',
        ),
        prop(
          'muletas',
          433,
          435,
          [331, 198, 484, 382],
          'Examinar as muletas',
          'Os cabos têm alturas diferentes. Alguém gravou uma inicial em cada par.',
        ),
        prop(
          'bacia',
          1258,
          640,
          [1321, 483, 1525, 698],
          'Olhar a bacia de cobre',
          'Um ramo branco boia na bacia. Passo o dedo na água e a folha se desfaz em tinta.',
        ),
      ],
    };
  }

  // Uma passagem sob o toldo já existente, à direita da escada do trono.
  function entrance(g, room, time) {
    const s = room.scale;
    g.save();
    g.scale(s, s);
    g.save();
    g.clip(arch);
    g.drawImage(room.scene, 640, 10, 243, 225, 1083, 238, 202, 178);
    const shade = g.createLinearGradient(0, 250, 0, 422);
    shade.addColorStop(0, '#0c0909ab');
    shade.addColorStop(0.74, '#1a111432');
    shade.addColorStop(1, '#573f2d16');
    g.fillStyle = shade;
    g.fillRect(1081, 237, 210, 185);
    g.restore();
    // Feixe de folhas brancas pintado no tecido, igual ao da ala.
    g.translate(1269, 231);
    g.rotate(0.04 + Math.sin(time * 1.6) * 0.016);
    g.fillStyle = '#293d2a';
    g.strokeStyle = '#211b13';
    g.lineWidth = 3;
    g.fill(pennant);
    g.stroke(pennant);
    g.strokeStyle = '#c5ae7b';
    g.lineWidth = 1.6;
    g.stroke(stem);
    g.fillStyle = '#e5d4a9';
    for (const [x, y, a] of leaves) {
      g.save();
      g.translate(x, y);
      g.rotate(a);
      g.fill(leaf);
      g.restore();
    }
    g.restore();
  }
  const arch = new Path2D(
    'M1086 299 L1128 296 L1140 308 L1161 298 L1182 309 L1195 298 L1215 303 L1234 286 L1258 271 L1283 259 L1283 413 L1086 413 Z',
  );
  const pennant = new Path2D(
    'M-32 0 L32 0 L31 83 L22 79 L20 90 L13 85 L2 95 L-8 87 L-9 91 L-21 84 L-32 85 Z',
  );
  const stem = new Path2D(
    'M-8 75 Q5 46 0 20 M0 50 L-17 38 M1 43 L17 30 M-4 62 L13 51 M-2 58 L-17 52 M-32 6 L31 6',
  );
  const leaf = new Path2D('M0 0 Q-9 -9 0 -20 Q9 -9 0 0 Z');
  const leaves = [
    [0, 32, 0],
    [1, 45, 0.91],
    [-2, 48, -1],
    [-2, 60, 1.05],
    [-5, 60, -1.1],
  ];

  function details(g, room, t) {
    g.save();
    g.scale(room.scale, room.scale);
    g.lineWidth = 1.3;
    for (let i = 0; i < 3; i++) {
      const u = (t * 0.28 + i / 3) % 1;
      g.strokeStyle = '#ffe2b4';
      g.globalAlpha = 0.65 * Math.sin(Math.PI * u);
      g.beginPath();
      g.ellipse(1396, 536, 4 + 33 * u, 1.6 + 9 * u, 0, i + t * 0.34, i + t * 0.34 + 4.8);
      g.stroke();
    }
    g.restore();
  }

  function visit(state, say, remember, showArt) {
    if (treated(state)) {
      return say([
        [
          'Dália',
          'Deixa eu ver o nó… Ainda está no lugar. E você conseguiu passar pela porta sem bater o braço. Progresso!',
        ],
      ]);
    }
    say([['Dália', 'Posso trocar a faixa do seu braço? A ponta já está quase no chão.']], null, [
      {
        id: 'dalia.sim',
        label: 'Claro. Vou me sentar.',
        run: () =>
          showArt(() => {
            say(
              [
                [
                  'Dália',
                  'Pronto. Agora me conta como você conseguiu desfiar uma faixa inteira em uma manhã.',
                ],
                [
                  'Exilado',
                  state.examined.includes('bica')
                    ? 'Acho que prendi a ponta numa pedra do salão de banho.'
                    : 'Tentei sair da rede sem acordar ninguém. A rede ganhou.',
                ],
                ['Dália', 'E eu aqui imaginando uma luta com uma fera.'],
                ['Exilado', 'Uma fera teria feito menos barulho.'],
              ],
              null,
              null,
              () => remember('dalia.curativo'),
            );
          }),
      },
      {
        id: 'later',
        label: 'Outra hora, obrigado.',
        run: () => say([['Dália', 'Tudo bem. A maca fica aqui à direita.']]),
      },
    ]);
  }

  function examine(o, state, say, remember, showArt) {
    const done = treated(state);
    if (o.id === 'maca') return visit(state, say, remember, showArt);
    if (o.id === 'leitos') {
      return say(
        [
          ['Exilado', o.words[0]],
          ['Dália', 'Já vou!'],
          ['Exilado', 'Desculpa! Achei que fosse enfeite.'],
          ['Dália', 'É o sino da ala. Que bom que funciona. Agora larga a corda.'],
        ],
        () => remember(o.id),
      );
    }
    if (o.id !== 'dalia') return;
    const hello = done ? 'Ah, meu paciente mais barulhento. Como vai esse braço?' : o.greeting;
    const options = () => [
      {
        id: 'dalia.consulta',
        label: done ? 'O curativo está no lugar?' : 'Pode ver meu braço?',
        run: () => visit(state, say, remember, showArt),
      },
      ...o.topics.map(([label, ...lines], i) => {
        const id = 'dalia.' + i;
        return {
          id,
          label,
          read: state.examined.includes(id),
          run: () =>
            say(
              [
                ['Exilado', label],
                ...lines.map((text) => (typeof text === 'string' ? ['Dália', text] : text)),
              ],
              null,
              options,
              () => remember(id),
            ),
        };
      }),
      {
        id: 'leave',
        label: 'Até mais.',
        run: () =>
          say([['Dália', 'Cuide bem desses óculos. Uma peça de reposição por aqui dá um trabalho…']]),
      },
    ];
    say([['Dália', hello]], null, options);
  }
  return { create, entrance, details, examine, treated };
})();
