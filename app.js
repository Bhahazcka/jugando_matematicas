const App = (() => {
  const STORAGE_KEY = 'techrep_jugando_matematicas_v4';
  let state = { grade: 'inicial_4', deptId: null, nickname: 'Amiguito', progress: {}, sessionMinutes: 0, accompaniedSessions: 0 };
  let currentGame = { skill: null, stepIndex: 0, totalSteps: 5, items: [], startTime: 0, touchCounted: 0 };

  function isFem(obj) { return /as$/i.test(String(obj || '').trim()); }
  function artPl(obj) { return isFem(obj) ? 'las' : 'los'; }
  function cuantosW(obj) { return isFem(obj) ? 'Cuántas' : 'Cuántos'; }
  function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
  function shuffle(arr) { return [...arr].sort(() => Math.random() - 0.5); }

  function makeChoices(ans, minVal = 0, step = 1) {
    const s = new Set([ans]);
    for (const off of shuffle([step, -step, step * 2, -step * 2, 1, 2, 3])) {
      const c = ans + off;
      if (c >= minVal && c !== ans) s.add(c);
      if (s.size >= 3) break;
    }
    while (s.size < 3) s.add(ans + s.size + 1);
    return shuffle(Array.from(s));
  }
  function loadState() { try { const d = localStorage.getItem(STORAGE_KEY); if (d) state = { ...state, ...JSON.parse(d) }; } catch (e) {} }
      function saveState() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {} }
  function speak(t) { try { if (typeof AudioEngine !== 'undefined') AudioEngine.speak(t); } catch (e) {} }
  function sound(fn, a) { try { if (typeof AudioEngine !== 'undefined' && AudioEngine[fn]) AudioEngine[fn](a); } catch (e) {} }
  function sound(fn, a) { try { if (window.AudioEngine && AudioEngine[fn]) AudioEngine[fn](a); } catch (e) {} }
  function renderDepartments() {
    const grid = document.getElementById('departments-grid');
    if (!grid || typeof TECHREP_DATA === 'undefined') return;
    grid.innerHTML = '';
    TECHREP_DATA.departments.forEach((d) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dept-card' + (state.deptId === d.id ? ' selected' : '');
      btn.innerHTML = '<span class="dept-emoji">' + d.emoji + '</span><span class="dept-name">' + d.name + '</span><span class="dept-guide">' + d.guide + '</span>';
      btn.onclick = () => selectDepartment(d.id);
      grid.appendChild(btn);
    });
  }

  function selectGrade(g) {
    state.grade = g; saveState();
    document.querySelectorAll('.grade-chip').forEach((b) => b.classList.toggle('active', b.dataset.grade === g));
    sound('playNote', 2);
  }

  function selectDepartment(id) {
    state.deptId = id; saveState(); renderDepartments();
    const d = TECHREP_DATA.departments.find((x) => x.id === id);
    if (!d) return;
    const bar = document.getElementById('selected-guide-bar');
    if (bar) { bar.classList.remove('hidden'); bar.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
    const av = document.getElementById('guide-avatar-big'), nm = document.getElementById('guide-name-label'), ph = document.getElementById('guide-phrase-label');
    if (av) av.textContent = d.emoji;
    if (nm) nm.textContent = d.guide + ' de ' + d.name + ' (' + d.region + ')';
    if (ph) ph.textContent = d.phrase;
    sound('playNote', 4); speak(d.phrase);
  }

  function speakWelcome() { speak('¡Hola! Bienvenido a Jugando a las matemáticas. Elige tu departamento de Bolivia y a tu amigo guía para empezar.'); }

  function requestAdultLock() {
    if (!state.deptId) { speak('Primero toca el botón de tu departamento.'); return; }
    const nickEl = document.getElementById('child-nickname');
    if (nickEl && nickEl.value.trim()) state.nickname = nickEl.value.trim();
    saveState();
    const target = randInt(2, 8), opts = shuffle([target, target - 1, target + 2]);
    const promptEl = document.getElementById('lock-math-prompt');
    if (promptEl) promptEl.innerHTML = 'Toca el número <strong>' + target + '</strong>:';
    const box = document.getElementById('lock-options');
    if (box) {
      box.innerHTML = '';
      opts.forEach((n) => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'lock-num-btn'; b.textContent = n;
        b.onclick = () => { if (n === target) { state.accompaniedSessions += 1; saveState(); closeLockModal(); openSkillsMap(); } else sound('playGentleRetry'); };
        box.appendChild(b);
      });
    }
    const m = document.getElementById('adult-lock-modal');
    if (m) m.classList.remove('hidden');
    speak('Para empezar, el adulto acompañante debe tocar el número ' + target);
  }

  function closeLockModal() { const m = document.getElementById('adult-lock-modal'); if (m) m.classList.add('hidden'); }
  function switchView(id) { document.querySelectorAll('.view').forEach((v) => v.classList.remove('active')); const el = document.getElementById(id); if (el) el.classList.add('active'); }
  function goHome() { switchView('view-welcome'); }

  function openSkillsMap() {
    const d = TECHREP_DATA.departments.find((x) => x.id === state.deptId) || TECHREP_DATA.departments[0];
    const hIcon = document.getElementById('hud-guide-icon'), hName = document.getElementById('hud-player-name'), hGrade = document.getElementById('hud-grade-label'), hStars = document.getElementById('hud-stars-count');
    if (hIcon) hIcon.textContent = d.emoji;
    if (hName) hName.textContent = state.nickname;
    if (hGrade) hGrade.textContent = TECHREP_DATA.grades[state.grade] + ' · ' + d.name;
    const mastered = Object.values(state.progress).filter((p) => p.levelIndex >= 3).length;
    if (hStars) hStars.textContent = mastered + ' / ' + TECHREP_DATA.skills.length + ' ⭐';
    const list = document.getElementById('skills-path-list'), skills = TECHREP_DATA.skills.filter((s) => s.grade === state.grade);
    if (list) {
      list.innerHTML = '';
      skills.forEach((sk) => {
        const prog = state.progress[sk.id] || { levelIndex: 0 }, lvl = TECHREP_DATA.masteryLevels[prog.levelIndex] || TECHREP_DATA.masteryLevels[0];
        const card = document.createElement('div');
        card.className = 'skill-card';
        card.innerHTML = '<div class="skill-meta"><span class="skill-code-badge">' + sk.id + ' · Bloque ' + sk.block + '</span><span class="skill-title">' + sk.title + '</span><span class="skill-context">' + sk.context + '</span></div><div class="mastery-pill"><div style="font-size:1.5rem;">' + lvl.icon + '</div><div>' + lvl.label + '</div></div>';
        card.onclick = () => startSkillSession(sk);
        list.appendChild(card);
      });
    }
    const tip = document.getElementById('adult-tip-text');
    if (tip && skills[0]) tip.textContent = 'Consejo en casa: ' + skills[0].homeTip;
    switchView('view-map');
    speak('¡Muy bien, ' + state.nickname + '! Toca una tarjeta para empezar a jugar.');
  }

  function speakAdultTip() { const tip = document.getElementById('adult-tip-text'); if (tip) speak(tip.textContent); }

  function buildSessionItems(skill, dept) {
    const items = new Array(), icon = dept.objectIcon, obj = dept.objectName, art = artPl(obj), cuantos = cuantosW(obj), gt = skill.gameType || 'arithmetic';
    for (let i = 0; i < 5; i++) {
      if (gt === 'compare_baskets') {
        const few = skill.id === 'I4-01' ? 1 : randInt(1, 3), many = randInt(5, skill.max || 8), askMore = i % 2 === 0, leftMany = Math.random() > 0.5;
        items.push({ type: 'compare_baskets', prompt: askMore ? 'Toca el cesto donde hay MÁS ' + obj : 'Toca el cesto donde hay MENOS ' + obj, leftCount: leftMany ? many : few, rightCount: leftMany ? few : many, correctSide: askMore ? (leftMany ? 'left' : 'right') : (leftMany ? 'right' : 'left'), icon, teachText: 'En un cesto hay ' + few + ' y en el otro ' + many + '. ¡Intenta de nuevo!' });
      } else if (gt === 'touch_count') {
        const target = randInt(2, Math.min(skill.max || 5, 10));
        items.push({ type: 'touch_count', prompt: 'Toca ' + art + ' ' + target + ' ' + obj + ' uno por uno para contarlos', targetCount: target, icon, teachText: 'Toca cada ' + icon + ' despacio hasta llegar a ' + target + '.' });
      } else if (gt === 'visual_count_choice' || gt === 'number_recognition') {
        const count = randInt(1, Math.min(skill.max || 10, 12));
        items.push({ type: 'choice', prompt: gt === 'number_recognition' ? 'Toca el número ' + count : '¿' + cuantos + ' ' + obj + ' hay en total?', visual: gt === 'number_recognition' ? '<div style="font-size:3rem;">🔢</div>' : '<div style="font-size:2.1rem;letter-spacing:6px;">' + icon.repeat(count) + '</div>', answer: String(count), choices: makeChoices(count, 0, 1).map(String), teachText: 'Cuenta uno por uno: hay ' + count + ' ' + obj + '.' });
      } else if (gt === 'shapes_colors') {
        const shapes = new Array({ name: 'Círculo rojo', html: '<div style="width:74px;height:74px;border-radius:50%;background:#ef4444;margin:auto;"></div>' }, { name: 'Cuadrado azul', html: '<div style="width:74px;height:74px;background:#3b82f6;border-radius:8px;margin:auto;"></div>' }, { name: 'Triángulo amarillo', html: '<div style="font-size:4.2rem;line-height:1;">🔺</div>' });
        const t = shapes[i % shapes.length];
        items.push({ type: 'choice', prompt: '¿Qué figura ves en pantalla?', visual: t.html, answer: t.name, choices: shuffle(shapes.map((s) => s.name)), teachText: 'Observa sus lados y color: es un ' + t.name + '.' });
      } else if (gt === 'aguayo_pattern') {
        const pats = new Array({ seq: new Array('🦙', '🌽', '🦙', '🌽'), ans: '🦙', opts: new Array('🦙', '🌽', '🍊') }, { seq: new Array('🔴', '🟡', '🟢', '🔴', '🟡'), ans: '🟢', opts: new Array('🟢', '🔴', '🔵') }, { seq: new Array('☀️', '🌙', '☀️', '🌙'), ans: '☀️', opts: new Array('☀️', '🌙', '⭐') });
        const p = pats[i % pats.length];
        items.push({ type: 'choice', prompt: 'Completa el tejido de aguayo: ¿qué figura sigue?', visual: '<div style="font-size:2.3rem;background:#fef3c7;padding:12px;border-radius:14px;">' + p.seq.join(' · ') + ' · ❓</div>', answer: p.ans, choices: shuffle(p.opts), teachText: 'Mira cómo se repite el dibujo: sigue ' + p.ans + '.' });
      } else if (gt === 'ordinals') {
        const anims = new Array('🦙', '🦜', '🐬', '🦩', '🦖'), maxP = Math.min(skill.max || 5, 5), pos = randInt(1, maxP), lbls = new Array('1.º (Primero)', '2.º (Segundo)', '3.º (Tercero)', '4.º (Cuarto)', '5.º (Quinto)');
        const row = anims.slice(0, maxP).map((a, idx) => '<span style="margin:0 8px;' + (idx === pos - 1 ? 'border-bottom:4px solid #f59e0b;' : '') + '">' + a + '</span>').join('');
        items.push({ type: 'choice', prompt: 'Mira la fila de izquierda a derecha. ¿Qué lugar ocupa ' + anims[pos - 1] + '?', visual: '<div style="font-size:2.3rem;">' + row + '</div>', answer: lbls[pos - 1], choices: shuffle(lbls.slice(0, Math.max(3, maxP))).slice(0, 3), teachText: 'Está en el ' + lbls[pos - 1] + '.' });
      } else if (gt === 'before_after' || gt === 'order_numbers' || gt === 'sequence_step') {
        const step = skill.step || 1, base = step < 0 ? randInt(4, 10) : randInt(2, Math.max(5, (skill.max || 20) - Math.abs(step) * 3));
        const n1 = base, n2 = base + step, n3 = base + step * 2;
        items.push({ type: 'choice', prompt: 'Completa la serie: ' + n1 + ', ' + n2 + ', ___', visual: '<div style="font-size:2rem;font-weight:800;">' + n1 + ' ➔ ' + n2 + ' ➔ <span style="color:#d97706;">?</span></div>', answer: String(n3), choices: makeChoices(n3, 0, Math.abs(step)).map(String), teachText: 'La serie avanza de ' + step + ' en ' + step + ', sigue ' + n3 + '.' });
      } else if (gt === 'make_target') {
        const target = skill.target || 10, a = randInt(1, target - 1), ans = target - a;
        items.push({ type: 'choice', prompt: 'Tienes ' + a + ' ' + obj + '. ¿' + cuantos + ' faltan para completar ' + target + '?', visual: '<div style="font-size:2rem;">' + icon.repeat(a) + ' + ❓ = ' + target + '</div>', answer: String(ans), choices: makeChoices(ans, 1, 1).map(String), teachText: a + ' + ' + ans + ' = ' + target + '.' });
      } else if (gt === 'add_sub_visual') {
        const isSub = skill.mode === 'sub' || (skill.id === 'I4-09' && i % 2 === 1), a = randInt(3, 6), b = skill.id === 'I4-09' ? 1 : randInt(1, Math.min(4, a - 1)), ans = isSub ? a - b : a + b;
        items.push({ type: 'choice', prompt: isSub ? 'Tenías ' + a + ' ' + obj + ' y quitaste ' + b + '. ¿' + cuantos + ' quedan?' : 'Junta ' + a + ' ' + obj + ' con ' + b + ' más. ¿' + cuantos + ' hay?', visual: '<div style="font-size:2rem;">' + icon.repeat(a) + (isSub ? ' ➖ ' : ' ➕ ') + icon.repeat(b) + '</div>', answer: String(ans), choices: makeChoices(ans, 0, 1).map(String), teachText: isSub ? a + ' menos ' + b + ' son ' + ans + '.' : a + ' más ' + b + ' son ' + ans + '.' });
      } else {
        items.push(buildPrimaryItem(skill, dept, i));
      }
    }
    return items;
  }

  function buildPrimaryItem(skill, dept, i) {
    const gt = skill.gameType, icon = dept.objectIcon, obj = dept.objectName, cuantos = cuantosW(obj);
    if (gt === 'number_line') {
      const start = randInt(2, 10), jump = randInt(2, 6), ans = start + jump;
      return { type: 'choice', prompt: 'La rana está en el ' + start + ' y da un salto de +' + jump + '. ¿A qué número llega?', visual: '<div style="font-size:1.4rem;background:#e0f2fe;padding:12px;border-radius:12px;font-weight:700;">🐸 ' + start + ' ➔ (+' + jump + ') ➔ 🏁 ?</div>', answer: String(ans), choices: makeChoices(ans, 1, 1).map(String), teachText: 'Llegas al ' + ans + '.' };
    }
    if (gt === 'compare_signs') {
      const max = skill.max || 100, a = randInt(5, max), b = i === 2 ? a : randInt(5, max), sign = a > b ? '>' : (a < b ? '<' : '=');
      return { type: 'choice', prompt: 'Elige el signo correcto:', visual: '<div style="font-size:2.3rem;font-weight:800;">' + a + ' <span style="color:#d97706;">( ? )</span> ' + b + '</div>', answer: sign, choices: new Array('<', '>', '='), teachText: a + ' ' + sign + ' ' + b + '.' };
    }
    if (gt === 'place_value') {
      const max = skill.max || 99, num = randInt(max >= 1000 ? 1200 : (max >= 100 ? 120 : 14), max);
      const u = num % 10, d = Math.floor((num % 100) / 10), c = Math.floor((num % 1000) / 100);
      const askC = max >= 100 && i % 3 === 0, askD = !askC && i % 2 === 0;
      const label = askC ? 'CENTENAS' : (askD ? 'DECENAS' : 'UNIDADES'), ans = askC ? c : (askD ? d : u);
      return { type: 'choice', prompt: 'En el número ' + num + ', ¿cuántas ' + label + ' hay?', visual: '<div style="font-size:2.6rem;font-weight:900;letter-spacing:4px;">' + num + '</div>', answer: String(ans), choices: makeChoices(ans, 0, 1).map(String), teachText: 'Tiene ' + ans + ' ' + label.toLowerCase() + '.' };
    }
    if (gt === 'even_odd') {
      const n = randInt(4, 50), isEven = n % 2 === 0;
      return { type: 'choice', prompt: 'El número ' + n + ', ¿es PAR o IMPAR?', visual: '<div style="font-size:2.6rem;font-weight:900;">' + n + '</div>', answer: isEven ? 'Par' : 'Impar', choices: new Array('Par', 'Impar'), teachText: isEven ? n + ' es Par.' : n + ' es Impar.' };
    }
    if (gt === 'rounding') {
      const base = randInt(1, 8) * 100, extra = randInt(12, 88), n = base + extra, ans = extra >= 50 ? base + 100 : base;
      return { type: 'choice', prompt: 'Redondea Bs ' + n + ' a la centena más cercana:', visual: '<div style="font-size:2.3rem;font-weight:800;">Bs ' + n + ' ≈ ?</div>', answer: 'Bs ' + ans, choices: shuffle(new Array('Bs ' + base, 'Bs ' + (base + 100), 'Bs ' + (base + 50))), teachText: 'Se redondea a Bs ' + ans + '.' };
    }
    if (gt === 'bolivian_money') {
      const lvl = skill.level || 1;
      if (lvl === 1) {
        const coins = new Array(1, 2, 5), a = coins[i % 3], b = coins[(i + 1) % 3], ans = a + b;
        return { type: 'choice', prompt: 'Tienes una moneda de Bs ' + a + ' y otra de Bs ' + b + '. ¿Cuánto dinero tienes?', visual: '<div style="font-size:1.8rem;">🪙 Bs ' + a + ' + 🪙 Bs ' + b + '</div>', answer: 'Bs ' + ans, choices: makeChoices(ans, 1, 1).map((x) => 'Bs ' + x), teachText: 'Bs ' + ans + '.' };
      }
      const bill = lvl >= 4 ? 100 : (lvl === 3 ? 50 : 20), cost = lvl >= 4 ? randInt(35, 85) : (lvl === 3 ? randInt(15, 40) : randInt(6, 17)), change = bill - cost;
      return { type: 'choice', prompt: 'Pagas Bs ' + cost + ' con un billete de Bs ' + bill + '. ¿Cuánto es tu vuelto?', visual: '<div style="font-size:1.6rem;font-weight:700;">💵 Bs ' + bill + ' ➖ 🛍️ Bs ' + cost + '</div>', answer: 'Bs ' + change, choices: makeChoices(change, 1, 2).map((x) => 'Bs ' + x), teachText: 'Tu vuelto es Bs ' + change + '.' };
    }
    if (gt === 'clock_time') {
      const h = randInt(1, 11), mins = skill.level === 1 ? (i % 2 === 0 ? '00' : '30') : (i % 2 === 0 ? '15' : '45'), ans = h + ':' + mins;
      return { type: 'choice', prompt: skill.level === 3 ? 'La clase empezó a las ' + h + ':00 y duró ' + mins + ' minutos. ¿A qué hora terminó?' : '¿Qué hora marca el reloj?', visual: '<div style="font-size:2.4rem;background:#f1f5f9;padding:12px 20px;border-radius:14px;display:inline-block;font-weight:800;">🕒 ' + ans + '</div>', answer: ans, choices: shuffle(new Array(ans, (h + 1) + ':' + mins, h + ':' + (mins === '00' ? '30' : '00'))), teachText: 'La hora es ' + ans + '.' };
    }
    if (gt === 'fractions_visual' || gt === 'fractions_compare' || gt === 'fractions_same_den') {
      const den = (new Array(2, 3, 4))[i % 3], num = randInt(1, den - 1);
      if (gt === 'fractions_same_den') {
        const a = 1, b = randInt(1, 2);
        return { type: 'choice', prompt: 'Suma las porciones: ' + a + '/4 + ' + b + '/4 = ?', visual: '<div style="font-size:2rem;font-weight:800;">🍕 ' + a + '/4 + ' + b + '/4</div>', answer: (a + b) + '/4', choices: shuffle(new Array((a + b) + '/4', (a + b) + '/8', '4/4')), teachText: 'La suma es ' + (a + b) + '/4.' };
      }
      const cells = Array.from({ length: den }, (_, idx) => '<span style="display:inline-block;width:36px;height:36px;border:2px solid #1e293b;background:' + (idx < num ? '#f59e0b' : '#ffffff') + ';"></span>').join('');
      return { type: 'choice', prompt: '¿Qué fracción representa la parte pintada de naranja?', visual: '<div style="margin:8px auto;">' + cells + '</div>', answer: num + '/' + den, choices: shuffle(new Array(num + '/' + den, den + '/' + num, '1/' + (den + 1))), teachText: 'Representa ' + num + '/' + den + '.' };
    }
    return buildMoreGames(skill, dept, i, icon, obj, cuantos);
  }

  function buildMoreGames(skill, dept, i, icon, obj, cuantos) {
    const gt = skill.gameType;
    if (gt === 'perimeter') {
      const w = randInt(3, 9), h = i % 2 === 0 ? w : randInt(2, 6), per = 2 * (w + h);
      return { type: 'choice', prompt: i % 2 === 0 ? 'Un cuadrado tiene lados de ' + w + ' m. ¿Cuál es su perímetro?' : 'Un rectángulo mide ' + w + ' m de largo y ' + h + ' m de ancho. ¿Cuál es su perímetro?', visual: '<div style="border:3px solid #2563eb;width:120px;height:' + (i % 2 === 0 ? '120px' : '75px') + ';margin:auto;display:flex;align-items:center;justify-content:center;font-weight:700;">' + w + 'm × ' + h + 'm</div>', answer: per + ' m', choices: makeChoices(per, 4, 2).map((x) => x + ' m'), teachText: 'El perímetro es ' + per + ' m.' };
    }
    if (gt === 'geometry_2d' || gt === 'geometry_3d') {
      const bank = gt === 'geometry_3d'
        ? new Array({ q: '¿Qué cuerpo geométrico tiene forma de pelota?', v: '⚽', a: 'Esfera', opts: new Array('Esfera', 'Cubo', 'Cilindro') }, { q: '¿Qué cuerpo tiene 6 caras cuadradas como un dado?', v: '🎲', a: 'Cubo', opts: new Array('Cubo', 'Cono', 'Esfera') }, { q: '¿Qué cuerpo tiene forma de lata o vaso?', v: '🥫', a: 'Cilindro', opts: new Array('Cilindro', 'Pirámide', 'Cubo') })
        : new Array({ q: '¿Cuántos lados tiene un triángulo?', v: '🔺', a: '3 lados', opts: new Array('3 lados', '4 lados', '5 lados') }, { q: '¿Cuántos vértices tiene un cuadrado?', v: '🟧', a: '4 vértices', opts: new Array('4 vértices', '3 vértices', '6 vértices') }, { q: '¿Qué figura tiene 4 ángulos rectos de 90°?', v: '🖼️', a: 'Rectángulo', opts: new Array('Rectángulo', 'Triángulo', 'Círculo') });
      const item = bank[i % bank.length];
      return { type: 'choice', prompt: item.q, visual: '<div style="font-size:3.5rem;">' + item.v + '</div>', answer: item.a, choices: shuffle(item.opts), teachText: 'Es ' + item.a + '.' };
    }
    if (gt === 'measurement') {
      const isLen = skill.unit === 'length';
      return { type: 'choice', prompt: isLen ? '¿Cuántos centímetros tiene 1 metro?' : '¿Cuántos gramos tiene 1 kilogramo (1 kg)?', visual: '<div style="font-size:2.6rem;">' + (isLen ? '📏 1 m = ? cm' : '⚖️ 1 kg = ? g') + '</div>', answer: isLen ? '100 cm' : '1.000 g', choices: isLen ? shuffle(new Array('100 cm', '10 cm', '50 cm')) : shuffle(new Array('1.000 g', '100 g', '500 g')), teachText: isLen ? '1 metro = 100 cm.' : '1 kg = 1.000 g.' };
    }
    if (gt === 'probability') {
      const cases = new Array({ q: 'Si solo hay bolillas rojas en la bolsa, sacar una roja es:', a: 'Seguro', opts: new Array('Seguro', 'Imposible', 'Poco posible') }, { q: 'Que mañana llueva es un evento:', a: 'Posible', opts: new Array('Posible', 'Imposible', 'Seguro') }, { q: 'Que un perro vuele como avión es:', a: 'Imposible', opts: new Array('Imposible', 'Seguro', 'Posible') });
      const c = cases[i % cases.length];
      return { type: 'choice', prompt: c.q, visual: '<div style="font-size:2.8rem;">🎲</div>', answer: c.a, choices: shuffle(c.opts), teachText: 'Es ' + c.a + '.' };
    }
    if (gt === 'pictogram') {
      const v1 = randInt(3, 7), v2 = randInt(2, 6);
      return { type: 'choice', prompt: 'Según la tabla, ¿cuántos votos suman ' + icon + ' y 🍎?', visual: '<div style="font-size:1.3rem;background:#f8fafc;padding:10px;border-radius:12px;">' + icon + ': ' + '⭐'.repeat(v1) + ' (' + v1 + ')<br>🍎: ' + '⭐'.repeat(v2) + ' (' + v2 + ')</div>', answer: String(v1 + v2), choices: makeChoices(v1 + v2, 2, 1).map(String), teachText: v1 + ' + ' + v2 + ' = ' + (v1 + v2) + '.' };
    }
    if (gt === 'mult_visual' || gt === 'division_visual' || gt === 'division_remainder') {
      if (gt === 'division_remainder') {
        const div = randInt(3, 5), q = randInt(2, 4), rem = randInt(1, div - 1), total = div * q + rem;
        return { type: 'choice', prompt: 'Repartes ' + total + ' ' + obj + ' entre ' + div + ' amigos. ¿' + cuantos + ' SOBRAN?', visual: '<div style="font-size:1.8rem;font-weight:800;">' + total + ' ÷ ' + div + '</div>', answer: String(rem), choices: makeChoices(rem, 0, 1).map(String), teachText: 'Sobran ' + rem + '.' };
      }
      if (gt === 'division_visual') {
        const g = randInt(2, 5), p = randInt(2, 6), total = g * p;
        return { type: 'choice', prompt: 'Reparte ' + total + ' ' + obj + ' en ' + g + ' grupos iguales. ¿' + cuantos + ' van en cada grupo?', visual: '<div style="font-size:2rem;font-weight:800;">' + total + ' ÷ ' + g + ' = ?</div>', answer: String(p), choices: makeChoices(p, 1, 1).map(String), teachText: total + ' ÷ ' + g + ' = ' + p + '.' };
      }
      const g = randInt(2, 5), n = (new Array(2, 5, 10))[i % 3], ans = g * n;
      return { type: 'choice', prompt: 'Hay ' + g + ' grupos con ' + n + ' ' + obj + '. ¿' + cuantos + ' hay en total?', visual: '<div style="font-size:1.6rem;">' + Array(g).fill('(' + icon.repeat(Math.min(n, 5)) + ')').join(' ') + '</div>', answer: String(ans), choices: makeChoices(ans, 2, n).map(String), teachText: g + ' × ' + n + ' = ' + ans + '.' };
    }
    if (gt === 'word_problem') {
      const a = randInt(4, 15), b = randInt(2, 9), isAdd = Math.random() > 0.4, ans = isAdd ? a + b : a - b;
      return { type: 'choice', prompt: isAdd ? dept.guide + ' compró ' + a + ' ' + obj + ' y le regalaron ' + b + '. ¿' + cuantos + ' tiene?' : dept.guide + ' tenía ' + a + ' ' + obj + ' y compartió ' + b + '. ¿' + cuantos + ' quedan?', visual: '<div style="font-size:2.2rem;">' + dept.emoji + ' ' + icon + '</div>', answer: String(ans), choices: makeChoices(ans, 1, 1).map(String), teachText: 'La respuesta es ' + ans + '.' };
    }
    if (gt === 'mult_2digit') {
      const a = randInt(12, 34), b = randInt(2, 5), ans = a * b;
      return { type: 'choice', prompt: 'Calcula: ' + a + ' × ' + b, visual: '<div style="font-size:2.3rem;font-weight:900;">' + a + ' × ' + b + ' = ?</div>', answer: String(ans), choices: makeChoices(ans, 10, b).map(String), teachText: a + ' × ' + b + ' = ' + ans + '.' };
    }
    if (skill.op === '×') {
      const ts = skill.tables === '2_5_10' ? new Array(2, 5, 10) : (skill.tables === '3_4_6' ? new Array(3, 4, 6) : new Array(7, 8, 9));
      const a = ts[randInt(0, ts.length - 1)], b = randInt(2, 10), ans = a * b;
      return { type: 'choice', prompt: '¿Cuánto es ' + a + ' × ' + b + '?', visual: '<div style="font-size:2.4rem;font-weight:900;">' + a + ' × ' + b + ' = ?</div>', answer: String(ans), choices: makeChoices(ans, 2, a).map(String), teachText: a + ' × ' + b + ' = ' + ans + '.' };
    }
    const op = skill.op === '-' ? '-' : '+', max = skill.max || 20;
    let a = randInt(Math.max(2, Math.floor(max * 0.2)), Math.max(5, Math.floor(max * 0.6))), b = randInt(1, Math.max(3, Math.floor(max * 0.35)));
    if (op === '-' && b > a) { const t = a; a = b; b = t; }
    const ans = op === '+' ? a + b : a - b;
    return { type: 'choice', prompt: 'Resuelve: ' + a + ' ' + op + ' ' + b, visual: '<div style="font-size:2.4rem;font-weight:900;">' + a + ' ' + op + ' ' + b + ' = ?</div>', answer: String(ans), choices: makeChoices(ans, 0, max >= 100 ? 10 : 1).map(String), teachText: a + ' ' + op + ' ' + b + ' = ' + ans + '.' };
  }

    function startSkillSession(skill) {
    const dept = TECHREP_DATA.departments.find((d) => d.id === state.deptId) || TECHREP_DATA.departments[0];
    currentGame = { skill, stepIndex: 0, totalSteps: 5, items: buildSessionItems(skill, dept), startTime: Date.now(), touchCounted: 0 };
    if (typeof TechRepAnalytics !== 'undefined') TechRepAnalytics.startSession(skill.id);
    const av = document.getElementById('stage-guide-avatar'), cd = document.getElementById('stage-skill-code');
    if (av) av.textContent = dept.emoji;
    if (cd) cd.textContent = skill.id + ' · ' + skill.title;
    switchView('view-game'); renderCurrentStep();
  }

  function renderCurrentStep() {
    const item = currentGame.items[currentGame.stepIndex];
    if (!item) return finishSkillSession();
    if (typeof TechRepAnalytics !== 'undefined') TechRepAnalytics.startStep();
    const fill = document.getElementById('game-progress-fill');
    if (fill) fill.style.width = Math.round((currentGame.stepIndex / currentGame.totalSteps) * 100) + '%';
    const qEl = document.getElementById('stage-question-text');
    if (qEl) qEl.textContent = item.prompt;
    const fb = document.getElementById('feedback-banner');
    if (fb) fb.classList.add('hidden');
    const area = document.getElementById('interactive-board');
    if (!area) return;
    area.innerHTML = '';

    if (item.type === 'compare_baskets') {
      const wrap = document.createElement('div');
      wrap.style.cssText = 'display:flex;gap:16px;justify-content:center;flex-wrap:wrap;margin-top:12px;';
      (new Array('left', 'right')).forEach((side) => {
        const count = side === 'left' ? item.leftCount : item.rightCount;
        const btn = document.createElement('button');
        btn.type = 'button'; btn.className = 'choice-btn';
        btn.style.cssText = 'min-width:140px;min-height:110px;font-size:1.7rem;padding:14px;';
        btn.innerHTML = item.icon.repeat(count);
        btn.onclick = () => checkAnswer(side === item.correctSide, item.teachText);
        wrap.appendChild(btn);
      });
      area.appendChild(wrap);
    } else if (item.type === 'touch_count') {
      currentGame.touchCounted = 0;
      const counter = document.createElement('div');
      counter.style.cssText = 'font-size:2rem;font-weight:900;margin-bottom:10px;color:#0284c7;';
      counter.textContent = '0 / ' + item.targetCount;
      const row = document.createElement('div');
      row.style.cssText = 'display:flex;gap:12px;justify-content:center;flex-wrap:wrap;';
      for (let k = 0; k < item.targetCount; k++) {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'choice-btn'; b.style.cssText = 'font-size:2.2rem;padding:12px 16px;';
        b.textContent = item.icon;
        b.onclick = () => {
          if (b.dataset.done) return;
          b.dataset.done = '1'; b.style.opacity = '0.35';
          currentGame.touchCounted += 1;
          counter.textContent = currentGame.touchCounted + ' / ' + item.targetCount;
          speak(String(currentGame.touchCounted));
          if (currentGame.touchCounted >= item.targetCount) setTimeout(() => checkAnswer(true, ''), 400);
        };
        row.appendChild(b);
      }
      area.appendChild(counter); area.appendChild(row);
    } else {
      if (item.visual) { const vis = document.createElement('div'); vis.style.cssText = 'margin:12px 0;'; vis.innerHTML = item.visual; area.appendChild(vis); }
      const grid = document.createElement('div');
      grid.style.cssText = 'display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin-top:14px;';
      item.choices.forEach((ch) => {
        const btn = document.createElement('button');
        btn.type = 'button'; btn.className = 'choice-btn';
        btn.style.cssText = 'min-width:110px;padding:14px 20px;font-size:1.3rem;font-weight:800;';
        btn.textContent = ch;
        btn.onclick = () => checkAnswer(String(ch) === String(item.answer), item.teachText);
        grid.appendChild(btn);
      });
      area.appendChild(grid);
    }
    speak(item.prompt);
  }

  function checkAnswer(ok, teach) {
    if (typeof TechRepAnalytics !== 'undefined') TechRepAnalytics.recordAttempt(ok);
    const fb = document.getElementById('feedback-banner'), ic = document.getElementById('feedback-icon'), ms = document.getElementById('feedback-message');
    if (fb) fb.classList.remove('hidden');
    if (ok) {
      sound('playCelebration');
      if (ic) ic.textContent = '⭐';
      if (ms) ms.textContent = '¡Excelente, ' + state.nickname + '!';
      setTimeout(() => { currentGame.stepIndex += 1; if (currentGame.stepIndex >= currentGame.totalSteps) finishSkillSession(); else renderCurrentStep(); }, 750);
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
    state.sessionMinutes += mins;
    if (typeof TechRepAnalytics !== 'undefined') {
      TechRepAnalytics.evaluateSession(state, currentGame.skill, mins);
    } else {
      const prev = state.progress[id] || { levelIndex: 0, sessions: 0 };
      state.progress[id] = { levelIndex: Math.min(4, prev.levelIndex + 1), sessions: (prev.sessions || 0) + 1 };
    }
    saveState(); sound('playCelebration'); speak('¡Felicidades, ' + state.nickname + '! Completaste ' + currentGame.skill.title); openSkillsMap();
  }

  function exitGame() { openSkillsMap(); }
  function repeatQuestion() { const item = currentGame.items[currentGame.stepIndex]; if (item) speak(item.prompt); }
  function downloadReportCard() {
    if (typeof TechRepAnalytics === 'undefined') return;
    const rep = TechRepAnalytics.generateReport(state);
    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 1120;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#f0f9ff';
    ctx.fillRect(0, 0, 900, 1120);

    ctx.fillStyle = '#0284c7';
    ctx.fillRect(0, 0, 900, 175);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText('BOLETÍN DE AVANCE MATEMÁTICO', 45, 72);
    ctx.font = '22px sans-serif';
    ctx.fillText('Estudiante: ' + rep.studentName + '  |  ' + rep.gradeLabel, 45, 118);
    ctx.font = '18px sans-serif';
    ctx.fillStyle = '#bae6fd';
    ctx.fillText('Modelo de Dominio Khan Academy · Currículo Bolivia', 45, 150);

    const kpis = [
      { label: 'ÍNDICE KHAN', val: rep.masteryPct + '%', color: '#0284c7' },
      { label: 'LOGRADAS', val: rep.completedCount + '/' + rep.totalGradeSkills, color: '#16a34a' },
      { label: 'PRECISIÓN', val: rep.globalAccuracy + '%', color: '#d97706' },
      { label: 'PRÁCTICA', val: rep.weeklyMinutes + ' min', color: '#7c3aed' }
    ];
    kpis.forEach((k, i) => {
      const x = 45 + i * 206;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x, 205, 190, 125);
      ctx.fillStyle = k.color;
      ctx.font = 'bold 36px sans-serif';
      ctx.fillText(k.val, x + 20, 268);
      ctx.fillStyle = '#475569';
      ctx.font = 'bold 16px sans-serif';
      ctx.fillText(k.label, x + 20, 305);
    });

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(45, 360, 810, 220);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('Niveles de Dominio Alcanzados', 70, 405);

    const c4 = rep.counts['4'] || 0;
    const c3 = rep.counts['3'] || 0;
    const c2 = rep.counts['2'] || 0;
    const c1 = rep.counts['1'] || 0;

    const levelsInfo = [
      { name: '⭐ Lo domino (Nivel 4)', count: c4 },
      { name: '🟢 Competente (Nivel 3)', count: c3 },
      { name: '🟡 En avance (Nivel 2)', count: c2 },
      { name: '🔴 Primer paso (Nivel 1)', count: c1 }
    ];
    levelsInfo.forEach((lv, idx) => {
      const y = 445 + idx * 32;
      ctx.fillStyle = '#334155';
      ctx.font = '20px sans-serif';
      ctx.fillText(lv.name + ': ' + lv.count + ' habilidades', 70, y);
    });

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(45, 610, 810, 410);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('Diagnóstico Pedagógico y Recomendaciones', 70, 655);

    ctx.font = '20px sans-serif';
    ctx.fillStyle = '#1e293b';
    let cursorY = 700;
    rep.familyInsights.slice(0, 3).forEach((line) => {
      const clean = line.replace(/^[^\s]+\s/, '• ');
      const words = clean.split(' ');
      let row = '';
      words.forEach((w) => {
        if ((row + w).length > 64) {
          ctx.fillText(row, 70, cursorY);
          cursorY += 28;
          row = w + ' ';
        } else {
          row += w + ' ';
        }
      });
      if (row) {
        ctx.fillText(row, 70, cursorY);
        cursorY += 42;
      }
    });

    ctx.fillStyle = '#64748b';
    ctx.font = 'bold 17px sans-serif';
    ctx.fillText('Copyright 2027. By TechRep SRL. All rights reserved.', 45, 1075);

    const link = document.createElement('a');
    link.download = 'Boletin_' + rep.studentName.replace(/\s+/g, '_') + '_TechRep.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  }

  function makeEl(tag, cls, text) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  function switchAdminRole(role) {
    document.querySelectorAll('.role-tab').forEach((t) => t.classList.toggle('active', t.dataset.role === role));
    const box = document.getElementById('admin-content');
    if (!box) return;
    box.innerHTML = '';

    if (typeof TechRepAnalytics === 'undefined') {
      const mastered = Object.values(state.progress).filter((p) => p.levelIndex >= 3).length;
      box.appendChild(makeEl('p', '', 'Estudiante: ' + state.nickname + ' | Dominadas: ' + mastered));
      return;
    }

    const rep = TechRepAnalytics.generateReport(state);
    const waHref = 'https:' + 'https://wa.me' + encodeURIComponent(rep.whatsappText);

    const hero = makeEl('div', 'report-hero');
    hero.appendChild(makeEl('strong', '', rep.studentName + ' · ' + rep.gradeLabel));
    hero.appendChild(makeEl('span', 'khan-badge', 'Índice Khan: ' + rep.masteryPct + '%'));
    box.appendChild(hero);

    const kpiGrid = makeEl('div', 'kpi-grid');
    [
      { val: rep.completedCount + '/' + rep.totalGradeSkills, lbl: 'Habilidades Logradas' },
      { val: rep.globalAccuracy + '%', lbl: 'Precisión 1.º Intento' },
      { val: rep.weeklyMinutes + ' min', lbl: 'Práctica Semanal' },
      { val: rep.resilienceWins + ' 💪', lbl: 'Retos Superados' }
    ].forEach((k) => {
      const card = makeEl('div', 'kpi-card');
      card.appendChild(makeEl('span', 'kpi-val', k.val));
      card.appendChild(makeEl('span', 'kpi-lbl', k.lbl));
      kpiGrid.appendChild(card);
    });
    box.appendChild(kpiGrid);

    const mGrid = makeEl('div', 'mastery-grid');
    [
      { cls: 'lvl-4', title: '⭐ Dominado', count: rep.counts['4'] || 0 },
      { cls: 'lvl-3', title: '🟢 Competente', count: rep.counts['3'] || 0 },
      { cls: 'lvl-2', title: '🟡 Familiar', count: rep.counts['2'] || 0 },
      { cls: 'lvl-1', title: '🔴 Intentado', count: rep.counts['1'] || 0 }
    ].forEach((m) => {
      const pill = makeEl('div', 'm-pill ' + m.cls, m.title);
      pill.appendChild(makeEl('strong', '', String(m.count)));
      mGrid.appendChild(pill);
    });
    box.appendChild(mGrid);

    const list = makeEl('div', 'insights-list');
    if (role === 'familia') {
      rep.familyInsights.forEach((txt) => list.appendChild(makeEl('div', 'insight-item', txt)));
    } else if (role === 'maestro') {
      rep.teacherSummary.forEach((txt) => list.appendChild(makeEl('div', 'insight-item', '📘 ' + txt)));
      const bBox = makeEl('div', 'blocks-box');
      bBox.appendChild(makeEl('h4', '', 'Avance por Eje Curricular'));
      rep.blockList.forEach((b) => {
        const row = makeEl('div', 'block-row');
        row.appendChild(makeEl('span', '', 'Bloque ' + b.block + ': ' + b.name));
        row.appendChild(makeEl('strong', '', b.masteredOrProf + '/' + b.total + ' (' + b.pct + '%)'));
        bBox.appendChild(row);
      });
      list.appendChild(bBox);
    } else {
      rep.directorSummary.forEach((txt) => list.appendChild(makeEl('div', 'insight-item', '🏛️ ' + txt)));
    }
    box.appendChild(list);

    const actions = makeEl('div', 'share-actions');
    const waLink = makeEl('a', 'wa-share-btn', '📲 Compartir Resumen en WhatsApp');
    waLink.href = waHref;
    waLink.target = '_blank';
    waLink.rel = 'noopener noreferrer';
    actions.appendChild(waLink);

    const imgBtn = makeEl('button', 'img-share-btn', '🖼️ Descargar Boleta en Imagen');
    imgBtn.type = 'button';
    imgBtn.onclick = downloadReportCard;
    actions.appendChild(imgBtn);
    box.appendChild(actions);
  }

  function init() {
    loadState(); renderDepartments(); selectGrade(state.grade);
    if (state.deptId) selectDepartment(state.deptId);
    const sBtn = document.getElementById('btn-sound-toggle');
    if (sBtn) sBtn.onclick = () => { if (typeof AudioEngine !== 'undefined') sBtn.textContent = AudioEngine.toggleSound() ? '🔊' : '🔇'; };

    const aBtn = document.getElementById('btn-adult-zone');
    if (aBtn) aBtn.onclick = () => { switchAdminRole('familia'); switchView('view-admin'); };
  }

  document.addEventListener('DOMContentLoaded', init);
  return { selectGrade, selectDepartment, speakWelcome, requestAdultLock, closeLockModal, goHome, openSkillsMap, speakAdultTip, exitGame, repeatQuestion, switchAdminRole, downloadReportCard };
})();

