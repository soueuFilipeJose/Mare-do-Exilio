// A identidade interna de cada voz independe do nome que o jogador conhece.
const retratos = (() => {
  const voz = {
    Exilado: 'exilado',
    Nara: 'nara',
    Lia: 'lia',
    Guarda: 'guarda',
    Arqueira: 'arqueira',
    Curandeira: 'cura',
    Princesa: 'princesa',
    Lira: 'lira',
    Conselheira: 'ancia',
    Feiticeira: 'maga',
    Sena: 'sena',
    Tali: 'tali',
    Ione: 'ione',
    Brina: 'brina',
    Zélia: 'zelia',
    Dália: 'dalia',
  };
  const corte = {
    arq: 'arqueira',
    spear: 'guarda',
    exile: 'exilado',
    elder: 'ancia',
    princess: 'princesa',
    mage: 'maga',
    sister: 'lira',
  };
  const grupos = {
    praia: ['exilado', 'exilado-queda'],
    resgate: ['lia', 'nara', 'exilado-queda'],
    vila: ['lia', 'guarda', 'arqueira', 'exilado'],
    tenda: ['cura', 'exilado'],
    trono: ['princesa', 'lira', 'ancia', 'maga', 'exilado'],
    comum: ['sena', 'tali', 'brina', 'ione', 'exilado'],
    banho: ['exilado'],
    ala: ['dalia', 'exilado'],
    dormitorio: ['zelia', 'zelia-susto', 'zelia-toalha', 'exilado-oculos', 'exilado'],
  };
  const files = new Map();
  const url = (key) => 'assets/retratos/' + key + '.webp';
  function preload(key) {
    if (!files.has(key)) {
      const task = new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve();
        img.onerror = () => {
          files.delete(key);
          resolve();
        };
        img.src = url(key);
      });
      files.set(key, task);
    }
    return files.get(key);
  }
  function prepare(area) {
    return Promise.all(grupos[area].map(preload));
  }
  function show(img, key) {
    if (img.dataset.art === key) return;
    img.dataset.art = key;
    img.src = url(key);
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      img.animate?.(
        [
          { opacity: 0.5, translate: '-6px 0' },
          { opacity: 1, translate: '0 0' },
        ],
        { duration: 145, easing: 'ease-out' },
      );
    }
  }
  function story(person, pose, rescue) {
    const root = document.getElementById('story');
    const id = voz[person] || 'exilado'; // É ele quem lê a carta em voz alta.
    const key = rescue ? (id === 'exilado' ? 'exilado-queda' : id) : pose || id;
    root.dataset.voice = person;
    root.dataset.speaker = id;
    root.classList.toggle('rescue', rescue);
    show(document.getElementById('face'), key);
  }
  function camera({ id, start }) {
    const age = start - iria.start;
    if (id === 'sister' && age >= 72 && age < 87) return 'lira-barco';
    if (id === 'princess' && age >= 35 && age < 96) return 'princesa-mar';
    if (id === 'exile' && (start < 34 || (start >= 42 && age < 134))) return 'exilado-queda';
    return corte[id];
  }
  function audience(lines) {
    return Promise.all([...new Set(lines.map(camera))].map(preload));
  }
  function subtitle(line) {
    show(document.getElementById('courtFace'), camera(line));
  }
  return { prepare, story, audience, subtitle };
})();
