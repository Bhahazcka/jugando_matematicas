const App = (() => {
  const STORAGE_KEY = 'techrep_jugando_matematicas_v4';
  let state = {
    grade: 'inicial_4',
    deptId: null,
    nickname: 'Amiguito',
    progress: {},
    sessionMinutes: 0,
    accompaniedSessions: 0,
    studyDays: new Array(),
    stats: { firstTryHits: 0, totalHits: 0, totalMistakes: 0, resilienceWins: 0, totalExercises: 0 }
  };
  let currentGame = { skill: null, stepIndex: 0, totalSteps: 5, items: new Array(), startTime: 0, touchCounted: 0 };
  let confettiParticles = new Array();
  let confettiAnimating = false;

  const CONTEXT_VISUALS = new Array(
    { match: /salteña/i, icon: '🥟', name: 'salteñas' },
    { match: /empanada/i, icon: '🥟', name: 'empanadas' },
    { match: /choclo/i, icon: '🌽', name: 'choclos' },
    { match: /api|vaso/i, icon: '🥤', name: 'vasos de api' },
    { match: /cohete/i, icon: '🚀', name: 'cohetes' },
    { match: /juguete/i, icon: '🧸', name: 'juguetes' },
    { match: /figurita|tapita/i, icon: '🔵', name: 'tapitas' },
    { match: /ficha/i, icon: '🟡', name: 'fichas' },
    { match: /canasta|fruta/i, icon: '🍎', name: 'frutas' },
    { match: /moneda|ahorro|boliviano|bs/i, icon: '🪙', name: 'monedas' },
    { match: /papa|bolsa/i, icon: '🥔', name: 'papas' },
    { match: /canica|trompo/i, icon: '🔮', name: 'canicas' },
    { match: /globo/i, icon: '🎈', name: 'globos' },
    { match: /zapato/i, icon: '👟', name: 'zapatos' },
    { match: /palito/i, icon: '🥢', name: 'palitos' },
    { match: /pizza|queso/i, icon: '🍕', name: 'porciones' }
  );

  function getSkillVisual(skill, dept) {
    const text = (skill.context || '') + ' ' + (skill.title || '');
    for (const entry of CONTEXT_VISUALS) {
      if (entry.match.test(text)) return { icon: entry.icon, name: entry.name };
    }
    return { icon: dept.objectIcon, name: dept.objectName };
  }

  function makeEl(tag, cls, text) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  function isFem(obj) { return /as$/i.test(String(obj || '').trim()); }
  function artPl(obj) { return isFem(obj) ? 'las' : 'los'; }
  function cuantosW(obj) { return isFem(obj) ? 'Cuántas' : 'Cuántos'; }
  function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
  function shuffle(arr) { return [...arr].sort(() => Math.random() - 0.5); }

  function makeChoices(ans, minVal = 0, step = 1) {
    const s = new Set(new Array(ans));
    for (const off of shuffle(new Array(step, -step, step * 2, -step * 2, 1, 2, 3))) {
      const c = ans + off;
      if (c >= minVal && c !== ans) s.add(c);
      if (s.size >= 3) break;
    }
    while (s.size < 3) s.add(ans + s.size + 1);
    return shuffle(Array.from(s));
  }

  function loadState() {
    try {
      const d = localStorage.getItem(STORAGE_KEY);
      if (d) state = { ...state, ...JSON.parse(d) };
    } catch (e) {}
  }

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
  }

  function speak(t) { try { if (window.AudioEngine && AudioEngine.speak) AudioEngine.speak(t); } catch (e) {} }
  function sound(fn, a) { try { if (window.AudioEngine && AudioEngine[fn]) AudioEngine[fn](a); } catch (e) {} }
const App = (() => {
  const STORAGE_KEY = 'techrep_jugando_matematicas_v4';
  let state = {
    grade: 'inicial_4',
    deptId: null,
    nickname: 'Amiguito',
    progress: {},
    sessionMinutes: 0,
    accompaniedSessions: 0,
    studyDays: new Array(),
    stats: { firstTryHits: 0, totalHits: 0, totalMistakes: 0, resilienceWins: 0, totalExercises: 0 }
  };
  let currentGame = { skill: null, stepIndex: 0, totalSteps: 5, items: new Array(), startTime: 0, touchCounted: 0 };
  let confettiParticles = new Array();
  let confettiAnimating = false;

  const CONTEXT_VISUALS = new Array(
    { match: /salteña/i, icon: '🥟', name: 'salteñas' },
    { match: /empanada/i, icon: '🥟', name: 'empanadas' },
    { match: /choclo/i, icon: '🌽', name: 'choclos' },
    { match: /api|vaso/i, icon: '🥤', name: 'vasos de api' },
    { match: /cohete/i, icon: '🚀', name: 'cohetes' },
    { match: /juguete/i, icon: '🧸', name: 'juguetes' },
    { match: /figurita|tapita/i, icon: '🔵', name: 'tapitas' },
    { match: /ficha/i, icon: '🟡', name: 'fichas' },
    { match: /canasta|fruta/i, icon: '🍎', name: 'frutas' },
    { match: /moneda|ahorro|boliviano|bs/i, icon: '🪙', name: 'monedas' },
    { match: /papa|bolsa/i, icon: '🥔', name: 'papas' },
    { match: /canica|trompo/i, icon: '🔮', name: 'canicas' },
    { match: /globo/i, icon: '🎈', name: 'globos' },
    { match: /zapato/i, icon: '👟', name: 'zapatos' },
    { match: /palito/i, icon: '🥢', name: 'palitos' },
    { match: /pizza|queso/i, icon: '🍕', name: 'porciones' }
  );

  function getSkillVisual(skill, dept) {
    const text = (skill.context || '') + ' ' + (skill.title || '');
    for (const entry of CONTEXT_VISUALS) {
      if (entry.match.test(text)) return { icon: entry.icon, name: entry.name };
    }
    return { icon: dept.objectIcon, name: dept.objectName };
  }

  function makeEl(tag, cls, text) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  function isFem(obj) { return /as$/i.test(String(obj || '').trim()); }
  function artPl(obj) { return isFem(obj) ? 'las' : 'los'; }
  function cuantosW(obj) { return isFem(obj) ? 'Cuántas' : 'Cuántos'; }
  function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
  function shuffle(arr) { return [...arr].sort(() => Math.random() - 0.5); }

  function makeChoices(ans, minVal = 0, step = 1) {
    const s = new Set(new Array(ans));
    for (const off of shuffle(new Array(step, -step, step * 2, -step * 2, 1, 2, 3))) {
      const c = ans + off;
      if (c >= minVal && c !== ans) s.add(c);
      if (s.size >= 3) break;
    }
    while (s.size < 3) s.add(ans + s.size + 1);
    return shuffle(Array.from(s));
  }

  function loadState() {
    try {
      const d = localStorage.getItem(STORAGE_KEY);
      if (d) state = { ...state, ...JSON.parse(d) };
    } catch (e) {}
  }

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
  }

  function speak(t) { try { if (window.AudioEngine && AudioEngine.speak) AudioEngine.speak(t); } catch (e) {} }
  function sound(fn, a) { try { if (window.AudioEngine && AudioEngine[fn]) AudioEngine[fn](a); } catch (e) {} }
  function openSkillsMap(silent = false) {
    const d = TECHREP_DATA.departments.find((x) => x.id === state.deptId) || TECHREP_DATA.departments.at(0);
    const skills = TECHREP_DATA.skills.filter((s) => s.grade === state.grade);
    const rep = typeof TechRepAnalytics !== 'undefined' ? TechRepAnalytics.generateReport(state) : null;

    const hIcon = document.getElementById('hud-guide-icon');
    const hName = document.getElementById('hud-player-name');
    const hGrade = document.getElementById('hud-grade-label');
    const hStars = document.getElementById('hud-stars-count');
    if (hIcon) hIcon.textContent = d.emoji;
    if (hName) hName.textContent = state.nickname;
    if (hGrade) hGrade.textContent = TECHREP_DATA.grades[state.grade] + ' · ' + d.name + (rep ? ' · Día ' + rep.projectedDay + '/200' : '');
    const masteredInGrade = skills.filter((s) => ((state.progress[s.id] || {}).levelIndex || 0) >= 3).length;
    if (hStars) hStars.textContent = masteredInGrade + ' / ' + skills.length + ' ⭐';

    const nextSkill = getNextCorrelativeSkill(skills);
    const list = document.getElementById('skills-path-list');
    if (list) {
      list.innerHTML = '';
      const banner = makeEl('div', 'hero-launch-banner');
      banner.style.gridColumn = '1 / -1';
      banner.style.background = '#0F4C81';
      banner.style.color = '#ffffff';
      banner.style.borderRadius = '20px';
      banner.style.padding = '16px';
      banner.style.display = 'flex';
      banner.style.justifyContent = 'space-between';
      banner.style.alignItems = 'center';
      banner.style.flexWrap = 'wrap';
      banner.style.gap = '12px';

      const infoWrap = makeEl('div', '');
      const nextLvl = Math.min(4, ((state.progress[nextSkill.id] || {}).levelIndex || 0) + 1);
      const tag = makeEl('div', '', 'RUTA CORRELATIVA · ETAPA ' + nextLvl + ' DE 4');
      tag.style.fontSize = '0.78rem';
      tag.style.fontWeight = '800';
      tag.style.color = '#FFD166';
      const ttl = makeEl('div', '', 'Siguiente: ' + nextSkill.id + ' · ' + nextSkill.title);
      ttl.style.fontSize = '1.1rem';
      ttl.style.fontWeight = '900';
      const sub = makeEl('div', '', 'Contexto: ' + nextSkill.context + ' (4 etapas por tema en el año escolar)');
      sub.style.fontSize = '0.84rem';
      infoWrap.appendChild(tag);
      infoWrap.appendChild(ttl);
      infoWrap.appendChild(sub);
      banner.appendChild(infoWrap);

      const goBtn = makeEl('button', 'primary-cta', '▶️ Continuar Ruta');
      goBtn.type = 'button';
      goBtn.onclick = () => startSkillSession(nextSkill);
      banner.appendChild(goBtn);
      list.appendChild(banner);
      skills.forEach((sk, idx) => {
        const prog = state.progress[sk.id] || { levelIndex: 0 };
        const lvl = TECHREP_DATA.masteryLevels.at(prog.levelIndex) || TECHREP_DATA.masteryLevels.at(0);
        const vis = getSkillVisual(sk, d);
        const isCurrent = sk.id === nextSkill.id;
        const prevDone = idx === 0 || ((state.progress[skills.at(idx - 1).id] || {}).levelIndex || 0) >= 1;
        const bim = typeof TechRepAnalytics !== 'undefined' ? TechRepAnalytics.getBimesterForIndex(idx, skills.length) : 1;

        const card = makeEl('div', 'skill-card');
        if (isCurrent) {
          card.style.border = '3px solid #06D6A0';
          card.style.background = '#F2FDF9';
        } else if (!prevDone) {
          card.style.opacity = '0.62';
        }

        const meta = makeEl('div', 'skill-meta');
        meta.appendChild(makeEl('span', 'skill-code-badge', sk.id + ' · ' + bim + '.º Bim · Bloque ' + sk.block + (isCurrent ? ' · 👉 SIGUE ESTE' : '')));
        meta.appendChild(makeEl('span', 'skill-title', vis.icon + ' ' + sk.title));
        meta.appendChild(makeEl('span', 'skill-context', sk.context + ' · Etapa ' + prog.levelIndex + '/4'));

        const pill = makeEl('div', 'mastery-pill');
        const icDiv = makeEl('div', '', lvl.icon);
        icDiv.style.fontSize = '1.5rem';
        pill.appendChild(icDiv);
        pill.appendChild(makeEl('div', '', lvl.label));

        card.appendChild(meta);
        card.appendChild(pill);
        card.onclick = () => {
          if (!prevDone) {
            sound('playGentleRetry');
            speak('Primero demos un primer paso en ' + skills.at(idx - 1).title + ' para seguir el orden.');
            return;
          }
          startSkillSession(sk);
        };
        list.appendChild(card);
      });
    }

    const tip = document.getElementById('adult-tip-text');
    if (tip && nextSkill) tip.textContent = 'Consejo en casa (' + nextSkill.id + '): ' + nextSkill.homeTip;
    switchView('view-map');
    if (!silent) speak('¡Muy bien, ' + state.nickname + '! Toca el botón verde para continuar con ' + nextSkill.title);
  }

  function speakAdultTip() {
    const tip = document.getElementById('adult-tip-text');
    if (tip) speak(tip.textContent);
  }
  function buildSessionItems(skill, dept) {
    const items = new Array();
    const vis = getSkillVisual(skill, dept);
    const icon = vis.icon;
    const obj = vis.name;
    const art = artPl(obj);
    const cuantos = cuantosW(obj);
    const gt = skill.gameType || 'arithmetic';
    const stageLvl = ((state.progress[skill.id] || {}).levelIndex || 0) + 1;

    for (let i = 0; i < 5; i++) {
      if (gt === 'compare_baskets') {
        const few = skill.id === 'I4-01' ? 1 : randInt(1, 3);
        const many = randInt(5, Math.min(10, (skill.max || 8) + (stageLvl > 2 ? 2 : 0)));
        const askMore = i % 2 === 0;
        const leftMany = Math.random() > 0.5;
        items.push({
          type: 'compare_baskets',
          prompt: askMore ? 'Toca donde hay MÁS ' + obj : 'Toca donde hay MENOS ' + obj,
          leftCount: leftMany ? many : few,
          rightCount: leftMany ? few : many,
          correctSide: askMore ? (leftMany ? 'left' : 'right') : (leftMany ? 'right' : 'left'),
          icon,
          teachText: 'En un grupo hay ' + few + ' y en el otro ' + many + '. ¡Intenta de nuevo!'
        });
      } else if (gt === 'touch_count') {
        const minC = stageLvl >= 3 ? 4 : 2;
        const target = randInt(minC, Math.min(skill.max || 5, 10));
        items.push({
          type: 'touch_count',
          prompt: 'Toca ' + art + ' ' + target + ' ' + obj + ' uno por uno para contarlos',
          targetCount: target,
          icon,
          teachText: 'Toca cada ' + icon + ' despacio hasta llegar a ' + target + '.'
        });
      } else if (gt === 'visual_count_choice' || gt === 'number_recognition') {
        const count = randInt(1, Math.min(skill.max || 10, 12));
        items.push({
          type: 'choice',
          prompt: gt === 'number_recognition' ? 'Toca el número ' + count : '¿' + cuantos + ' ' + obj + ' hay en total?',
          visualText: gt === 'number_recognition' ? '🔢' : icon.repeat(count),
          visualSize: gt === 'number_recognition' ? '3rem' : '2.2rem',
          answer: String(count),
          choices: makeChoices(count, 0, 1).map(String),
          teachText: 'Cuenta uno por uno: hay ' + count + ' ' + obj + '.'
        });
      } else if (gt === 'shapes_colors') {
        const shapes = new Array({ name: 'Círculo rojo', v: '🔴' }, { name: 'Cuadrado azul', v: '🟦' }, { name: 'Triángulo amarillo', v: '🔺' });
        const t = shapes.at(i % shapes.length);
        items.push({ type: 'choice', prompt: '¿Qué figura ves en pantalla?', visualText: t.v, visualSize: '4.2rem', answer: t.name, choices: shuffle(shapes.map((s) => s.name)), teachText: 'Es un ' + t.name + '.' });
      } else if (gt === 'aguayo_pattern') {
        const pats = new Array(
          { seq: new Array('🦙', '🌽', '🦙', '🌽'), ans: '🦙', opts: new Array('🦙', '🌽', '🍊') },
          { seq: new Array('🔴', '🟡', '🟢', '🔴', '🟡'), ans: '🟢', opts: new Array('🟢', '🔴', '🔵') },
          { seq: new Array('☀️', '🌙', '☀️', '🌙'), ans: '☀️', opts: new Array('☀️', '🌙', '⭐') }
        );
        const p = pats.at(i % pats.length);
        items.push({ type: 'choice', prompt: 'Completa el tejido de aguayo: ¿qué figura sigue?', visualText: p.seq.join(' · ') + ' · ❓', visualSize: '2.2rem', answer: p.ans, choices: shuffle(p.opts), teachText: 'Sigue ' + p.ans + '.' });
      } else {
        items.push(buildMoreInitAndPrimary(skill, dept, i, icon, obj, cuantos));
      }
    }
    return items;
  }
  function buildMoreInitAndPrimary(skill, dept, i, icon, obj, cuantos) {
    const gt = skill.gameType;
    if (gt === 'ordinals') {
      const anims = new Array('🦙', '🦜', '🐬', '🦩', '🦖');
      const maxP = Math.min(skill.max || 5, 5);
      const pos = randInt(1, maxP);
      const lbls = new Array('1.º (Primero)', '2.º (Segundo)', '3.º (Tercero)', '4.º (Cuarto)', '5.º (Quinto)');
      return { type: 'choice', prompt: 'Mira la fila de izquierda a derecha. ¿Qué lugar ocupa ' + anims.at(pos - 1) + '?', visualText: anims.slice(0, maxP).join('   '), visualSize: '2.4rem', answer: lbls.at(pos - 1), choices: shuffle(lbls.slice(0, Math.max(3, maxP))).slice(0, 3), teachText: 'Está en el ' + lbls.at(pos - 1) + '.' };
    }
    if (gt === 'before_after' || gt === 'order_numbers' || gt === 'sequence_step') {
      const step = skill.step || 1;
      const base = step < 0 ? randInt(4, 10) : randInt(2, Math.max(5, (skill.max || 20) - Math.abs(step) * 3));
      const n1 = base, n2 = base + step, n3 = base + step * 2;
      return { type: 'choice', prompt: step < 0 ? 'Cuenta regresiva ' + icon + ': ' + n1 + ', ' + n2 + ', ___' : 'Completa la serie: ' + n1 + ', ' + n2 + ', ___', visualText: (step < 0 ? icon + ' ' : '') + n1 + ' ➔ ' + n2 + ' ➔ ?', visualSize: '2.1rem', answer: String(n3), choices: makeChoices(n3, 0, Math.abs(step)).map(String), teachText: 'Sigue ' + n3 + '.' };
    }
    if (gt === 'make_target') {
      const target = skill.target || 10, a = randInt(1, target - 1), ans = target - a;
      return { type: 'choice', prompt: 'Tienes ' + a + ' ' + obj + '. ¿' + cuantos + ' faltan para completar ' + target + '?', visualText: icon.repeat(a) + ' + ❓ = ' + target, visualSize: '2rem', answer: String(ans), choices: makeChoices(ans, 1, 1).map(String), teachText: a + ' + ' + ans + ' = ' + target + '.' };
    }
    if (gt === 'add_sub_visual') {
      const isSub = skill.mode === 'sub' || (skill.id === 'I4-09' && i % 2 === 1), a = randInt(3, 6), b = skill.id === 'I4-09' ? 1 : randInt(1, Math.min(4, a - 1)), ans = isSub ? a - b : a + b;
      return { type: 'choice', prompt: isSub ? 'Tenías ' + a + ' ' + obj + ' y vendiste ' + b + '. ¿' + cuantos + ' quedan?' : 'Junta ' + a + ' ' + obj + ' con ' + b + ' más. ¿' + cuantos + ' hay?', visualText: icon.repeat(a) + (isSub ? ' ➖ ' : ' ➕ ') + icon.repeat(b), visualSize: '2rem', answer: String(ans), choices: makeChoices(ans, 0, 1).map(String), teachText: isSub ? a + ' menos ' + b + ' son ' + ans + '.' : a + ' más ' + b + ' son ' + ans + '.' };
    }
    if (gt === 'number_line') {
      const start = randInt(2, 10), jump = randInt(2, 6), ans = start + jump;
      return { type: 'choice', prompt: 'La rana está en el ' + start + ' y da un salto de +' + jump + '. ¿A qué número llega?', visualText: '🐸 ' + start + ' ➔ (+' + jump + ') ➔ 🏁 ?', visualSize: '1.6rem', answer: String(ans), choices: makeChoices(ans, 1, 1).map(String), teachText: 'Llegas al ' + ans + '.' };
    }
    if (gt === 'compare_signs') {
      const max = skill.max || 100, a = randInt(5, max), b = i === 2 ? a : randInt(5, max), sign = a > b ? '>' : (a < b ? '<' : '=');
      return { type: 'choice', prompt: 'Elige el signo correcto:', visualText: a + '  ( ? )  ' + b, visualSize: '2.3rem', answer: sign, choices: new Array('<', '>', '='), teachText: a + ' ' + sign + ' ' + b + '.' };
    }
    if (gt === 'place_value') {
      const max = skill.max || 99, num = randInt(max >= 1000 ? 1200 : (max >= 100 ? 120 : 14), max);
      const u = num % 10, d = Math.floor((num % 100) / 10), c = Math.floor((num % 1000) / 100);
      const askC = max >= 100 && i % 3 === 0, askD = !askC && i % 2 === 0;
      const label = askC ? 'CENTENAS' : (askD ? 'DECENAS' : 'UNIDADES'), ans = askC ? c : (askD ? d : u);
      return { type: 'choice', prompt: 'En el número ' + num + ', ¿cuántas ' + label + ' hay?', visualText: String(num), visualSize: '2.6rem', answer: String(ans), choices: makeChoices(ans, 0, 1).map(String), teachText: 'Tiene ' + ans + ' ' + label.toLowerCase() + '.' };
    }
    return buildPrimaryMathAndGeo(skill, dept, i, icon, obj, cuantos);
  }
  function buildPrimaryMathAndGeo(skill, dept, i, icon, obj, cuantos) {
    const gt = skill.gameType;
    if (gt === 'even_odd') {
      const n = randInt(4, 50), isEven = n % 2 === 0;
      return { type: 'choice', prompt: 'El número ' + n + ', ¿es PAR o IMPAR?', visualText: String(n), visualSize: '2.6rem', answer: isEven ? 'Par' : 'Impar', choices: new Array('Par', 'Impar'), teachText: isEven ? n + ' es Par.' : n + ' es Impar.' };
    }
    if (gt === 'rounding') {
      const base = randInt(1, 8) * 100, extra = randInt(12, 88), n = base + extra, ans = extra >= 50 ? base + 100 : base;
      return { type: 'choice', prompt: 'Redondea Bs ' + n + ' a la centena más cercana:', visualText: 'Bs ' + n + ' ≈ ?', visualSize: '2.3rem', answer: 'Bs ' + ans, choices: shuffle(new Array('Bs ' + base, 'Bs ' + (base + 100), 'Bs ' + (base + 50))), teachText: 'Se redondea a Bs ' + ans + '.' };
    }
    if (gt === 'bolivian_money') {
      const lvl = skill.level || 1;
      if (lvl === 1) {
        const coins = new Array(1, 2, 5), a = coins.at(i % 3), b = coins.at((i + 1) % 3), ans = a + b;
        return { type: 'choice', prompt: 'Tienes una moneda de Bs ' + a + ' y otra de Bs ' + b + '. ¿Cuánto dinero tienes?', visualText: '🪙 Bs ' + a + ' + 🪙 Bs ' + b, visualSize: '1.9rem', answer: 'Bs ' + ans, choices: makeChoices(ans, 1, 1).map((x) => 'Bs ' + x), teachText: 'Bs ' + ans + '.' };
      }
      const bill = lvl >= 4 ? 100 : (lvl === 3 ? 50 : 20), cost = lvl >= 4 ? randInt(35, 85) : (lvl === 3 ? randInt(15, 40) : randInt(6, 17)), change = bill - cost;
      return { type: 'choice', prompt: 'Pagas Bs ' + cost + ' con un billete de Bs ' + bill + '. ¿Cuánto es tu vuelto?', visualText: '💵 Bs ' + bill + ' ➖ 🛍️ Bs ' + cost, visualSize: '1.8rem', answer: 'Bs ' + change, choices: makeChoices(change, 1, 2).map((x) => 'Bs ' + x), teachText: 'Tu vuelto es Bs ' + change + '.' };
    }
    if (gt === 'clock_time') {
      const h = randInt(1, 11), mins = skill.level === 1 ? (i % 2 === 0 ? '00' : '30') : (i % 2 === 0 ? '15' : '45'), ans = h + ':' + mins;
      return { type: 'choice', prompt: skill.level === 3 ? 'La clase empezó a las ' + h + ':00 y duró ' + mins + ' minutos. ¿A qué hora terminó?' : '¿Qué hora marca el reloj?', visualText: '🕒 ' + ans, visualSize: '2.4rem', answer: ans, choices: shuffle(new Array(ans, (h + 1) + ':' + mins, h + ':' + (mins === '00' ? '30' : '00'))), teachText: 'La hora es ' + ans + '.' };
    }
    if (gt === 'fractions_visual' || gt === 'fractions_compare' || gt === 'fractions_same_den') {
      const den = (new Array(2, 3, 4)).at(i % 3), num = randInt(1, den - 1);
      if (gt === 'fractions_same_den') {
        const a = 1, b = randInt(1, 2);
        return { type: 'choice', prompt: 'Suma las porciones: ' + a + '/4 + ' + b + '/4 = ?', visualText: '🍕 ' + a + '/4 + ' + b + '/4', visualSize: '2.1rem', answer: (a + b) + '/4', choices: shuffle(new Array((a + b) + '/4', (a + b) + '/8', '4/4')), teachText: 'La suma es ' + (a + b) + '/4.' };
      }
      const bar = Array.from({ length: den }, (_, idx) => (idx < num ? '🟧' : '⬜')).join('');
      return { type: 'choice', prompt: '¿Qué fracción representa la parte pintada de naranja?', visualText: bar, visualSize: '2.3rem', answer: num + '/' + den, choices: shuffle(new Array(num + '/' + den, den + '/' + num, '1/' + (den + 1))), teachText: 'Representa ' + num + '/' + den + '.' };
    }
    if (gt === 'perimeter') {
      const w = randInt(3, 9), h = i % 2 === 0 ? w : randInt(2, 6), per = 2 * (w + h);
      return { type: 'choice', prompt: i % 2 === 0 ? 'Un cuadrado tiene lados de ' + w + ' m. ¿Cuál es su perímetro?' : 'Un rectángulo mide ' + w + ' m de largo y ' + h + ' m de ancho. ¿Cuál es su perímetro?', visualText: '📐 ' + w + ' m × ' + h + ' m', visualSize: '2.1rem', answer: per + ' m', choices: makeChoices(per, 4, 2).map((x) => x + ' m'), teachText: 'El perímetro es ' + per + ' m.' };
    }
    if (gt === 'geometry_2d' || gt === 'geometry_3d') {
      const bank = gt === 'geometry_3d'
        ? new Array({ q: '¿Qué cuerpo geométrico tiene forma de pelota?', v: '⚽', a: 'Esfera', opts: new Array('Esfera', 'Cubo', 'Cilindro') }, { q: '¿Qué cuerpo tiene 6 caras cuadradas como un dado?', v: '🎲', a: 'Cubo', opts: new Array('Cubo', 'Cono', 'Esfera') }, { q: '¿Qué cuerpo tiene forma de lata o vaso?', v: '🥫', a: 'Cilindro', opts: new Array('Cilindro', 'Pirámide', 'Cubo') })
        : new Array({ q: '¿Cuántos lados tiene un triángulo?', v: '🔺', a: '3 lados', opts: new Array('3 lados', '4 lados', '5 lados') }, { q: '¿Cuántos vértices tiene un cuadrado?', v: '🟧', a: '4 vértices', opts: new Array('4 vértices', '3 vértices', '6 vértices') }, { q: '¿Qué figura tiene 4 ángulos rectos de 90°?', v: '🖼️', a: 'Rectángulo', opts: new Array('Rectángulo', 'Triángulo', 'Círculo') });
      const item = bank.at(i % bank.length);
      return { type: 'choice', prompt: item.q, visualText: item.v, visualSize: '3.5rem', answer: item.a, choices: shuffle(item.opts), teachText: 'Es ' + item.a + '.' };
    }
    if (gt === 'measurement') {
      const isLen = skill.unit === 'length';
      return { type: 'choice', prompt: isLen ? '¿Cuántos centímetros tiene 1 metro?' : '¿Cuántos gramos tiene 1 kilogramo (1 kg)?', visualText: isLen ? '📏 1 m = ? cm' : '⚖️ 1 kg = ? g', visualSize: '2.4rem', answer: isLen ? '100 cm' : '1.000 g', choices: isLen ? shuffle(new Array('100 cm', '10 cm', '50 cm')) : shuffle(new Array('1.000 g', '100 g', '500 g')), teachText: isLen ? '1 metro = 100 cm.' : '1 kg = 1.000 g.' };
    }
    if (gt === 'probability') {
      const cases = new Array({ q: 'Si solo hay bolillas rojas en la bolsa, sacar una roja es:', a: 'Seguro', opts: new Array('Seguro', 'Imposible', 'Poco posible') }, { q: 'Que mañana llueva es un evento:', a: 'Posible', opts: new Array('Posible', 'Imposible', 'Seguro') }, { q: 'Que un perro vuele como avión es:', a: 'Imposible', opts: new Array('Imposible', 'Seguro', 'Posible') });
      const c = cases.at(i % cases.length);
      return { type: 'choice', prompt: c.q, visualText: '🎲', visualSize: '2.8rem', answer: c.a, choices: shuffle(c.opts), teachText: 'Es ' + c.a + '.' };
    }
    if (gt === 'pictogram') {
      const v1 = randInt(3, 7), v2 = randInt(2, 6);
      return { type: 'choice', prompt: 'Según la tabla, ¿cuántos votos suman ' + icon + ' y 🍎?', visualText: icon + ': ' + '⭐'.repeat(v1) + ' (' + v1 + ')  |  🍎: ' + '⭐'.repeat(v2) + ' (' + v2 + ')', visualSize: '1.4rem', answer: String(v1 + v2), choices: makeChoices(v1 + v2, 2, 1).map(String), teachText: v1 + ' + ' + v2 + ' = ' + (v1 + v2) + '.' };
    }
    if (gt === 'mult_visual' || gt === 'division_visual' || gt === 'division_remainder') {
      if (gt === 'division_remainder') {
        const div = randInt(3, 5), q = randInt(2, 4), rem = randInt(1, div - 1), total = div * q + rem;
        return { type: 'choice', prompt: 'Repartes ' + total + ' ' + obj + ' entre ' + div + ' amigos. ¿' + cuantos + ' SOBRAN?', visualText: total + ' ÷ ' + div, visualSize: '2rem', answer: String(rem), choices: makeChoices(rem, 0, 1).map(String), teachText: 'Sobran ' + rem + '.' };
      }
      if (gt === 'division_visual') {
        const g = randInt(2, 5), p = randInt(2, 6), total = g * p;
        return { type: 'choice', prompt: 'Reparte ' + total + ' ' + obj + ' en ' + g + ' grupos iguales. ¿' + cuantos + ' van en cada grupo?', visualText: total + ' ÷ ' + g + ' = ?', visualSize: '2rem', answer: String(p), choices: makeChoices(p, 1, 1).map(String), teachText: total + ' ÷ ' + g + ' = ' + p + '.' };
      }
      const g = randInt(2, 5), n = (new Array(2, 5, 10)).at(i % 3), ans = g * n;
      return { type: 'choice', prompt: 'Hay ' + g + ' grupos con ' + n + ' ' + obj + '. ¿' + cuantos + ' hay en total?', visualText: Array(g).fill('(' + icon.repeat(Math.min(n, 5)) + ')').join(' '), visualSize: '1.6rem', answer: String(ans), choices: makeChoices(ans, 2, n).map(String), teachText: g + ' × ' + n + ' = ' + ans + '.' };
    }
    if (gt === 'word_problem') {
      const a = randInt(4, 15), b = randInt(2, 9), isAdd = Math.random() > 0.4, ans = isAdd ? a + b : a - b;
      return { type: 'choice', prompt: isAdd ? dept.guide + ' compró ' + a + ' ' + obj + ' y le regalaron ' + b + '. ¿' + cuantos + ' tiene?' : dept.guide + ' tenía ' + a + ' ' + obj + ' y compartió ' + b + '. ¿' + cuantos + ' quedan?', visualText: dept.emoji + ' ' + icon, visualSize: '2.4rem', answer: String(ans), choices: makeChoices(ans, 1, 1).map(String), teachText: 'La respuesta es ' + ans + '.' };
    }
    if (gt === 'mult_2digit') {
      const a = randInt(12, 34), b = randInt(2, 5), ans = a * b;
      return { type: 'choice', prompt: 'Calcula: ' + a + ' × ' + b, visualText: a + ' × ' + b + ' = ?', visualSize: '2.3rem', answer: String(ans), choices: makeChoices(ans, 10, b).map(String), teachText: a + ' × ' + b + ' = ' + ans + '.' };
    }
    if (skill.op === '×') {
      const ts = skill.tables === '2_5_10' ? new Array(2, 5, 10) : (skill.tables === '3_4_6' ? new Array(3, 4, 6) : new Array(7, 8, 9));
      const a = ts.at(randInt(0, ts.length - 1)), b = randInt(2, 10), ans = a * b;
      return { type: 'choice', prompt: '¿Cuánto es ' + a + ' × ' + b + '?', visualText: a + ' × ' + b + ' = ?', visualSize: '2.4rem', answer: String(ans), choices: makeChoices(ans, 2, a).map(String), teachText: a + ' × ' + b + ' = ' + ans + '.' };
    }
    const op = skill.op === '-' ? '-' : '+', max = skill.max || 20;
    let a = randInt(Math.max(2, Math.floor(max * 0.2)), Math.max(5, Math.floor(max * 0.6))), b = randInt(1, Math.max(3, Math.floor(max * 0.35)));
    if (op === '-' && b > a) { const t = a; a = b; b = t; }
    const ans = op === '+' ? a + b : a - b;
    return { type: 'choice', prompt: 'Resuelve: ' + a + ' ' + op + ' ' + b, visualText: a + ' ' + op + ' ' + b + ' = ?', visualSize: '2.4rem', answer: String(ans), choices: makeChoices(ans, 0, max >= 100 ? 10 : 1).map(String), teachText: a + ' ' + op + ' ' + b + ' = ' + ans + '.' };
  }
  function startSkillSession(skill) {
    const dept = TECHREP_DATA.departments.find((d) => d.id === state.deptId) || TECHREP_DATA.departments.at(0);
    const currentStage = Math.min(4, ((state.progress[skill.id] || {}).levelIndex || 0) + 1);
    currentGame = { skill, stepIndex: 0, totalSteps: 5, items: buildSessionItems(skill, dept), startTime: Date.now(), touchCounted: 0 };
    if (typeof TechRepAnalytics !== 'undefined') TechRepAnalytics.startSession(skill.id);
    const av = document.getElementById('stage-guide-avatar');
    const cd = document.getElementById('stage-skill-code');
    if (av) av.textContent = dept.emoji;
    if (cd) cd.textContent = skill.id + ' · Etapa ' + currentStage + '/4 · ' + skill.title;
    switchView('view-game');
    renderCurrentStep();
  }

  function renderCurrentStep() {
    const item = currentGame.items.at(currentGame.stepIndex);
    if (!item) return finishSkillSession();
    if (typeof TechRepAnalytics !== 'undefined') TechRepAnalytics.startStep();
    const fill = document.getElementById('game-progress-fill');
    if (fill) fill.style.width = Math.round((currentGame.stepIndex / currentGame.totalSteps) * 100) + '%';
    const qEl = document.getElementById('stage-question-text');
    if (qEl) qEl.textContent = item.prompt;
    const fb = document.getElementById('feedback-banner');
    if (fb) { fb.classList.add('hidden'); fb.classList.remove('success', 'teach'); }
    const area = document.getElementById('interactive-board');
    if (!area) return;
    area.innerHTML = '';

    if (item.type === 'compare_baskets') {
      const wrap = makeEl('div', 'baskets-row');
      (new Array('left', 'right')).forEach((side) => {
        const count = side === 'left' ? item.leftCount : item.rightCount;
        const btn = makeEl('button', 'basket-btn');
        btn.type = 'button';
        for (let c = 0; c < count; c++) btn.appendChild(makeEl('span', 'obj-item', item.icon));
        btn.onclick = () => checkAnswer(side === item.correctSide, item.teachText);
        wrap.appendChild(btn);
      });
      area.appendChild(wrap);
    } else if (item.type === 'touch_count') {
      currentGame.touchCounted = 0;
      const counter = makeEl('div', '', '0 / ' + item.targetCount);
      counter.style.fontSize = '2.1rem';
      counter.style.fontWeight = '900';
      counter.style.color = '#0F4C81';
      counter.style.background = '#EAF4FC';
      counter.style.padding = '6px 18px';
      counter.style.borderRadius = '99px';
      const row = makeEl('div', 'touch-count-grid');
      for (let k = 0; k < item.targetCount; k++) {
        const b = makeEl('button', 'countable-obj', item.icon);
        b.type = 'button';
        b.onclick = () => {
          if (b.dataset.done) return;
          b.dataset.done = '1';
          b.classList.add('counted');
          currentGame.touchCounted += 1;
          b.appendChild(makeEl('span', 'count-badge', String(currentGame.touchCounted)));
          counter.textContent = currentGame.touchCounted + ' / ' + item.targetCount;
          sound('playNote', currentGame.touchCounted);
          speak(String(currentGame.touchCounted));
          if (currentGame.touchCounted >= item.targetCount) setTimeout(() => checkAnswer(true, ''), 450);
        };
        row.appendChild(b);
      }
      area.appendChild(counter);
      area.appendChild(row);
    } else {
      if (item.visualText) {
        const vis = makeEl('div', '', item.visualText);
        vis.style.fontSize = item.visualSize || '2.2rem';
        vis.style.fontWeight = '800';
        vis.style.textAlign = 'center';
        vis.style.margin = '10px 0';
        area.appendChild(vis);
      }
      const grid = makeEl('div', 'choices-row');
      item.choices.forEach((ch) => {
        const btn = makeEl('button', 'choice-btn', String(ch));
        btn.type = 'button';
        btn.onclick = () => checkAnswer(String(ch) === String(item.answer), item.teachText);
        grid.appendChild(btn);
      });
      area.appendChild(grid);
    }
    speak(item.prompt);
  }

  function checkAnswer(ok, teach) {
    if (typeof TechRepAnalytics !== 'undefined') TechRepAnalytics.recordAttempt(ok);
    const fb = document.getElementById('feedback-banner');
    const ic = document.getElementById('feedback-icon');
    const ms = document.getElementById('feedback-message');
    if (fb) {
      fb.classList.remove('hidden', 'success', 'teach');
      fb.classList.add(ok ? 'success' : 'teach');
    }
    if (ok) {
      const cheers = new Array('¡Fantástico, ' + state.nickname + '!', '¡Bravo, ' + state.nickname + '!', '¡Súper bien!', '¡Eres genial, ' + state.nickname + '!');
      const msg = cheers.at(randInt(0, cheers.length - 1));
      sound('playCelebration');
      launchConfetti(60);
      if (ic) ic.textContent = '🎉';
      if (ms) ms.textContent = msg;
      speak(msg);
      setTimeout(() => {
        currentGame.stepIndex += 1;
        if (currentGame.stepIndex >= currentGame.totalSteps) finishSkillSession();
        else renderCurrentStep();
      }, 1150);
    } else {
      sound('playGentleRetry');
      if (ic) ic.textContent = '💡';
      if (ms) ms.textContent = teach || '¡Inténtalo otra vez!';
      speak(teach || 'Inténtalo otra vez');
    }
  }
  function finishSkillSession() {
    const id = currentGame.skill.id;
    const mins = Math.max(1, Math.round((Date.now() - currentGame.startTime) / 60000));
    state.sessionMinutes = (state.sessionMinutes || 0) + mins;
    if (typeof TechRepAnalytics !== 'undefined') {
      TechRepAnalytics.evaluateSession(state, currentGame.skill, mins);
    } else {
      const prev = state.progress[id] || { levelIndex: 0, sessions: 0 };
      state.progress[id] = { levelIndex: Math.min(4, prev.levelIndex + 1), sessions: (prev.sessions || 0) + 1 };
    }
    saveState();

    const fill = document.getElementById('game-progress-fill');
    if (fill) fill.style.width = '100%';
    sound('playGrandVictory');
    launchConfetti(140);

    const gradeSkills = TECHREP_DATA.skills.filter((s) => s.grade === state.grade);
    const curIdx = gradeSkills.findIndex((s) => s.id === id);
    const curLvl = (state.progress[id] || {}).levelIndex || 1;
    const nextCorrelative = curLvl < 4
      ? currentGame.skill
      : (gradeSkills.at(curIdx + 1) || getNextCorrelativeSkill(gradeSkills));

    const area = document.getElementById('interactive-board');
    const qEl = document.getElementById('stage-question-text');
    const fb = document.getElementById('feedback-banner');
    if (fb) fb.classList.add('hidden');
    if (qEl) qEl.textContent = '🎊 ¡Misión cumplida, ' + state.nickname + '!';

    if (area) {
      area.innerHTML = '';
      const box = makeEl('div', 'victory-box');
      box.style.textAlign = 'center';
      box.style.background = '#F0FDF4';
      box.style.border = '3px solid #06D6A0';
      box.style.borderRadius = '22px';
      box.style.padding = '22px';
      box.style.width = '100%';

      const trophy = makeEl('div', '', '🏆🎉⭐');
      trophy.style.fontSize = '3.5rem';
      box.appendChild(trophy);

      const h3 = makeEl('h3', '', '¡Completaste Etapa ' + curLvl + ' de 4!');
      h3.style.fontSize = '1.3rem';
      h3.style.color = '#063B2D';
      box.appendChild(h3);

      const p = makeEl('p', '', currentGame.skill.title);
      p.style.fontWeight = '700';
      p.style.margin = '8px 0 16px 0';
      box.appendChild(p);

      const btnRow = makeEl('div', '');
      btnRow.style.display = 'flex';
      btnRow.style.gap = '12px';
      btnRow.style.justifyContent = 'center';
      btnRow.style.flexWrap = 'wrap';

      const nextBtn = makeEl('button', 'primary-cta', curLvl < 4 ? '▶️ Avanzar a Etapa ' + (curLvl + 1) + '/4' : '➡️ Siguiente Tema: ' + nextCorrelative.id);
      nextBtn.type = 'button';
      nextBtn.onclick = () => startSkillSession(nextCorrelative);
      btnRow.appendChild(nextBtn);

      const mapBtn = makeEl('button', 'back-btn', '🗺️ Ver Mapa del Curso');
      mapBtn.type = 'button';
      mapBtn.onclick = () => openSkillsMap(true);
      btnRow.appendChild(mapBtn);

      box.appendChild(btnRow);
      area.appendChild(box);
    }

    const voiceNext = curLvl < 4
      ? '¡Felicidades, ' + state.nickname + '! Subiste a la etapa ' + curLvl + ' de 4. Toca el botón verde para seguir practicando.'
      : '¡Excelente trabajo, ' + state.nickname + '! Dominaste ' + currentGame.skill.title + '. Ahora continuemos en orden con ' + nextCorrelative.title;
    speak(voiceNext);
  }

  function exitGame() { openSkillsMap(true); }
  function repeatQuestion() { const item = currentGame.items.at(currentGame.stepIndex); if (item) speak(item.prompt); }
  function downloadReportCard() {
    if (typeof TechRepAnalytics === 'undefined') return;
    const rep = TechRepAnalytics.generateReport(state);
    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 1140;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#F0F6FA';
    ctx.fillRect(0, 0, 900, 1140);
    ctx.fillStyle = '#0F4C81';
    ctx.fillRect(0, 0, 900, 185);
    ctx.fillStyle = '#FFD166';
    ctx.fillRect(0, 185, 900, 10);
    ctx.fillStyle = '#06D6A0';
    ctx.fillRect(0, 195, 900, 10);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText('BOLETÍN Y DIPLOMA DE AVANCE', 45, 72);
    ctx.font = '22px sans-serif';
    ctx.fillText('Estudiante: ' + rep.studentName + '  |  ' + rep.gradeLabel + ' (' + rep.deptName + ')', 45, 118);
    ctx.font = '18px sans-serif';
    ctx.fillStyle = '#BAE6FD';
    ctx.fillText('Calendario Escolar Bolivia (200 Días · 4 Bimestres) · TechRep Core', 45, 154);

    const kpis = new Array(
      { label: 'DOMINIO ANUAL', val: rep.masteryPct + '%', color: '#0F4C81' },
      { label: 'CALENDARIO 200D', val: 'Día ' + rep.projectedDay, color: '#059669' },
      { label: 'PRECISIÓN', val: rep.globalAccuracy + '%', color: '#D97706' },
      { label: 'EJERCICIOS', val: String(rep.totalExercises), color: '#7C3AED' }
    );
    kpis.forEach((k, i) => {
      const x = 45 + i * 206;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x, 225, 190, 120);
      ctx.fillStyle = k.color;
      ctx.font = 'bold 34px sans-serif';
      ctx.fillText(k.val, x + 18, 286);
      ctx.fillStyle = '#475569';
      ctx.font = 'bold 15px sans-serif';
      ctx.fillText(k.label, x + 18, 322);
    });

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(45, 370, 810, 230);
    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('Niveles de Dominio Alcanzados', 70, 415);

    const levelsInfo = new Array(
      { name: '⭐ Lo domino (Etapa 4/4)', count: rep.counts['4'] || 0 },
      { name: '🟢 ¡Lo logré! (Etapa 3/4)', count: rep.counts['3'] || 0 },
      { name: '🟡 Voy avanzando (Etapa 2/4)', count: rep.counts['2'] || 0 },
      { name: '🔴 Primer paso (Etapa 1/4)', count: rep.counts['1'] || 0 }
    );
    levelsInfo.forEach((lv, idx) => {
      ctx.fillStyle = '#334155';
      ctx.font = '20px sans-serif';
      ctx.fillText(lv.name + ': ' + lv.count + ' habilidades', 70, 458 + idx * 33);
    });

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(45, 625, 810, 410);
    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('Evaluación Pedagógica y Orientación Familiar', 70, 670);

    ctx.font = '19px sans-serif';
    ctx.fillStyle = '#1E293B';
    let cursorY = 715;
    rep.familyInsights.forEach((line) => {
      const clean = line.replace(/^[^\s]+\s/, '• ');
      const words = clean.split(' ');
      let row = '';
      words.forEach((w) => {
        if ((row + w).length > 66) {
          ctx.fillText(row, 70, cursorY);
          cursorY += 28;
          row = w + ' ';
        } else row += w + ' ';
      });
      if (row) { ctx.fillText(row, 70, cursorY); cursorY += 42; }
    });

    ctx.fillStyle = '#64748B';
    ctx.font = 'bold 17px sans-serif';
    ctx.fillText('Copyright 2027. By TechRep SRL. All rights reserved.', 45, 1095);

    const link = document.createElement('a');
    link.download = 'Diploma_' + rep.studentName.replace(/\s+/g, '_') + '_TechRep.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  }

  function copyReportText() {
    if (typeof TechRepAnalytics === 'undefined') return;
    const rep = TechRepAnalytics.generateReport(state);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(rep.whatsappText).then(() => alert('¡Reporte copiado! Ya puedes pegarlo en WhatsApp o correo.'));
    } else prompt('Copia este resumen:', rep.whatsappText);
  }

  function exportBackupJSON() {
    const blob = new Blob(new Array(JSON.stringify(state, null, 2)), { type: 'application/json' });
    const link = document.createElement('a');
    link.download = 'Respaldo_' + (state.nickname || 'Estudiante').replace(/\s+/g, '_') + '.json';
    link.href = URL.createObjectURL(blob);
    link.click();
  }

  function importBackupJSON() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json';
    input.onchange = (e) => {
      const file = e.target.files && e.target.files.item(0);
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          if (parsed && typeof parsed === 'object' && parsed.progress) {
            state = { ...state, ...parsed };
            saveState();
            switchAdminRole('familia');
            alert('¡Avance restaurado con éxito!');
          }
        } catch (err) { alert('Archivo no válido.'); }
      };
      reader.readAsText(file);
    };
    input.click();
  }

  function switchAdminRole(role) {
    document.querySelectorAll('.role-tab').forEach((t) => t.classList.toggle('active', t.dataset.role === role));
    const box = document.getElementById('admin-content');
    if (!box) return;
    box.innerHTML = '';

    const rep = TechRepAnalytics.generateReport(state);
    const hero = makeEl('div', '');
    hero.style.display = 'flex';
    hero.style.justifyContent = 'space-between';
    hero.style.flexWrap = 'wrap';
    hero.style.gap = '8px';
    hero.style.paddingBottom = '12px';
    hero.style.borderBottom = '2px solid #DCE6F0';
    hero.appendChild(makeEl('strong', '', rep.studentName + ' · ' + rep.gradeLabel + ' (' + rep.deptName + ')'));
    hero.appendChild(makeEl('span', 'skill-code-badge', 'Avance: ' + rep.masteryPct + '% · Día ' + rep.projectedDay + '/200 (' + rep.currentBimester + '.º Bim)'));
    box.appendChild(hero);

    const kpiGrid = makeEl('div', 'stat-cards');
    const kpiList = new Array(
      { val: rep.completedCount + '/' + rep.totalGradeSkills, lbl: 'Habilidades Logradas' },
      { val: rep.globalAccuracy + '%', lbl: 'Precisión 1.º Intento' },
      { val: rep.weeklyMinutes + ' min', lbl: 'Tiempo Invertido' },
      { val: rep.totalExercises + ' 🎯', lbl: 'Ejercicios Resueltos' }
    );
    kpiList.forEach((k) => {
      const card = makeEl('div', 'stat-box');
      card.appendChild(makeEl('strong', '', k.val));
      card.appendChild(makeEl('span', '', k.lbl));
      kpiGrid.appendChild(card);
    });
    box.appendChild(kpiGrid);

    const list = makeEl('div', '');
    list.style.display = 'flex';
    list.style.flexDirection = 'column';
    list.style.gap = '10px';
    list.style.margin = '14px 0';

    const notes = role === 'familia' ? rep.familyInsights : (role === 'maestro' ? rep.teacherSummary : rep.directorSummary);
    notes.forEach((txt) => {
      const item = makeEl('div', '', txt);
      item.style.background = '#F0F7FF';
      item.style.padding = '12px';
      item.style.borderRadius = '14px';
      item.style.fontWeight = '600';
      list.appendChild(item);
    });

    if (role === 'maestro') {
      const table = document.createElement('table');
      table.className = 'data-table';
      const thead = document.createElement('thead');
      const trH = document.createElement('tr');
      trH.appendChild(makeEl('th', '', 'Eje Curricular'));
      trH.appendChild(makeEl('th', '', 'Logradas'));
      trH.appendChild(makeEl('th', '', 'Avance'));
      thead.appendChild(trH);
      table.appendChild(thead);
      const tbody = document.createElement('tbody');
      rep.blockList.forEach((b) => {
        const tr = document.createElement('tr');
        tr.appendChild(makeEl('td', '', 'Bloque ' + b.block + ': ' + b.name));
        tr.appendChild(makeEl('td', '', b.masteredOrProf + '/' + b.total));
        tr.appendChild(makeEl('td', '', b.pct + '%'));
        tbody.appendChild(tr);
      });
      table.appendChild(tbody);
      list.appendChild(table);
    }
    box.appendChild(list);

    const actions = makeEl('div', '');
    actions.style.display = 'flex';
    actions.style.gap = '10px';
    actions.style.flexWrap = 'wrap';
    actions.style.marginTop = '16px';

    const imgBtn = makeEl('button', 'primary-cta', '🏆 Descargar Diploma PNG');
    imgBtn.type = 'button';
    imgBtn.onclick = downloadReportCard;
    actions.appendChild(imgBtn);

    const copyBtn = makeEl('button', 'speak-btn', '📋 Copiar Resumen');
    copyBtn.type = 'button';
    copyBtn.onclick = copyReportText;
    actions.appendChild(copyBtn);

    const waLink = makeEl('a', 'adult-btn', '📲 Enviar por WhatsApp');
    waLink.style.background = '#25D366';
    waLink.style.color = '#ffffff';
    waLink.style.textDecoration = 'none';
    waLink.href = 'https://wa.me' + encodeURIComponent(rep.whatsappText);
    waLink.target = '_blank';
    waLink.rel = 'noopener noreferrer';
    actions.appendChild(waLink);

    const expBtn = makeEl('button', 'back-btn', '💾 Guardar Respaldo');
    expBtn.type = 'button';
    expBtn.onclick = exportBackupJSON;
    actions.appendChild(expBtn);

    const impBtn = makeEl('button', 'back-btn', '📂 Cargar Respaldo');
    impBtn.type = 'button';
    impBtn.onclick = importBackupJSON;
    actions.appendChild(impBtn);

    box.appendChild(actions);
  }

  function init() {
    loadState();
    renderDepartments();
    selectGrade(state.grade);
    if (state.deptId) selectDepartment(state.deptId);
    const sBtn = document.getElementById('btn-sound-toggle');
    if (sBtn) sBtn.onclick = () => { if (window.AudioEngine) sBtn.textContent = AudioEngine.toggleSound() ? '🔊' : '🔇'; };
    const aBtn = document.getElementById('btn-adult-zone');
    if (aBtn) aBtn.onclick = () => { switchAdminRole('familia'); switchView('view-admin'); };
  }

  document.addEventListener('DOMContentLoaded', init);
return { selectGrade, selectDepartment, speakWelcome, requestAdultLock, closeLockModal, goHome, openSkillsMap, speakAdultTip, exitGame, repeatQuestion, switchAdminRole, downloadReportCard };
})();
