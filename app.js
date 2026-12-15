const App = (() => {
  const STORAGE_KEY = 'techrep_jugando_matematicas_v3';
  let state = {
    grade: 'inicial_4', deptId: null, nickname: 'Amiguito',
    progress: {}, sessionMinutes: 0, accompaniedSessions: 0
  };
  let currentGame = {
    skill: null, stepIndex: 0, totalSteps: 5, items: [], startTime: 0, touchCounted: 0
  };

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

  function loadState() {
    try { const d = localStorage.getItem(STORAGE_KEY); if (d) state = { ...state, ...JSON.parse(d) }; } catch (e) {}
  }
  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
  }
  function speak(t) {
    try { if (window.AudioEngine && AudioEngine.speak) AudioEngine.speak(t); } catch (e) {}
  }
  function sound(fn, a) {
    try { if (window.AudioEngine && AudioEngine[fn]) AudioEngine[fn](a); } catch (e) {}
  }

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
    state.grade = g;
    saveState();
    document.querySelectorAll('.grade-chip').forEach((b) => b.classList.toggle('active', b.dataset.grade === g));
    sound('playNote', 2);
  }

  function selectDepartment(id) {
    state.deptId = id;
    saveState();
    renderDepartments();
    const d = TECHREP_DATA.departments.find((x) => x.id === id);
    if (!d) return;
    const bar = document.getElementById('selected-guide-bar');
    if (bar) { bar.classList.remove('hidden'); bar.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
    const av = document.getElementById('guide-avatar-big');
    const nm = document.getElementById('guide-name-label');
    const ph = document.getElementById('guide-phrase-label');
    if (av) av.textContent = d.emoji;
    if (nm) nm.textContent = d.guide + ' de ' + d.name + ' (' + d.region + ')';
    if (ph) ph.textContent = d.phrase;
    sound('playNote', 4);
    speak(d.phrase);
  }
  function speakWelcome() {
    speak('¡Hola! Bienvenido a Jugando a las matemáticas. Elige tu departamento de Bolivia y a tu amigo guía para empezar.');
  }

  function requestAdultLock() {
    if (!state.deptId) { speak('Primero toca el botón de tu departamento.'); return; }
    const nickEl = document.getElementById('child-nickname');
    if (nickEl && nickEl.value.trim()) state.nickname = nickEl.value.trim();
    saveState();

    const target = randInt(2, 8);
    const opts = shuffle(new Array(target, target - 1, target + 2));
    const promptEl = document.getElementById('lock-math-prompt');
    if (promptEl) promptEl.innerHTML = 'Toca el número <strong>' + target + '</strong>:';
    const box = document.getElementById('lock-options');
    if (box) {
      box.innerHTML = '';
      opts.forEach((n) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'lock-num-btn';
        b.textContent = n;
        b.onclick = () => {
          if (n === target) { state.accompaniedSessions += 1; saveState(); closeLockModal(); openSkillsMap(); }
          else sound('playGentleRetry');
        };
        box.appendChild(b);
      });
    }
    const m = document.getElementById('adult-lock-modal');
    if (m) m.classList.remove('hidden');
    speak('Para empezar, el adulto acompañante debe tocar el número ' + target);
  }

  function closeLockModal() {
    const m = document.getElementById('adult-lock-modal');
    if (m) m.classList.add('hidden');
  }

  function switchView(id) {
    document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
    const el = document.getElementById(id);
    if (el) el.classList.add('active');
  }

  function goHome() { switchView('view-welcome'); }

  function openSkillsMap() {
    const d = TECHREP_DATA.departments.find((x) => x.id === state.deptId) || TECHREP_DATA.departments[0];
    const hIcon = document.getElementById('hud-guide-icon');
    const hName = document.getElementById('hud-player-name');
    const hGrade = document.getElementById('hud-grade-label');
    const hStars = document.getElementById('hud-stars-count');
    if (hIcon) hIcon.textContent = d.emoji;
    if (hName) hName.textContent = state.nickname;
    if (hGrade) hGrade.textContent = TECHREP_DATA.grades[state.grade] + ' · ' + d.name;
    const mastered = Object.values(state.progress).filter((p) => p.levelIndex >= 3).length;
    if (hStars) hStars.textContent = mastered + ' / ' + TECHREP_DATA.skills.length + ' ⭐';

    const list = document.getElementById('skills-path-list');
    const skills = TECHREP_DATA.skills.filter((s) => s.grade === state.grade);
    if (list) {
      list.innerHTML = '';
      skills.forEach((sk) => {
        const prog = state.progress[sk.id] || { levelIndex: 0 };
        const lvl = TECHREP_DATA.masteryLevels[prog.levelIndex] || TECHREP_DATA.masteryLevels[0];
        const card = document.createElement('div');
        card.className = 'skill-card';
        card.innerHTML =
          '<div class="skill-meta"><span class="skill-code-badge">' + sk.id + ' · Bloque ' + sk.block + '</span>' +
          '<span class="skill-title">' + sk.title + '</span><span class="skill-context">' + sk.context + '</span></div>' +
          '<div class="mastery-pill"><div style="font-size:1.5rem;">' + lvl.icon + '</div><div>' + lvl.label + '</div></div>';
        card.onclick = () => startSkillSession(sk);
        list.appendChild(card);
      });
    }
    const tip = document.getElementById('adult-tip-text');
    if (tip && skills[0]) tip.textContent = 'Consejo en casa: ' + skills[0].homeTip;
    switchView('view-map');
    speak('¡Muy bien, ' + state.nickname + '! Toca una tarjeta para empezar a jugar.');
  }

  function speakAdultTip() {
    const tip = document.getElementById('adult-tip-text');
    if (tip) speak(tip.textContent);
  }
  function buildSessionItems(skill, dept) {
    const items = new Array();
    const icon = dept.objectIcon;
    const obj = dept.objectName;
    const art = artPl(obj);
    const cuantos = cuantosW(obj);
    const gt = skill.gameType || 'arithmetic';

    for (let i = 0; i < 5; i++) {
      if (gt === 'compare_baskets') {
        const few = skill.id === 'I4-01' ? 1 : randInt(1, 3);
        const many = randInt(5, skill.max || 8);
        const askMore = i % 2 === 0;
        const leftMany = Math.random() > 0.5;
        items.push({
          type: 'compare_baskets',
          prompt: askMore ? 'Toca el cesto donde hay MÁS ' + obj : 'Toca el cesto donde hay MENOS ' + obj,
          leftCount: leftMany ? many : few,
          rightCount: leftMany ? few : many,
          correctSide: askMore ? (leftMany ? 'left' : 'right') : (leftMany ? 'right' : 'left'),
          icon, teachText: 'En un cesto hay ' + few + ' y en el otro ' + many + '. ¡Intenta de nuevo!'
        });
      } else if (gt === 'touch_count') {
        const target = randInt(2, Math.min(skill.max || 5, 10));
        items.push({
          type: 'touch_count',
          prompt: 'Toca ' + art + ' ' + target + ' ' + obj + ' uno por uno para contarlos',
          targetCount: target, icon,
          teachText: 'Toca cada ' + icon + ' despacio hasta llegar a ' + target + '.'
        });
      } else if (gt === 'visual_count_choice' || gt === 'number_recognition') {
        const count = randInt(1, Math.min(skill.max || 10, 12));
        items.push({
          type: 'choice',
          prompt: gt === 'number_recognition' ? 'Toca el número ' + count : '¿' + cuantos + ' ' + obj + ' hay en total?',
          visual: gt === 'number_recognition' ? '<div style="font-size:3rem;">🔢</div>' : '<div style="font-size:2.1rem;letter-spacing:6px;">' + icon.repeat(count) + '</div>',
          answer: String(count), choices: makeChoices(count, 0, 1).map(String),
          teachText: 'Cuenta uno por uno: hay ' + count + ' ' + obj + '.'
        });
      } else if (gt === 'shapes_colors') {
        const shapes = new Array(
          { name: 'Círculo rojo', html: '<div style="width:74px;height:74px;border-radius:50%;background:#ef4444;margin:auto;"></div>' },
          { name: 'Cuadrado azul', html: '<div style="width:74px;height:74px;background:#3b82f6;border-radius:8px;margin:auto;"></div>' },
          { name: 'Triángulo amarillo', html: '<div style="font-size:4.2rem;line-height:1;">🔺</div>' }
        );
        const t = shapes[i % shapes.length];
        items.push({
          type: 'choice', prompt: '¿Qué figura ves en pantalla?', visual: t.html,
          answer: t.name, choices: shuffle(shapes.map((s) => s.name)),
          teachText: 'Observa sus lados y color: es un ' + t.name + '.'
        });
      } else if (gt === 'aguayo_pattern') {
        const pats = new Array(
          { seq: new Array('🦙', '🌽', '🦙', '🌽'), ans: '🦙', opts: new Array('🦙', '🌽', '🍊') },
          { seq: new Array('🔴', '🟡', '🟢', '🔴', '🟡'), ans: '🟢', opts: new Array('🟢', '🔴', '🔵') },
          { seq: new Array('☀️', '🌙', '☀️', '🌙'), ans: '☀️', opts: new Array('☀️', '🌙', '⭐') }
        );
        const p = pats[i % pats.length];
        items.push({
          type: 'choice', prompt: 'Completa el tejido de aguayo: ¿qué figura sigue?',
          visual: '<div style="font-size:2.3rem;background:#fef3c7;padding:12px;border-radius:14px;">' + p.seq.join(' · ') + ' · ❓</div>',
          answer: p.ans, choices: shuffle(p.opts),
          teachText: 'Mira cómo se repite el dibujo: sigue ' + p.ans + '.'
        });
      } else if (gt === 'ordinals') {
        const anims = new Array('🦙', '🦜', '🐬', '🦩', '🦖');
        const maxP = Math.min(skill.max || 5, 5);
        const pos = randInt(1, maxP);
        const lbls = new Array('1.º (Primero)', '2.º (Segundo)', '3.º (Tercero)', '4.º (Cuarto)', '5.º (Quinto)');
        const row = anims.slice(0, maxP).map((a, idx) => '<span style="margin:0 8px;' + (idx === pos - 1 ? 'border-bottom:4px solid #f59e0b;' : '') + '">' + a + '</span>').join('');
        items.push({
          type: 'choice', prompt: 'Mira la fila de izquierda a derecha. ¿Qué lugar ocupa ' + anims[pos - 1] + '?',
          visual: '<div style="font-size:2.3rem;">' + row + '</div>',
          answer: lbls[pos - 1], choices: shuffle(lbls.slice(0, Math.max(3, maxP))).slice(0, 3),
          teachText: 'Está en el ' + lbls[pos - 1] + '.'
        });
      } else if (gt === 'before_after' || gt === 'order_numbers' || gt === 'sequence_step') {
        const step = skill.step || 1;
        const base = step < 0 ? randInt(4, 10) : randInt(2, Math.max(5, (skill.max || 20) - Math.abs(step) * 3));
        const n1 = base, n2 = base + step, n3 = base + step * 2;
        items.push({
          type: 'choice', prompt: 'Completa la serie: ' + n1 + ', ' + n2 + ', ___',
          visual: '<div style="font-size:2rem;font-weight:800;">' + n1 + ' ➔ ' + n2 + ' ➔ <span style="color:#d97706;">?</span></div>',
          answer: String(n3), choices: makeChoices(n3, 0, Math.abs(step)).map(String),
          teachText: 'La serie avanza de ' + step + ' en ' + step + ', sigue ' + n3 + '.'
        });
      } else if (gt === 'make_target') {
        const target = skill.target || 10;
        const a = randInt(1, target - 1);
        const ans = target - a;
        items.push({
          type: 'choice', prompt: 'Tienes ' + a + ' ' + obj + '. ¿' + cuantos + ' faltan para completar ' + target + '?',
          visual: '<div style="font-size:2rem;">' + icon.repeat(a) + ' + ❓ = ' + target + '</div>',
          answer: String(ans), choices: makeChoices(ans, 1, 1).map(String),
          teachText: a + ' + ' + ans + ' = ' + target + '.'
        });
      } else if (gt === 'add_sub_visual') {
        const isSub = skill.mode === 'sub' || (skill.id === 'I4-09' && i % 2 === 1);
        const a = randInt(3, 6);
        const b = skill.id === 'I4-09' ? 1 : randInt(1, Math.min(4, a - 1));
        const ans = isSub ? a - b : a + b;
        items.push({
          type: 'choice',
          prompt: isSub ? 'Tenías ' + a + ' ' + obj + ' y quitaste ' + b + '. ¿' + cuantos + ' quedan?' : 'Junta ' + a + ' ' + obj + ' con ' + b + ' más. ¿' + cuantos + ' hay?',
          visual: '<div style="font-size:2rem;">' + icon.repeat(a) + (isSub ? ' ➖ ' : ' ➕ ') + icon.repeat(b) + '</div>',
          answer: String(ans), choices: makeChoices(ans, 0, 1).map(String),
          teachText: isSub ? a + ' menos ' + b + ' son ' + ans + '.' : a + ' más ' + b + ' son ' + ans + '.'
        });
      } else {
        items.push(buildPrimaryItem(skill, dept, i));
      }
    }
    return items;
  }

