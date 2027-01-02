// Cada conversa sabe apenas o que aconteceu com aquela pessoa. A ficha é compartilhada.
const conversas = (() => {
  const voices = {
    lia: {
      name: 'Lia',
      hello: 'Já de pé? A curandeira jurou que você ia dormir até amanhã.',
      again: 'Guardei a manga mais bonita pra você. Vai querer metade ou vai querer a minha metade também?',
      who: [
        'Sou a Lia. Eu e a Nara colhemos fruta no vale. O que tá maduro vai pro salão. O resto a gente seca pro tempo de chuva.',
        'Essa aqui eu guardei pra você. A casca amassou um pouco na correria.',
      ],
      ask: 'Passei a noite te chamando de “moço”. Como é que você se chama?',
      welcome: 'Posso te contar um segredo, {nome}? Eu já tinha pensado em “Orelhinha”.',
      where: [
        'É a Vila do Vale. A gruta te trouxe lá do alto até o meio da ilha. Daqui de baixo nem se ouve mais o mar.',
        ['Exilado', 'Disseram que a ilha era deserta.'],
        'Então alguém mentiu. Minha avó já subia esses degraus antes de saber andar.',
      ],
      out: [
        'Tá vendo a trilha que desce à direita? Ela passa pelo portão e vai até o rio. A gente costuma ir por lá.',
        'Hoje a guarda mandou todas nós voltar. Pergunta a ela o que houve.',
      ],
      topic: 'Foi você que me encontrou?',
      story: [
        'Eu e a Nara. Ela segurou o pano na sua testa e eu corri pra buscar ajuda. Você lembra de alguma coisa?',
        ['Exilado', 'De uma certa conversa sobre as minhas orelhas.'],
        'Ah, não… Essa parte você podia ter esquecido.',
        ['Exilado', 'Também lembro dos seus passos correndo. Obrigado por voltar, Lia.'],
        'Voltei tão depressa que tropecei no cesto. Acho que só você chegou aqui mais amassado que as mangas.',
      ],
      skill: 'afinidade',
      special: 'Você ficou com medo?',
      reply: [
        'Da queda? Só depois. Quando voltei, a Nara tava de costas pra mim. Ela não dizia nada.',
        ['Exilado', 'E agora?'],
        'Agora eu tô aqui enrolando pra terminar de limpar uma manga. Quando eu acabar, você vai embora.',
        ['Exilado', 'Posso ficar pra próxima.'],
        'Então pega esse pano. Tem um cesto inteiro.',
      ],
    },
    guarda: {
      name: 'Dara',
      hello: 'Pode olhar pelas frestas. Só não mexa na tranca.',
      again: 'Ainda tá quieto demais do outro lado. Fala baixo.',
      who: [
        'Sou a guarda do portão. Conto quantas saem de manhã e quantas voltam antes de escurecer.',
        ['Exilado', 'E como eu te chamo?'],
        'Por enquanto, “guarda” serve.',
      ],
      ask: 'E você? Preciso pôr um nome ao lado dessa marca aqui. Ontem entrou um a mais.',
      welcome: '{nome}. Pronto. Primeira vez que escrevo um nome de homem nessa madeira.',
      where: [
        'Vila do Vale. A cerca dá a volta na parte baixa. Mais pra cima, o morro faz o serviço.',
        'O refúgio fica no alto da escada. Se for até lá, deixe as mãos à vista da arqueira.',
      ],
      out: [
        'A pé, só por aqui. A última patrulha achou três estacas quebradas na curva do rio.',
        ['Exilado', 'E se eu quiser voltar pra praia?'],
        'A trilha da costa começa depois do vau. A tranca fica onde está até a patrulha voltar. Vale pra todo mundo.',
      ],
      topic: 'O que tem lá fora?',
      story: [
        'Ouvi um galho partir. Depois outro. Sempre à mesma distância da cerca.',
        ['Exilado', 'Um bicho?'],
        'Bicho fareja, para, volta. Isso aí fez o caminho inteiro junto comigo.',
      ],
      skill: 'carisma',
      special: 'Se eu tiver que gritar por você…',
      reply: [
        ['Exilado', 'Se eu gritar “guarda”, qual de vocês duas vai vir correndo?'],
        'Ayla vai ficar lá em cima rindo da minha cara. Quem corre sou eu.',
        'Dara. Se precisar de mim, grita “Dara”. E é bom que seja urgente.',
      ],
    },
    arqueira: {
      name: 'Ayla',
      hello:
        'Devagar na escada. A Lia já me fez prometer que, se você cair outra vez, eu é que vou te carregar.',
      again: 'O sol já bateu nos degraus. Cuidado que essa pedra esquenta rápido.',
      who: [
        'Ayla. Sou da guarda do refúgio. Daqui eu vejo a entrada da vila e a copa das árvores atrás da cerca.',
        'Também ensino as mais novas a atirar. Quando erram o alvo, sou eu que desço pra buscar as flechas.',
      ],
      ask: 'Se me perguntarem quem veio à escadaria, que nome eu dou?',
      welcome:
        'Muito bem, {nome}. Se alguma coisa te assustar, vem pra este lado da escada. Deixa o outro livre pra mim.',
      where: [
        'Isso é a Vila do Vale. As ruínas atrás de mim já eram velhas quando a minha avó nasceu.',
        ['Exilado', 'Vocês moram aí dentro?'],
        'Quando o sino toca, sim. Da última vez dormimos lá por três luas. Até hoje encontro palha no cabelo.',
      ],
      out: [
        'Pelo portão a leste, quando a ronda voltar. Por cima do morro não dá. A pedra desmancha na mão.',
        ['Exilado', 'É. Essa parte eu conheço.'],
        'Então foi você que apareceu lá embaixo com um pedaço da encosta.',
      ],
      topic: 'Posso entrar no refúgio?',
      story: [
        'A porta só abre quando alguém lá dentro puxa a corrente. E pra isso precisam estar esperando por você.',
        'Se ouvir o sino, dá dois passos pra trás. A porta abre pra fora.',
      ],
      skill: 'forca',
      special: 'Quer ajuda com esse arco?',
      reply: [
        'Segura firme nas duas pontas. Isso. Arqueia só mais um dedo pra eu encaixar a corda.',
        ['Exilado', 'Assim?'],
        'Perfeito. Ontem precisei da guarda do portão e de um joelho na madeira. Você já fez isso antes?',
        ['Exilado', 'Primeira vez. Agora posso soltar?'],
        'Agora pode.',
      ],
    },
    cura: {
      name: 'Mira',
      hello: 'Ah, voltou. Ainda bem. Queria ver se os seus olhos já acompanham a luz.',
      again: 'Senta se quiser. Só deixa um cantinho pra eu separar essas folhas.',
      who: [
        'Mira. Cuido de quem se machuca no vale. Passo metade do dia secando ervas e a outra metade tirando espinho de pé descalço.',
        ['Exilado', 'Foi você que cuidou de mim?'],
        'Sim. E a Lia me perguntou se você ia acordar umas trinta vezes. Na última, ela mesma já tava dormindo.',
      ],
      ask: 'Agora me ajuda com uma coisa. Qual é o seu nome? Já chega de “o rapaz da gruta”.',
      welcome: 'É um prazer te conhecer acordado, {nome}.',
      where: [
        'Esta é a tenda de cura da Vila do Vale. Você chegou ontem, com a cabeça no colo da Nara e os pés pra fora da padiola.',
        'Lá em cima fica o refúgio. Aqui embaixo, entre as tendas, é onde a gente cuida umas das outras.',
      ],
      out: [
        'Da tenda, é só afastar a lona. Da vila, você vai ter de esperar a guarda abrir o portão.',
        ['Exilado', 'E da ilha?'],
        'Já vi barco chegar à praia depois de uma tempestade. Nunca vi um conseguir passar de volta pelos recifes.',
      ],
      topic: 'Quem achou meus óculos?',
      story: [
        'A Nara. Ela voltou ao pé do barranco com uma lamparina. A luz bateu numa das lentes.',
        'Uma haste tinha soltado. Usei um fio do meu bordado pra prender. Ficou torto?',
        ['Exilado', 'Um pouquinho. Mas já era assim.'],
        'Então fiz um ótimo trabalho.',
      ],
      skill: 'vontade',
      special: 'Tentar lembrar da queda',
      reply: [
        'Pode fechar os olhos. Eu fico aqui. Qual foi o último som que você ouviu?',
        ['Exilado', 'Pedra raspando. A água… Espera. Tinha alguém cantando. A mesma melodia da praia.'],
        'Tem certeza de que ouviu isso antes de chegar ao vale?',
        ['Exilado', 'Tenho. Por quê?'],
        'Porque ontem, quando te trouxeram, você ainda cantarolava.',
      ],
    },
  };
  // As respostas só aparecem depois da segunda parte da audiência.
  const afterCourt = {
    guarda: [
      'E se a patrulha pedir ajuda?',
      [
        'Ainda ontem eu teria reconhecido as três pela voz. Hoje, eu espero o sinal.',
        ['Exilado', 'Que sinal?'],
        'Você aprendeu alguma coisa lá dentro ou quer mesmo que eu diga em voz alta?',
      ],
    ],
    arqueira: [
      'O que dá pra ver daqui?',
      [
        'A curva do rio. Uma das nossas costuma erguer o arco acima das folhas quando passa por ali.',
        ['Exilado', 'E hoje?'],
        'Hoje eu tô com o braço dormente de segurar o meu lá em cima.',
      ],
    ],
    lia: [
      'Quando você me viu na gruta…',
      [
        ['Exilado', 'Eu fui mesmo o primeiro homem que você viu?'],
        'De verdade, sim. Tinha um desenho do meu pai lá em casa. Minha mãe desenhava muito bem.',
        'Só que ela sempre desenhava ele de costas. Dizia que era mais fácil acertar o cabelo.',
      ],
    ],
    cura: [
      'O canto pode enganar a gente de novo?',
      [
        'Pode. Quando ouvi você cantando, me deu tanta vontade de responder que tive de morder o dedo.',
        ['Exilado', 'E o que você ouviu?'],
        'Uma coisa que eu prefiro guardar pra mim. Me ajuda a fechar a tenda antes de sair?',
      ],
    ],
  };
  const clues = {
    lia: {
      skill: 'agilidade',
      label: 'Pegar a manga que escapou',
      lines: [
        'Opa! Quase foi parar na terra. Como você pegou tão rápido?',
        ['Exilado', 'Dessa vez deu pra ver a queda chegando.'],
        'Hah! Essa é sua. Vou tirar a casca.',
      ],
    },
    guarda: {
      skill: 'furtividade',
      label: 'Escutar junto à cerca',
      lines: [
        'Você chegou tão quieto que eu ainda consigo ouvir… Encosta o ouvido na madeira.',
        ['Exilado', 'Dois passos. Uma pausa. E um arrasto.'],
        'É. O que quer que esteja rondando a vila, tá mancando.',
      ],
    },
  };
  const saw = (s, id, topic) => s.talk.includes(id + '.' + topic);
  function identity(s, o) {
    const known = o.id === 'guarda' ? saw(s, o.id, 'special') : saw(s, o.id, 'who');
    return known ? voices[o.id].name : o.name;
  }
  function start(o, s, { speak, create, leave, save }) {
    const { id } = o,
      v = voices[id];
    const has = (key) => saw(s, id, key);
    const remember = (key) => {
      if (!has(key)) s.talk.push(id + '.' + key);
      save();
    };
    const salutation = () => (has('intro') ? s.player.name + ', ' : '');
    function send(lines, actions, done) {
      const spoken = lines.map((line) => (Array.isArray(line) ? line : [o.name, line]));
      speak(spoken, actions, done);
    }
    function present() {
      const finish = (player) => {
        s.player = player;
        remember('intro');
        send(
          [['Exilado', 'Meu nome é ' + player.name + '.'], v.welcome.replace('{nome}', player.name)],
          options(),
        );
      };
      if (s.player) finish(s.player);
      else create(finish, () => ask([]));
    }
    function ask(first) {
      send(
        [...first, v.ask],
        [
          { id: 'name', label: s.player ? 'Sou ' + s.player.name + '.' : 'Dizer meu nome', run: present },
          {
            id: 'later',
            label: 'Prefiro falar disso depois.',
            run: () => send(['Tudo bem.'], options()),
          },
        ],
      );
    }
    function options() {
      const list = [];
      function topic(id, label, lines, skill) {
        list.push({
          id,
          label,
          skill,
          read: has(id),
          run: () => {
            if (id === 'who' && !has('intro')) {
              remember('who');
              ask(lines);
            } else send(lines, options, () => remember(id));
          },
        });
      }
      const toldName = id === 'guarda' && has('special');
      topic(
        'who',
        has('who') || toldName ? 'O que você faz aqui?' : 'Quem é você?',
        toldName
          ? [
              v.who[0],
              'Hoje eu devia ter rendido a patrulha na curva do rio. Mas elas ainda não deram o sinal.',
            ]
          : v.who,
      );
      topic('where', 'Onde estou? Isso é uma vila?', v.where);
      topic('out', 'Como faço pra sair daqui?', v.out);
      if (id === 'arqueira' && s.audience) {
        topic('story', 'Posso voltar a ver a princesa?', [
          'Quando soar o sino, eu te levo de novo. A porta pesa tanto que são precisas quatro de nós pra puxar a corrente.',
          ['Exilado', 'E eu achando que ela se abria sozinha.'],
          'Vou contar isso às quatro. Elas vão adorar.',
        ]);
      } else topic('story', v.topic, v.story);
      if (s.heardIria && afterCourt[id]) topic('iria', ...afterCourt[id]);
      if (!has('intro')) list.push({ id: 'intro', label: 'Me apresentar', run: () => ask([]) });
      else {
        if (s.player.stats[v.skill] >= 2 && !has('special')) topic('special', v.special, v.reply, v.skill);
        const clue = clues[id];
        if (clue && s.player.stats[clue.skill] >= 2 && !has('clue'))
          topic('clue', clue.label, clue.lines, clue.skill);
      }
      list.push({ id: 'leave', label: 'Até mais.', run: leave });
      return list;
    }
    const repeat = has('hello') || (id === 'lia' && s.metLia);
    const first =
      id === 'lia' && repeat && !has('glasses')
        ? [
            'Descobri outra coisa sobre essas suas orelhas.',
            ['Exilado', 'Lá vem…'],
            'Até que elas seguram bem os óculos.',
          ]
        : [
            repeat
              ? salutation() + (has('intro') ? v.again[0].toLowerCase() + v.again.slice(1) : v.again)
              : v.hello,
          ];
    send(first, options, () => {
      if (id === 'lia') {
        s.metLia = true;
        if (repeat) remember('glasses');
      }
      remember('hello');
    });
  }
  return { start, identity, saw };
})();
