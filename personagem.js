// A mesma definição serve à apresentação, à ficha de leitura e à validação do save.
const personagem = (() => {
  const points = 4,
    max = 5;
  const traits = {
    agilidade: [
      'Agilidade',
      'Corrida e reflexos',
      'M3 8h10a3 3 0 1 0-3-3M2 12h17a3 3 0 1 1-3 3M4 16h5a3 3 0 1 1-3 3',
    ],
    carisma: [
      'Carisma',
      'Persuasão e negociações',
      'M3 3h14v11H9l-4 4v-4H3z M17 8h4v11h-2v3l-4-3h-5 M7 7h6M7 10h3',
    ],
    forca: [
      'Força',
      'Esforço e combate',
      'M4 20l5-5M3 16l5 5M6 12l6 6M9 12l9-10 4-1-1 5L11 16M12 12l6-6',
    ],
    vontade: [
      'Vontade',
      'Medo e perseverança',
      'M12 2Q9 5 4 5v7q0 6 8 10 8-4 8-10V5q-5 0-8-3z M12 7l3 5-3 5-3-5z',
    ],
    furtividade: [
      'Furtividade',
      'Passos silenciosos',
      'M2 12q10-14 20 0-10 14-20 0z M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0M4 21L20 3',
    ],
    afinidade: [
      'Afinidade',
      'Confiança e intimidade',
      'M12 21C8 17 2 13 2 8c0-6 7-7 10-2 3-5 10-4 10 2 0 5-6 9-10 13zM6 9q0-2 2-2',
    ],
  };
  const keys = Object.keys(traits);
  const clean = (value) => value.normalize('NFC').trim().replace(/\s+/g, ' ');
  function validName(s) {
    return s.length >= 1 && s.length <= 18 && /^\p{L}[\p{L}\p{M}\p{N} .’'-]*$/u.test(s);
  }
  function remaining(stats) {
    return points - keys.reduce((n, k) => n + stats[k] - 1, 0);
  }
  function valid(p) {
    return (
      typeof p?.name === 'string' &&
      validName(p.name) &&
      p.name === clean(p.name) &&
      keys.every((k) => Number.isInteger(p.stats?.[k]) && p.stats[k] >= 1 && p.stats[k] <= max) &&
      remaining(p.stats) === 0
    );
  }
  const el = (parent, tag, cls, text) => {
    const node = document.createElement(tag);
    node.className = cls;
    if (text !== undefined) node.textContent = text;
    parent.append(node);
    return node;
  };
  function icon(parent, d) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg'),
      path = document.createElementNS(ns, 'path');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    path.setAttribute('d', d);
    svg.append(path);
    parent.append(svg);
  }
  function rows(parent, stats, update) {
    const list = el(parent, 'div', 'traits');
    list.setAttribute('role', 'list');
    const handlers = keys.map((key) => {
      const [label, hint, shape] = traits[key];
      const row = el(list, 'div', 'trait');
      row.setAttribute('role', 'listitem');
      icon(row, shape);
      const title = el(row, 'span', 'traitName', label);
      el(title, 'small', '', hint);
      const track = el(row, 'div', 'pips');
      track.setAttribute('aria-hidden', 'true');
      for (let i = 0; i < max; i++) el(track, 'i', '');
      const counter = el(row, 'div', 'counter');
      function button(delta) {
        const b = el(counter, 'button', 'step', delta === 1 ? '+' : '−');
        b.type = 'button';
        b.setAttribute('aria-label', (delta === 1 ? 'Aumentar ' : 'Diminuir ') + label);
        b.onclick = () => {
          if (b.disabled) return;
          stats[key] += delta;
          update();
          // Ao atingir o limite, mantenha o teclado na mesma linha.
          if (b.disabled) (delta === 1 ? minus : plus).focus({ preventScroll: true });
        };
        return b;
      }
      const minus = update && button(-1);
      const value = el(counter, 'b', 'value');
      const plus = update && button(1);
      return () => {
        const n = stats[key];
        value.textContent = n;
        value.setAttribute('aria-label', label + ' ' + n + ' de ' + max);
        [...track.children].forEach((p, i) => p.classList.toggle('filled', i < n));
        if (update) {
          minus.disabled = n <= 1;
          plus.disabled = n >= max || remaining(stats) <= 0;
        }
      };
    });
    const refresh = () => handlers.forEach((fn) => fn());
    refresh();
    return refresh;
  }
  function form(parent, draft, confirm, back) {
    const form = el(parent, 'form', 'identity');
    const intro = el(form, 'div', 'identity-intro');
    const coin = el(intro, 'div', 'medallion');
    const portrait = el(coin, 'img', '');
    portrait.src = 'assets/rosto.png?v=gruta1';
    portrait.alt = '';
    const label = el(intro, 'label', 'name-field', 'Seu nome');
    const field = el(label, 'input', '');
    field.id = 'heroName';
    field.type = 'text';
    field.maxLength = 18;
    field.placeholder = 'Como vão te chamar?';
    field.autocomplete = 'off';
    field.spellcheck = false;
    field.autocapitalize = 'words';
    field.enterKeyHint = 'done';
    field.value = draft.name;
    const strip = el(form, 'div', 'trait-head');
    el(strip, 'span', '', 'Atributos');
    const total = el(strip, 'span', 'budget');
    total.setAttribute('aria-live', 'polite');
    const stats = draft.stats;
    const refresh = rows(form, stats, update);
    const help = el(form, 'p', 'feedback');
    help.id = 'allocationHelp';
    field.setAttribute('aria-describedby', help.id);
    const action = el(form, 'div', 'decisions');
    const cancel = el(action, 'button', 'plain', 'Voltar');
    cancel.type = 'button';
    cancel.onclick = back;
    const submit = el(action, 'button', 'primary', 'Confirmar');
    submit.type = 'submit';
    function update() {
      const name = clean(draft.name);
      const left = remaining(stats);
      total.textContent =
        left === 1 ? '1 ponto restante' : left ? left + ' pontos restantes' : '4 pontos distribuídos';
      const ok = validName(name);
      field.setAttribute('aria-invalid', String(!ok && !!draft.name));
      submit.disabled = !ok || left !== 0;
      help.textContent =
        !ok && draft.name
          ? 'Comece com uma letra e use um nome de até 18 caracteres.'
          : left
            ? 'Cada atributo começa em 1 e pode chegar a 5.'
            : !ok
              ? 'Falta escolher seu nome.'
              : 'Seu nome e seus atributos ficam salvos nesta partida.';
      refresh();
    }
    field.oninput = () => {
      draft.name = field.value;
      update();
    };
    field.onkeydown = (e) => {
      if (e.key === 'Enter' && !e.isComposing) {
        e.preventDefault();
        field.blur();
        (form.querySelector('.step:enabled') || submit).focus({ preventScroll: true });
      }
    };
    form.onsubmit = (e) => {
      e.preventDefault();
      const result = { name: clean(draft.name), stats: { ...stats } };
      if (valid(result)) confirm(result);
    };
    update();
    return field;
  }
  function draft() {
    return { name: '', stats: Object.fromEntries(keys.map((k) => [k, 1])) };
  }
  return { draft, form, rows, valid, label: (key) => traits[key][0] };
})();
