(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const seg = (p, a, b) => clamp((p - a) / (b - a)); // progresso dentro de um trecho
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (c1, c2, t) => { const a = hex(c1), b = hex(c2); return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], t))).join(',')})`; };
  const ramp = (stops, t) => { // stops: [[pos, cor], ...]
    for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) {
      const [p0, c0] = stops[i - 1], [p1, c1] = stops[i];
      return mix(c0, c1, (t - p0) / (p1 - p0 || 1));
    }
    return stops[stops.length - 1][1];
  };

  requestAnimationFrame(() => document.body.classList.add('ready'));

  /* ---------- progresso de cada cena ---------- */
  const scenes = $$('[data-scene]');
  const progressOf = el => {
    const r = el.getBoundingClientRect();
    const total = r.height - innerHeight;
    return total > 0 ? clamp(-r.top / total) : (r.top < innerHeight / 2 ? 1 : 0);
  };

  /* ---------- 1. fruto ---------- */
  const fr = {
    el: $('#fruto'), left: $('#fruto .half.left'), right: $('#fruto .half.right'), skin: $('#fruto .skin'),
    seeds: $('#fruto .seeds'), stem: $('#fruto .stem'), glow: $('#fruto .sugar-glow'),
    copy: $('.fruto-copy'), headline: $('.headline'), answer: $('.fruto-answer'), cherry: $('.cherry'), hint: $('.scroll-hint')
  };
  function fruto(p) {
    const open = ease(seg(p, .18, .62));
    fr.skin.style.opacity = open > 0 ? 0 : 1;
    [fr.left, fr.right].forEach(h => h.style.opacity = open > 0 ? 1 : 0);
    fr.left.style.transform = `translateX(${-open * 85}px) rotate(${-open * 18}deg)`;
    fr.right.style.transform = `translateX(${open * 85}px) rotate(${open * 18}deg)`;
    fr.stem.style.transform = `translate(${open * 130}px, ${-open * 60}px) rotate(${open * 25}deg)`;
    fr.stem.style.opacity = 1 - open;
    fr.seeds.style.opacity = open;
    fr.seeds.style.transform = `scale(${lerp(.7, 1.08, open)})`;
    fr.glow.setAttribute('opacity', (open * .55).toFixed(3));
    fr.headline.style.opacity = 1 - seg(p, .1, .35) * .75;
    const ans = seg(p, .4, .6);
    fr.answer.style.opacity = ans;
    fr.answer.style.transform = `translateY(${(1 - ans) * 20}px)`;
    fr.el.style.setProperty('--p', p);
    fr.cherry.style.setProperty('--open', open);
    fr.hint.style.opacity = 1 - seg(p, 0, .08);
    // no fim a semente "desce" para o próximo capítulo
    const out = seg(p, .82, 1);
    fr.cherry.style.opacity = 1 - out;
    fr.copy.style.opacity = 1 - out;
  }

  /* ---------- 2. processo natural ---------- */
  const na = {
    el: $('#natural'), sun: $('#natural .sun'), sky: $('#natural .sky'), body: $('.dry-body'),
    hi: $('.dry-hi'), mid: $('.dry-mid'), lo: $('.dry-lo'), wr: $('.wrinkles'),
    fill: $('.meter-fill'), val: $('.sweet-val'), day: $('.day-num'), sugars: $('.sugars')
  };
  // partículas de açúcar
  const NS = 'http://www.w3.org/2000/svg';
  const parts = Array.from({ length: 26 }, (_, i) => {
    const c = document.createElementNS(NS, 'circle');
    const a = (i / 26) * Math.PI * 2 + Math.random() * .3;
    const r0 = 150 + Math.random() * 40;
    c.setAttribute('r', (2 + Math.random() * 3).toFixed(1));
    na.sugars.appendChild(c);
    return { c, a, r0, d: Math.random() * .35 };
  });
  function natural(p) {
    const t = seg(p, .05, .9);
    // sol cruza o céu
    na.sun.style.setProperty('--sx', lerp(8, 92, t));
    na.sun.style.setProperty('--sy', 70 - Math.sin(t * Math.PI) * 58);
    na.sky.style.background = `linear-gradient(180deg, rgba(255,200,110,${(Math.sin(t * Math.PI) * .22).toFixed(3)}), rgba(255,160,80,0) 70%)`;
    // fruto seca
    na.hi.setAttribute('stop-color', ramp([[0, '#ff6a5a'], [.5, '#b8443a'], [1, '#6a3a2a']], t));
    na.mid.setAttribute('stop-color', ramp([[0, '#d0222e'], [.5, '#7a1a2a'], [1, '#3b1d17']], t));
    na.lo.setAttribute('stop-color', ramp([[0, '#6e0d18'], [.5, '#3a0c12'], [1, '#1c0d09']], t));
    na.body.style.transform = `scale(${lerp(1, .84, t)})`;
    na.wr.setAttribute('opacity', seg(t, .35, 1).toFixed(3));
    // açúcar migra para o centro
    parts.forEach(o => {
      const k = clamp((t - o.d) / .6);
      const r = lerp(o.r0, 8, ease(k));
      o.c.setAttribute('cx', (200 + Math.cos(o.a + k * 1.2) * r).toFixed(1));
      o.c.setAttribute('cy', (200 + Math.sin(o.a + k * 1.2) * r).toFixed(1));
      o.c.setAttribute('opacity', (t > 0.02 ? (1 - k * .7) : 0).toFixed(2));
    });
    const s = Math.round(ease(t) * 100);
    na.fill.style.transform = `scaleX(${s / 100})`;
    na.val.textContent = s + '%';
    na.day.textContent = t < .3 ? 'Fruto maduro' : t < .65 ? 'Secando ao sol' : t < .95 ? 'Açúcares no grão' : 'Pronto para a seleção';
  }

  /* ---------- 4. torra ---------- */
  const to = {
    el: $('#torra'), body: $('.bean-body'), groove: $('.bean-groove'), bean: $('.bean'), label: $('.stage-label'),
    panel: $('.torra-panel'), warn: $('.torra-warn'), sweet: $('.bar.sweet b'), bitter: $('.bar.bitter b'),
    steps: $$('.roast-scale li'), stage: $('#torra .stage'), visual: $('.torra-visual')
  };
  const beanStops = [[0, '#8fa36a'], [.3, '#d8c27a'], [.55, '#b07a45'], [.75, '#6b3e22'], [1, '#22120a']];
  const grooveStops = [[0, '#5f7344'], [.3, '#a8904e'], [.55, '#7a4f2a'], [.75, '#3e2312'], [1, '#0d0603']];
  const names = [[.15, 'Grão verde'], [.42, 'Torra clara'], [.66, 'Canela'], [.86, 'Torra média ✦'], [1.01, 'Torra escura']];
  function roastT(p) {
    // 0 → .5: verde até média | .5 → .66: passa do ponto | .66–.72 segura | .72 → .86 volta | resto: final
    if (p < .5) return lerp(0, .75, ease(seg(p, .04, .5)));
    if (p < .66) return lerp(.75, 1, ease(seg(p, .5, .66)));
    if (p < .72) return 1;
    return lerp(1, .75, ease(seg(p, .72, .86)));
  }
  function torra(p) {
    const t = roastT(p);
    to.body.setAttribute('fill', ramp(beanStops, t));
    to.groove.setAttribute('stroke', ramp(grooveStops, t));
    to.el.style.setProperty('--t', t);
    to.el.style.setProperty('--heat', (Math.max(0, t - .2) * .55).toFixed(3));
    to.el.style.setProperty('--smoke', seg(t, .82, 1).toFixed(3));
    to.bean.style.setProperty('--spin', (p * 220).toFixed(1));
    to.bean.style.setProperty('--bs2', lerp(.92, 1.08, t).toFixed(3));
    to.label.textContent = names.find(n => t <= n[0])[1];
    const sweet = t <= .75 ? lerp(.12, .92, t / .75) : lerp(.92, .22, (t - .75) / .25);
    const bitter = t <= .75 ? lerp(.04, .16, t / .75) : lerp(.16, .95, (t - .75) / .25);
    to.sweet.style.setProperty('--v', sweet.toFixed(3));
    to.bitter.style.setProperty('--v', bitter.toFixed(3));
    let idx = 0; to.steps.forEach((li, i) => { if (t >= parseFloat(li.dataset.at) - .08) idx = i; });
    to.steps.forEach((li, i) => li.classList.toggle('on', i === idx));
    to.warn.classList.toggle('show', p > .56 && p < .8);
    to.panel.classList.toggle('final', p >= .86);
  }

  /* ---------- 7. xícara ---------- */
  const xi = { el: $('#xicara'), coffee: $('.coffee'), steam: $('.steam'), parts: ['.x1', '.x2', '.x3', '.x-cta'].map(s => $(s)) };
  function xicara(p) {
    const f = ease(seg(p, .05, .6));
    xi.coffee.setAttribute('y', lerp(240, 62, f).toFixed(1));
    xi.steam.style.setProperty('--steam', seg(p, .45, .7));
    const at = [.08, .45, .6, .7];
    xi.parts.forEach((el, i) => el.classList.toggle('show', p >= at[i]));
  }

  const renderers = { fruto, natural, torra, xicara };

  /* ---------- barra de progresso + etapas ---------- */
  const bar = $('.progress b');
  const navLinks = $$('.journey a');
  const order = navLinks.map(a => a.dataset.step);
  const stepEls = order.map(id => $('#' + id));
  const floatBuy = $('.float-buy');
  const topbar = $('.topbar');

  /* ---------- parallax do produtor ---------- */
  const farmer = $('.farmer'), farmerWrap = $('.farmer-wrap');

  let ticking = false;
  function frame() {
    ticking = false;
    if (!reduced) scenes.forEach(s => renderers[s.dataset.scene](progressOf(s)));
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${clamp(scrollY / max)})`;
    // etapa atual
    let cur = 0;
    stepEls.forEach((el, i) => { if (el.getBoundingClientRect().top <= innerHeight * .5) cur = i; });
    navLinks.forEach((a, i) => { a.classList.toggle('on', i === cur); a.classList.toggle('done', i < cur); });
    floatBuy.classList.toggle('show', scrollY > innerHeight * .8);
    topbar.classList.toggle('solid', scrollY > innerHeight * 3);
    const fr2 = farmerWrap.getBoundingClientRect();
    if (fr2.bottom > 0 && fr2.top < innerHeight) farmer.style.setProperty('--py', (fr2.top * -.18).toFixed(1));
  }
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  if (reduced) { fruto(.6); natural(1); torra(1); xicara(1); }
  frame();

  /* ---------- revelar ao entrar na tela ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .18 });
  $$('.reveal, .perfil-inner').forEach(el => io.observe(el));

  /* ---------- lupa do classificador ---------- */
  const lensStage = $('.lens-stage'), lens = $('.lens'), lensImg = $('.lens-stage img');
  const ZOOM = 2.2;
  let auto = true, autoT = 0;
  function placeLens(x, y) {
    const w = lensStage.clientWidth, h = lensStage.clientHeight;
    lens.style.setProperty('--lx', x + 'px');
    lens.style.setProperty('--ly', y + 'px');
    lens.style.setProperty('--bs', `${w * ZOOM}px ${h * ZOOM}px`);
    const lw = lens.offsetWidth / 2;
    lens.style.setProperty('--bp', `${-(x * ZOOM - lw)}px ${-(y * ZOOM - lw)}px`);
  }
  lens.style.setProperty('--src', `url(${lensImg.currentSrc || lensImg.src})`);
  lensImg.addEventListener('load', () => lens.style.setProperty('--src', `url(${lensImg.currentSrc || lensImg.src})`));
  const move = e => {
    auto = false;
    const r = lensStage.getBoundingClientRect();
    const pt = e.touches ? e.touches[0] : e;
    placeLens(clamp(pt.clientX - r.left, 0, r.width), clamp(pt.clientY - r.top, 0, r.height));
  };
  lensStage.addEventListener('pointermove', move);
  lensStage.addEventListener('touchmove', move, { passive: true });
  lensStage.addEventListener('pointerleave', () => { auto = true; });
  (function wander(ts) {
    if (auto && !reduced) {
      autoT = ts / 2600;
      const w = lensStage.clientWidth, h = lensStage.clientHeight;
      placeLens(w * (.5 + Math.cos(autoT) * .22), h * (.55 + Math.sin(autoT * 1.7) * .18));
    }
    requestAnimationFrame(wander);
  })(0);
  if (reduced) placeLens(lensStage.clientWidth * .5, lensStage.clientHeight * .55);

  /* ---------- formatos ---------- */
  const products = {
    graos: {
      img: 'img/prod-graos.webp', alt: 'Embalagem Café Cortez em grãos',
      title: 'Para quem mói na hora',
      text: 'A escolha perfeita para a sua máquina de espresso e moagem em casa. Use 10g de Café Cortez para cada 100ml de água. Prefira água filtrada ou mineral.',
      methods: ['Espresso', 'Moagem em casa', '250g', '1kg']
    },
    moido: {
      img: 'img/prod-moido.webp', alt: 'Embalagem Café Cortez moído',
      title: 'Pronto para o coador',
      text: 'A praticidade do dia a dia, com a moagem média ideal para o seu filtro de papel, V60 ou prensa francesa. Use 10g para cada 100ml de água e escalde o filtro antes.',
      methods: ['Filtro de papel', 'V60', 'Prensa francesa', '250g', '1kg']
    },
    drip: {
      img: 'img/prod-drip.webp', alt: 'Caixa Café Cortez Drip Coffee com 10 sachês',
      title: 'Seu café especial em qualquer lugar',
      text: 'Ideal para viagens e para o escritório. Use 80ml de água para uma bebida encorpada ou 110ml para uma bebida mais suave.',
      methods: ['Viagem', 'Escritório', '10 sachês']
    }
  };
  const tabs = $$('.ritual-tabs button'), pack = $('.pack');
  const rTitle = $('.r-title'), rText = $('.r-text'), rMethods = $('.r-methods');
  function showProduct(key, animate = true) {
    const d = products[key];
    tabs.forEach(b => b.setAttribute('aria-selected', b.dataset.p === key));
    rTitle.textContent = d.title; rText.textContent = d.text;
    rMethods.innerHTML = d.methods.map(m => `<li>${m}</li>`).join('');
    if (!animate) { pack.src = d.img; pack.alt = d.alt; return; }
    pack.classList.add('swap');
    setTimeout(() => { pack.src = d.img; pack.alt = d.alt; pack.onload = () => pack.classList.remove('swap'); }, 260);
  }
  tabs.forEach(b => b.addEventListener('click', () => showProduct(b.dataset.p)));
  showProduct('graos', false);
  // inclinação 3D com o mouse
  const packStage = $('.pack-stage');
  packStage.addEventListener('pointermove', e => {
    const r = packStage.getBoundingClientRect();
    pack.style.setProperty('--rx', ((e.clientX - r.left) / r.width - .5) * 24);
    pack.style.setProperty('--ry', -((e.clientY - r.top) / r.height - .5) * 16);
  });
  packStage.addEventListener('pointerleave', () => { pack.style.setProperty('--rx', 0); pack.style.setProperty('--ry', 0); });
  // pré-carrega as outras embalagens
  Object.values(products).forEach(d => { const i = new Image(); i.src = d.img; });

  /* ---------- calculadora ---------- */
  const ml = $('#ml'), outMl = $('.out-ml'), outG = $('.out-g');
  const calc = () => {
    const v = +ml.value;
    outMl.textContent = v; outG.textContent = Math.round(v / 10);
    ml.style.setProperty('--fill', ((v - ml.min) / (ml.max - ml.min) * 100) + '%');
  };
  ml.addEventListener('input', calc); calc();
})();
