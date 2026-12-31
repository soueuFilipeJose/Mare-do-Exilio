// Uma manhã na vila. As poses foram registradas em pranchas de 1672 × 941.
// A armação acompanha a pinça dos dedos. A lona acompanha o outro punho.
const amanhecer = (() => {
  const { min, max, sin, cos, PI } = Math;
  const clamp = (n) => max(0, min(1, n));
  const ease = (n) => clamp(n) ** 2 * (3 - 2 * clamp(n));
  const duration = 5.8,
    cut = 2.69;
  function oval(g, x, y, w, h, fill) {
    g.fillStyle = fill;
    g.beginPath();
    g.ellipse(x, y, w, h, 0, 0, 2 * PI);
    g.fill();
  }
  function path(g, d, fill) {
    g.fillStyle = fill;
    g.fill(new Path2D(d));
  }
  function glow(g, x, y, r, color) {
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, color);
    grad.addColorStop(1, color.slice(0, 7) + '00');
    oval(g, x, y, r, r, grad);
  }
  function eye(g, x, y, angle, half, lift, gaze) {
    if (lift < 0.04) return;
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    g.scale(half / 32, half / 32);
    const h = lift * 22;
    const lid = 'M-32 0 Q-8 ' + (1 - h * 1.64) + ' 31 0';
    const sclera = new Path2D(lid + ' Q-4 6 -32 0Z');
    g.save();
    g.clip(sclera);
    g.fillStyle = '#efcfaa';
    g.fillRect(-39, -26, 78, 44);
    const u = gaze * 10;
    oval(g, u, -7, 12.2, 13.2, '#391d19');
    oval(g, u, -6, 9.7, 10.8, '#84431f');
    oval(g, u, -6, 6, 7.6, '#180f11');
    oval(g, u + 3, -9, 2.3, 2, '#fff9dd');
    g.restore();
    path(g, lid + ' Q-5 ' + (1 - h * 1.64 - 10) + ' -36 -3Z', '#160c0e');
    g.restore();
  }
  function waking(g, t) {
    const openness =
      ease((t - 0.9) / 0.63) * (1 - 0.93 * ease((t - 1.59) / 0.13)) + 0.82 * ease((t - 1.77) / 0.41);
    const look = ease((t - 1.68) / 0.46);
    eye(g, 946, 245, 0.447, 36, openness, look);
    eye(g, 1048, 309, 0.604, 29, openness, look);
    const glint = sin(PI * clamp((t - 1.82) / 0.7));
    if (glint > 0) {
      const x = 1321 + 31 * look;
      glow(g, x, 609, 22 * glint, '#ffe99ce0');
      oval(g, x, 609, 10 * glint, 1.4 * glint, '#fff8d6');
    }
    oval(g, 1524 + sin(t * 3) * 14, 482, 20, 1.1, '#fff3c76a');
    glow(g, 1550, 182, 314 + 36 * sin(t * 3), '#ffc05544');
  }
  // Leve inclinação dos aros até o apoio no nariz.
  function glasses(g, t, lift) {
    g.save();
    g.translate(690, 311);
    g.rotate(0.166 * lift);
    g.translate(-690, -311);
    g.strokeStyle = '#1a1116';
    g.lineWidth = 4.7;
    g.lineCap = 'round';
    g.stroke(new Path2D('M669 296L703 315 M790 315Q805 299 824 308 M909 287L935 271'));
    const sweep = (t - 1.15) * 254;
    for (const [x, y, w, h] of [
      [747, 322, 45, 37],
      [866, 304, 42, 38],
    ]) {
      g.save();
      g.translate(x, y);
      g.rotate(-0.16);
      g.beginPath();
      g.ellipse(0, 0, w, h, 0, 0, 2 * PI);
      g.fillStyle = '#fff8dc13';
      g.fill();
      g.lineWidth = 4.5;
      g.stroke();
      g.clip();
      g.strokeStyle = '#ffffff61';
      g.lineWidth = 1.3;
      g.beginPath();
      g.ellipse(0, 0, w - 2, h - 2, 0, -2.67, -1.09);
      g.stroke();
      g.translate(673 + sweep - x, 0);
      path(g, 'M-45 60L1 -60H29L-17 60Z M-9 60L37 -60H43L-3 60Z', '#fff4d95a');
      g.restore();
    }
    oval(g, 699, 313, 5, 4, '#1c1314');
    oval(g, 698, 312, 2, 1, '#ffdda4');
    g.restore();
  }
  const leftArm = new Path2D(
    'M683 290Q691 300 678 307Q667 313 648 304L633 301L640 329L650 317Q686 300 694 318Q699 325 685 332L649 366L630 402Q613 438 562 454Q499 509 455 686Q435 768 369 829Q300 883 254 801L260 701Q262 669 305 620Q392 549 457 437Q477 421 478 398L490 352L502 313L515 306L521 294L533 287Q574 284 596 265L610 262L636 272L663 279Z',
  );
  // O tecido prolonga-se além da moldura quando o cotovelo gira.
  const rightArm = new Path2D(
    'M940 -260H2050V1110H1290L1370 799Q1340 828 1305 806L1245 757L1289 698Q1289 639 1368 610Q1415 573 1426 519L1406 490L1405 463L1395 439L1402 420L1397 396L1427 364Q1239 182 1120 -2Z',
  );
  function leave(g, img, t) {
    const p = 1 - ease((t - 0.05) / 1.37);
    const lift = 1 - ease((t - 0.19) / 1.17) - 0.039 * sin(PI * clamp((t - 1.36) / 0.31));
    g.drawImage(img.livre, 0, 0);
    // O cotovelo muda de altura, a mão sobe e gira em direção à têmpora.
    g.save();
    g.translate(524 - 43 * lift, 418 + 104 * lift);
    g.rotate(lift * 0.326);
    g.translate(-524, -418);
    glasses(g, t, lift);
    g.clip(leftArm);
    g.drawImage(img.lona, 232, 244, 470, 620, 232, 244, 470, 620);
    g.restore();
    // O outro braço puxa a borda da tenda. O eixo é o cotovelo.
    g.save();
    g.translate(1331, 745);
    g.rotate(-0.284 * p);
    g.translate(-1331, -745);
    g.clip(rightArm);
    g.drawImage(img.lona, 922, 0, 750, 941, 922, 0, 750, 941);
    if (p > 0) {
      // Continua a trama da lona no sentido das dobras, fora da prancha.
      g.save();
      g.drawImage(img.lona, 1616, 0, 56, 319, 1671, -8, 247, 327);
      g.transform(-1, -1.42, 0, 1, 3343, 1.42 * 1671.5);
      g.drawImage(img.lona, 1260, 0, 412, 941, 1260, 0, 412, 941);
      g.restore();
      g.save();
      g.transform(1, 0, -1.36, -1, 0, 1);
      g.drawImage(img.lona, 1118, 0, 554, 262, 1118, 0, 554, 262);
      g.restore();
    }
    g.restore();
    if (t > 1.55) glow(g, 860, 270, 12 + 20 * ease((t - 1.55) / 0.5), '#fff2bb40');
  }
  function motes(g, t) {
    for (let i = 0; i < 32; i++) {
      const s = (t * 0.21 + 0.724 * i) % 1;
      const x = 45 + ((i * 587) % 1590) + sin(t + i) * 16;
      oval(
        g,
        x,
        90 + ((i * 47) % 702) - s * 120,
        1.9,
        1.6,
        'rgba(255,235,188,' + 0.69 * sin(PI * s) + ')',
      );
    }
  }
  // Em telas altas, prolonga a luz da cena pelas bordas. A amostra
  // de cor é calculada uma só vez para cada enquadramento.
  const margins = new WeakMap();
  function backdrop(g, img, w, h) {
    let pad = margins.get(img);
    if (!pad) {
      pad = document.createElement('canvas');
      pad.width = 10;
      pad.height = 6;
      const ctx = pad.getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, 10, 6);
      margins.set(img, pad);
    }
    g.save();
    g.globalAlpha = 0.33;
    g.drawImage(pad, 0, 0, w, h);
    g.restore();
    const shade = g.createLinearGradient(0, 0, 0, h);
    shade.addColorStop(0, '#0d0d1396');
    shade.addColorStop(0.48, '#150c0900');
    shade.addColorStop(1, '#0d0d13ad');
    g.fillStyle = shade;
    g.fillRect(0, 0, w, h);
  }
  function draw(g, images, time) {
    const w = g.canvas.width,
      h = g.canvas.height;
    const outside = time >= cut,
      t = outside ? time - cut : time;
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.imageSmoothingEnabled = true;
    const zoom = ease(t / (outside ? 3 : 2.6));
    const worldWidth = outside ? 1374 + 120 * zoom : 1660 - 104 * zoom;
    const worldHeight = outside ? (w < h ? 860 : 748) : 937;
    const scale = max(w / worldWidth, min(h / worldHeight, w / (outside ? 1284 : 1118)));
    const focusX = outside ? 889 + 23 * zoom : 1004 + 30 * zoom;
    const left = max(w - 1672 * scale, min(0, w / 2 - scale * focusX));
    const viewH = min(h, worldHeight * scale),
      top = (h - viewH) * 0.5;
    const offset = outside
      ? min(941 - viewH / scale - 3, max(0, 352 - (viewH * 0.46) / scale))
      : min(941 - viewH / scale, max(0, 402 - (viewH * 0.485) / scale));
    g.fillStyle = '#100f14';
    g.fillRect(0, 0, w, h);
    if (top > 4) backdrop(g, outside ? images.lona : images.leito, w, h);
    g.save();
    g.beginPath();
    g.rect(0, top, w, viewH);
    g.clip();
    g.translate(left, top - offset * scale);
    g.scale(scale, scale);
    if (outside) leave(g, images, t);
    else {
      g.drawImage(images.leito, 0, 0);
      waking(g, t);
    }
    motes(g, time);
    g.restore();
    const light = outside ? ease((time - duration + 0.45) / 0.45) : 0;
    const dark = outside ? 1 - ease(t / 0.29) : 1 - ease(t / 0.64) + ease((t - cut + 0.27) / 0.27);
    if (dark > 0) {
      g.fillStyle = 'rgba(16,12,13,' + dark + ')';
      g.fillRect(0, 0, w, h);
    }
    if (light > 0) {
      g.fillStyle = 'rgba(255,239,203,' + light + ')';
      g.fillRect(0, 0, w, h);
    }
    g.restore();
  }
  function sound(from, to, audio, bus) {
    // Breve ruído de lona ao ser afastada.
    if (from >= cut || to < cut) return;
    const duration = 1.48;
    const buffer = audio.createBuffer(1, Math.ceil(audio.sampleRate * duration), audio.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) {
      const t = i / audio.sampleRate;
      samples[i] = (Math.random() - 0.5) * (0.2 + 0.8 * sin(4 * t) ** 2) * sin((PI * t) / duration);
    }
    const source = audio.createBufferSource(),
      filter = audio.createBiquadFilter(),
      gain = audio.createGain();
    filter.type = 'bandpass';
    filter.frequency.value = 1150;
    gain.gain.value = 0.092;
    source.buffer = buffer;
    source.connect(filter).connect(gain).connect(bus);
    source.start();
  }
  return { duration, draw, sound };
})();
