const App = (() => {
  const STORAGE_KEY = 'techrep_jugando_matematicas_v2';
  let state = {
    grade: 'inicial_4',
    deptId: null,
    nickname: 'Amiguito',
    progress: {},
    sessionMinutes: 0,
    accompaniedSessions: 0,
    familyChallengesCompleted: 0
  };
  let currentGame = {
    skill: null,
    stepIndex: 0,
    totalSteps: 5,
    items: [],
    startTime: 0,
    touchCounted: 0
  };

  function isFeminineObj(objName) {
    return /as$/i.test(String(objName || '').trim());
  }

  function artPlural(objName) {
    return isFeminineObj(objName) ? 'las' : 'los';
  }

  function cuantosWord(objName) {
    return isFeminineObj(objName) ? 'Cuántas' : 'Cuántos';
  }

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function shuffle(arr) {
    return [...arr].sort(() => Math.random() - 0.5);
  }

  function makeNumericChoices(answer, minVal = 0, step = 1) {
    const set = new Set([answer]);
    const offsets = [step, -step, step * 2, -step * 2, step + 1, 1, 2, 3];
    for (const off of shuffle(offsets)) {
      const candidate = answer + off;
      if (candidate >= minVal && candidate !== answer) set.add(candidate);
      if (set.size >= 3) break;
    }
    while (set.size < 3) set.add(answer + set.size + 1);
    return shuffle(Array.from(set));
  }

  function loadState() {
    try {
      const s = localStorage.getItem(STORAGE_KEY);
      if (s) state = { ...state, ...JSON.parse(s) };
    } catch (e) {}
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  function safeSpeak(text) {
    try {
      if (window.AudioEngine && typeof AudioEngine.speak === 'function') AudioEngine.speak(text);
    } catch (e) {}
  }

  function safeSound(fnName, arg) {
    try {
      if (window.AudioEngine && typeof AudioEngine[fnName] === 'function') AudioEngine[fnName](arg);
    } catch (e) {}
  }

  function renderDepartments() {
    const grid = document.getElementById('departments-grid');
    if (!grid) return;
    grid.innerHTML = '';
    TECHREP_DATA.departments.forEach((dept) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'dept-card' + (state.deptId === dept.id ? ' selected' : '');
      card.innerHTML =
        '<span class="dept-emoji">' + dept.emoji + '</span>' +
        '<span class="dept-name">' + dept.name + '</span>' +
        '<span class="dept-guide">' + dept.guide + '</span>';
      card.onclick = () => selectDepartment(dept.id);
      grid.appendChild(card);
    });
  }

  function selectGrade(gradeKey) {
    state.grade = gradeKey;
    saveState();
    document.querySelectorAll('.grade-chip').forEach((b) => b.classList.toggle('active', b.dataset.grade === gradeKey));
    safeSound('playNote', 2);
  }
  function selectDepartment(deptId) {
    state.deptId = deptId;
    saveState();
    renderDepartments();
    const dept = TECHREP_DATA.departments.find((d) => d.id === deptId);
    if (!dept) return;
    const bar = document.getElementById('selected-guide-bar');
    if (bar) bar.classList.remove('hidden');
    const avatar = document.getElementById('guide-avatar-big');
    if (avatar) avatar.textContent = dept.emoji;
    const nameLbl = document.getElementById('guide-name-label');
    if (nameLbl) nameLbl.textContent = dept.guide + ' de ' + dept.name + ' (' + dept.region + ')';
    const phraseLbl = document.getElementById('guide-phrase-label');
    if (phraseLbl) phraseLbl.textContent = dept.phrase;
    safeSound('playNote', 4);
    safeSpeak(dept.phrase);
  }

  function speakWelcome() {
    safeSpeak('¡Hola! Bienvenido a Jugando a las matemáticas. Elige tu departamento de Bolivia y a tu amigo guía para empezar.');
  }

  function requestAdultLock() {
    if (!state.deptId) {
      safeSpeak('Primero toca el botón de tu departamento.');
      return;
    }
    const nickInput = document.getElementById('child-nickname');
    const nick = nickInput ? nickInput.value.trim() : '';
    if (nick) state.nickname = nick;
    saveState();

    const targetNum = randInt(2, 8);
    const options = shuffle([targetNum, targetNum - 1, targetNum + 2]);
    const promptEl = document.getElementById('lock-math-prompt');
    if (promptEl) promptEl.innerHTML = 'Adulto acompañante, toca el número <strong>' + targetNum + '</strong>:';
    const box = document.getElementById('lock-options');
    if (box) {
      box.innerHTML = '';
      options.forEach((num) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'lock-num-btn';
        btn.textContent = num;
        btn.onclick = () => {
          if (num === targetNum) {
            state.accompaniedSessions += 1;
            saveState();
            closeLockModal();
            openSkillsMap();
          } else {
            safeSound('playGentleRetry');
          }
        };
        box.appendChild(btn);
      });
    }
    const modal = document.getElementById('adult-lock-modal');
    if (modal) modal.classList.remove('hidden');
    safeSpeak('Para empezar, el adulto acompañante debe tocar el número ' + targetNum);
  }

  function closeLockModal() {
    const modal = document.getElementById('adult-lock-modal');
    if (modal) modal.classList.add('hidden');
  }

  function switchView(id) {
    document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
    const target = document.getElementById(id);
    if (target) target.classList.add('active');
  }

  function goHome() {
    switchView('view-welcome');
  }

  function openSkillsMap() {
    const dept = TECHREP_DATA.departments.find((d) => d.id === state.deptId) || TECHREP_DATA.departments[0];
    const hudIcon = document.getElementById('hud-guide-icon');
    const hudName = document.getElementById('hud-player-name');
    const hudGrade = document.getElementById('hud-grade-label');
    const hudStars = document.getElementById('hud-stars-count');
    if (hudIcon) hudIcon.textContent = dept.emoji;
    if (hudName) hudName.textContent = state.nickname;
    if (hudGrade) hudGrade.textContent = TECHREP_DATA.grades[state.grade] + ' · ' + dept.name;
    const mastered = Object.values(state.progress).filter((p) => p.levelIndex >= 3).length;
    if (hudStars) hudStars.textContent = mastered + ' / ' + TECHREP_DATA.skills.length + ' ⭐';

    const gradeSkills = TECHREP_DATA.skills.filter((s) => s.grade === state.grade);
    const list = document.getElementById('skills-path-list');
    if (list) {
      list.innerHTML = '';
      gradeSkills.forEach((skill) => {
        const prog = state.progress[skill.id] || { levelIndex: 0 };
        const lvl = TECHREP_DATA.masteryLevels[prog.levelIndex] || TECHREP_DATA.masteryLevels[0];
        const card = document.createElement('div');
        card.className = 'skill-card';
        card.innerHTML =
          '<div class="skill-meta"><span class="skill-code-badge">' + skill.id + ' · Bloque ' + skill.block + '</span>' +
          '<span class="skill-title">' + skill.title + '</span><span class="skill-context">' + skill.context + '</span></div>' +
          '<div class="mastery-pill"><div style="font-size:1.5rem;">' + lvl.icon + '</div><div>' + lvl.label + '</div></div>';
        card.onclick = () => startSkillSession(skill);
        list.appendChild(card);
      });
    }
    const tipEl = document.getElementById('adult-tip-text');
    if (tipEl && gradeSkills[0]) tipEl.textContent = 'Consejo en casa: ' + gradeSkills[0].homeTip;
    switchView('view-map');
    safeSpeak('¡Muy bien, ' + state.nickname + '! Toca una tarjeta para empezar a jugar.');
  }
  function speakAdultTip() {
    const tipEl = document.getElementById('adult-tip-text');
    if (tipEl) safeSpeak(tipEl.textContent);
  }

  function buildSessionItems(skill, dept) {
    const items = new Array();
    const icon = dept.objectIcon;
    const obj = dept.objectName;
    const art = artPlural(obj);
    const cuantos = cuantosWord(obj);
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
          icon,
          teachText: 'En un cesto hay ' + few + ' y en el otro ' + many + '. ¡Intenta de nuevo!'
        });
      } else if (gt === 'touch_count') {
        const target = randInt(2, Math.min(skill.max || 5, 10));
        items.push({
          type: 'touch_count',
          prompt: 'Toca ' + art + ' ' + target + ' ' + obj + ' uno por uno para contarlos',
          targetCount: target,
          icon,
          teachText: 'Toca cada ' + icon + ' despacio hasta llegar a ' + target + '.'
        });
      } else if (gt === 'visual_count_choice' || gt === 'number_recognition') {
        const maxN = Math.min(skill.max || 10, 12);
        const count = randInt(1, maxN);
        items.push({
          type: 'choice',
          prompt: gt === 'number_recognition' ? 'Toca el número ' + count : '¿' + cuantos + ' ' + obj + ' hay en total?',
          visual: gt === 'number_recognition' ? '<div style="font-size:3rem;">🔢</div>' : '<div style="font-size:2.1rem;letter-spacing:6px;">' + icon.repeat(count) + '</div>',
          answer: String(count),
          choices: makeNumericChoices(count, 0, 1).map(String),
          teachText: 'Cuenta uno por uno: hay ' + count + ' ' + obj + '.'
        });
      } else if (gt === 'shapes_colors') {
        const shapes = new Array(
          { name: 'Círculo rojo', html: '<div style="width:74px;height:74px;border-radius:50%;background:#ef4444;margin:auto;"></div>' },
          { name: 'Cuadrado azul', html: '<div style="width:74px;height:74px;background:#3b82f6;border-radius:8px;margin:auto;"></div>' },
          { name: 'Triángulo amarillo', html: '<div style="font-size:4.2rem;line-height:1;">🔺</div>' }
        );
        const target = shapes[i % shapes.length];
        items.push({
          type: 'choice',
          prompt: '¿Qué figura ves en pantalla?',
          visual: target.html,
          answer: target.name,
          choices: shuffle(shapes.map((s) => s.name)),
          teachText: 'Observa sus lados y color: es un ' + target.name + '.'
        });
      } else if (gt === 'aguayo_pattern') {
        const patterns = new Array(
          { seq: new Array('🦙', '🌽', '🦙', '🌽'), ans: '🦙', opts: new Array('🦙', '🌽', '🍊') },
          { seq: new Array('🔴', '🟡', '🟢', '🔴', '🟡'), ans: '🟢', opts: new Array('🟢', '🔴', '🔵') },
          { seq: new Array('☀️', '🌙', '☀️', '🌙'), ans: '☀️', opts: new Array('☀️', '🌙', '⭐') }
        );
        const p = patterns[i % patterns.length];
        items.push({
          type: 'choice',
          prompt: 'Completa el tejido de aguayo: ¿qué figura sigue?',
          visual: '<div style="font-size:2.3rem;background:#fef3c7;padding:12px;border-radius:14px;">' + p.seq.join(' · ') + ' · ❓</div>',
          answer: p.ans,
          choices: shuffle(p.opts),
          teachText: 'Mira cómo se repite el dibujo: sigue ' + p.ans + '.'
        });
      } else if (gt === 'ordinals') {
        const animals = new Array('🦙', '🦜', '🐬', '🦩', '🦖');
        const maxPos = Math.min(skill.max || 5, 5);
        const pos = randInt(1, maxPos);
        const labels = new Array('1.º (Primero)', '2.º (Segundo)', '3.º (Tercero)', '4.º (Cuarto)', '5.º (Quinto)');
        const row = animals.slice(0, maxPos).map((a, idx) => '<span style="margin:0 8px;' + (idx === pos - 1 ? 'border-bottom:4px solid #f59e0b;' : '') + '">' + a + '</span>').join('');
        items.push({
          type: 'choice',
          prompt: 'Mira la fila de izquierda a derecha. ¿Qué lugar ocupa ' + animals[pos - 1] + '?',
          visual: '<div style="font-size:2.3rem;">' + row + '</div>',
          answer: labels[pos - 1],
          choices: shuffle(labels.slice(0, Math.max(3, maxPos))).slice(0, 3),
          teachText: 'Contando desde el inicio de la fila, está en el ' + labels[pos - 1] + '.'
        });
      } else if (gt === 'before_after' || gt === 'order_numbers' || gt === 'sequence_step') {
        const step = skill.step || 1;
        const base = step < 0 ? randInt(4, 10) : randInt(2, Math.max(5, (skill.max || 20) - Math.abs(step) * 3));
        const n1 = base, n2 = base + step, n3 = base + step * 2;
        items.push({
          type: 'choice',
          prompt: 'Completa la serie numérica: ' + n1 + ', ' + n2 + ', ___',
          visual: '<div style="font-size:2rem;font-weight:800;">' + n1 + ' ➔ ' + n2 + ' ➔ <span style="color:#d97706;">?</span></div>',
          answer: String(n3),
          choices: makeNumericChoices(n3, 0, Math.abs(step)).map(String),
          teachText: 'La serie avanza de ' + step + ' en ' + step + ', así que sigue ' + n3 + '.'
        });
      } else if (gt === 'make_target') {
        const target = skill.target || 10;
        const a = randInt(1, target - 1);
        const ans = target - a;
        items.push({
          type: 'choice',
          prompt: 'Tienes ' + a + ' ' + obj + '. ¿' + cuantos + ' faltan para completar ' + target + '?',
          visual: '<div style="font-size:2rem;">' + icon.repeat(a) + ' + ❓ = ' + target + '</div>',
          answer: String(ans),
          choices: makeNumericChoices(ans, 1, 1).map(String),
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
          answer: String(ans),
          choices: makeNumericChoices(ans, 0, 1).map(String),
          teachText: isSub ? a + ' menos ' + b + ' son ' + ans + '.' : a + ' más ' + b + ' son ' + ans + '.'
        });
      } else {
        items.push(buildPrimaryItem(skill, dept, i));
      }
    }
    return items;
  }
  function buildPrimaryItem(skill, dept, i) {
    const gt = skill.gameType;
    const icon = dept.objectIcon;
    const obj = dept.objectName;
    const cuantos = cuantosWord(obj);

    if (gt === 'number_line') {
      const start = randInt(2, 10);
      const jump = randInt(2, 6);
      const ans = start + jump;
      return {
        type: 'choice',
        prompt: 'La rana está en el ' + start + ' y da un salto de +' + jump + '. ¿A qué número llega?',
        visual: '<div style="font-size:1.4rem;background:#e0f2fe;padding:12px;border-radius:12px;font-weight:700;">🐸 ' + start + ' ➔ (+' + jump + ' saltos) ➔ 🏁 ?</div>',
        answer: String(ans),
        choices: makeNumericChoices(ans, 1, 1).map(String),
        teachText: 'Si empiezas en ' + start + ' y avanzas ' + jump + ', llegas al ' + ans + '.'
      };
    }

    if (gt === 'compare_signs') {
      const max = skill.max || 100;
      const a = randInt(5, max);
      const b = i === 2 ? a : randInt(5, max);
      const sign = a > b ? '>' : (a < b ? '<' : '=');
      return {
        type: 'choice',
        prompt: 'Elige el signo correcto para comparar ambos números:',
        visual: '<div style="font-size:2.3rem;font-weight:800;">' + a + ' <span style="color:#d97706;">( ? )</span> ' + b + '</div>',
        answer: sign,
        choices: new Array('<', '>', '='),
        teachText: a + ' ' + sign + ' ' + b + '. Recuerda que la boca abierta apunta al número mayor.'
      };
    }

    if (gt === 'place_value') {
      const max = skill.max || 99;
      const num = randInt(max >= 1000 ? 1200 : (max >= 100 ? 120 : 14), max);
      const u = num % 10;
      const d = Math.floor((num % 100) / 10);
      const c = Math.floor((num % 1000) / 100);
      const askC = max >= 100 && i % 3 === 0;
      const askD = !askC && i % 2 === 0;
      const label = askC ? 'CENTENAS' : (askD ? 'DECENAS' : 'UNIDADES');
      const ans = askC ? c : (askD ? d : u);
      return {
        type: 'choice',
        prompt: 'En el número ' + num + ', ¿cuántas ' + label + ' hay?',
        visual: '<div style="font-size:2.6rem;font-weight:900;letter-spacing:4px;">' + num + '</div>',
        answer: String(ans),
        choices: makeNumericChoices(ans, 0, 1).map(String),
        teachText: 'El número ' + num + ' tiene ' + ans + ' ' + label.toLowerCase() + '.'
      };
    }

    if (gt === 'even_odd') {
      const n = randInt(4, 50);
      const isEven = n % 2 === 0;
      return {
        type: 'choice',
        prompt: 'El número ' + n + ', ¿es PAR o IMPAR?',
        visual: '<div style="font-size:2.6rem;font-weight:900;">' + n + '</div>',
        answer: isEven ? 'Par' : 'Impar',
        choices: new Array('Par', 'Impar'),
        teachText: isEven ? n + ' termina en cifra par, así que es Par.' : n + ' no se puede dividir en parejas exactas, es Impar.'
      };
    }

    if (gt === 'rounding') {
      const base = randInt(1, 8) * 100;
      const extra = randInt(12, 88);
      const n = base + extra;
      const ans = extra >= 50 ? base + 100 : base;
      return {
        type: 'choice',
        prompt: 'Redondea Bs ' + n + ' a la centena más cercana:',
        visual: '<div style="font-size:2.3rem;font-weight:800;">Bs ' + n + ' ≈ ?</div>',
        answer: 'Bs ' + ans,
        choices: shuffle(new Array('Bs ' + base, 'Bs ' + (base + 100), 'Bs ' + (base + 50))),
        teachText: 'Como ' + n + ' está más cerca de ' + ans + ', se redondea a Bs ' + ans + '.'
      };
    }

    if (gt === 'bolivian_money') {
      const lvl = skill.level || 1;
      if (lvl === 1) {
        const coins = new Array(1, 2, 5);
        const a = coins[i % 3], b = coins[(i + 1) % 3];
        const ans = a + b;
        return {
          type: 'choice',
          prompt: 'Tienes una moneda de Bs ' + a + ' y otra de Bs ' + b + '. ¿Cuánto dinero tienes?',
          visual: '<div style="font-size:1.8rem;">🪙 Bs ' + a + ' + 🪙 Bs ' + b + '</div>',
          answer: 'Bs ' + ans,
          choices: makeNumericChoices(ans, 1, 1).map((x) => 'Bs ' + x),
          teachText: 'Bs ' + a + ' + Bs ' + b + ' = Bs ' + ans + '.'
        };
      }
      const bill = lvl >= 4 ? 100 : (lvl === 3 ? 50 : 20);
      const cost = lvl >= 4 ? randInt(35, 85) : (lvl === 3 ? randInt(15, 40) : randInt(6, 17));
      const change = bill - cost;
      return {
        type: 'choice',
        prompt: 'Pagas Bs ' + cost + ' con un billete de Bs ' + bill + '. ¿Cuánto es tu vuelto?',
        visual: '<div style="font-size:1.6rem;font-weight:700;">💵 Bs ' + bill + ' ➖ 🛍️ Bs ' + cost + '</div>',
        answer: 'Bs ' + change,
        choices: makeNumericChoices(change, 1, 2).map((x) => 'Bs ' + x),
        teachText: 'Restamos ' + bill + ' - ' + cost + ' = Bs ' + change + ' de vuelto.'
      };
    }

    if (gt === 'clock_time') {
      const h = randInt(1, 11);
      const mins = skill.level === 1 ? (i % 2 === 0 ? '00' : '30') : (i % 2 === 0 ? '15' : '45');
      const ans = h + ':' + mins;
      return {
        type: 'choice',
        prompt: skill.level === 3 ? 'La clase empezó a las ' + h + ':00 y duró ' + mins + ' minutos. ¿A qué hora terminó?' : '¿Qué hora marca el reloj?',
        visual: '<div style="font-size:2.4rem;background:#f1f5f9;padding:12px 20px;border-radius:14px;display:inline-block;font-weight:800;">🕒 ' + ans + '</div>',
        answer: ans,
        choices: shuffle(new Array(ans, (h + 1) + ':' + mins, h + ':' + (mins === '00' ? '30' : '00'))),
        teachText: 'La hora correcta es ' + ans + '.'
      };
    }

    if (gt === 'fractions_visual' || gt === 'fractions_compare' || gt === 'fractions_same_den') {
      const den = (new Array(2, 3, 4))[i % 3];
      const num = randInt(1, den - 1);
      if (gt === 'fractions_same_den') {
        const a = 1, b = randInt(1, 2);
        return {
          type: 'choice',
          prompt: 'Suma las porciones: ' + a + '/4 + ' + b + '/4 = ?',
          visual: '<div style="font-size:2rem;font-weight:800;">🍕 ' + a + '/4 + ' + b + '/4</div>',
          answer: (a + b) + '/4',
          choices: shuffle(new Array((a + b) + '/4', (a + b) + '/8', '4/4')),
          teachText: 'Al tener el mismo denominador, sumamos arriba: ' + a + ' + ' + b + ' = ' + (a + b) + '/4.'
        };
      }
      const cells = Array.from({ length: den }, (_, idx) =>
        '<span style="display:inline-block;width:36px;height:36px;border:2px solid #1e293b;background:' + (idx < num ? '#f59e0b' : '#ffffff') + ';"></span>'
      ).join('');
      return {
        type: 'choice',
        prompt: '¿Qué fracción representa la parte pintada de naranja?',
        visual: '<div style="margin:8px auto;">' + cells + '</div>',
        answer: num + '/' + den,
        choices: shuffle(new Array(num + '/' + den, den + '/' + num, '1/' + (den + 1))),
        teachText: 'Hay ' + num + ' parte(s) pintada(s) de ' + den + ' partes iguales: ' + num + '/' + den + '.'
      };
    }

    return buildPrimaryOpsAndGeo(skill, dept, i);
  }
    function buildPrimaryOpsAndGeo(skill, dept, i) {
    const gt = skill.gameType;
    const icon = dept.objectIcon;
    const obj = dept.objectName;
    const cuantos = cuantosWord(obj);

    if (gt === 'perimeter') {
      const w = randInt(3, 9);
      const h = i % 2 === 0 ? w : randInt(2, 6);
      const per = 2 * (w + h);
      return {
        type: 'choice',
        prompt: i % 2 === 0 ? 'Un cuadrado tiene lados de ' + w + ' m. ¿Cuál es su perímetro?' : 'Un rectángulo mide ' + w + ' m de largo y ' + h + ' m de ancho. ¿Cuál es su perímetro?',
        visual: '<div style="border:3px solid #2563eb;width:120px;height:' + (i % 2 === 0 ? '120px' : '75px') + ';margin:auto;display:flex;align-items:center;justify-content:center;font-weight:700;">' + w + 'm × ' + h + 'm</div>',
        answer: per + ' m',
        choices: makeNumericChoices(per, 4, 2).map((x) => x + ' m'),
        teachText: 'El perímetro es la suma de los 4 lados: ' + w + ' + ' + h + ' + ' + w + ' + ' + h + ' = ' + per + ' m.'
      };
    }

    if (gt === 'geometry_2d' || gt === 'geometry_3d') {
      const bank = gt === 'geometry_3d'
        ? new Array(
            { q: '¿Qué cuerpo geométrico tiene forma de pelota de fútbol?', v: '⚽', a: 'Esfera', opts: new Array('Esfera', 'Cubo', 'Cilindro') },
            { q: '¿Qué cuerpo geométrico tiene 6 caras cuadradas iguales como un dado?', v: '🎲', a: 'Cubo', opts: new Array('Cubo', 'Cono', 'Esfera') },
            { q: '¿Qué cuerpo geométrico tiene forma de lata de leche o vaso?', v: '🥫', a: 'Cilindro', opts: new Array('Cilindro', 'Pirámide', 'Cubo') }
          )
        : new Array(
            { q: '¿Cuántos lados tiene un triángulo?', v: '🔺', a: '3 lados', opts: new Array('3 lados', '4 lados', '5 lados') },
            { q: '¿Cuántos vértices (esquinas) tiene un cuadrado?', v: '🟧', a: '4 vértices', opts: new Array('4 vértices', '3 vértices', '6 vértices') },
            { q: '¿Qué figura tiene 4 lados y 4 ángulos rectos de 90°?', v: '🖼️', a: 'Rectángulo', opts: new Array('Rectángulo', 'Triángulo', 'Círculo') }
          );
      const item = bank[i % bank.length];
      return {
        type: 'choice',
        prompt: item.q,
        visual: '<div style="font-size:3.5rem;">' + item.v + '</div>',
        answer: item.a,
        choices: shuffle(item.opts),
        teachText: 'La respuesta correcta es: ' + item.a + '.'
      };
    }

    if (gt === 'measurement' || gt === 'probability' || gt === 'pictogram') {
      if (gt === 'measurement') {
        const isLen = skill.unit === 'length';
        return {
          type: 'choice',
          prompt: isLen ? '¿Cuántos centímetros tiene 1 metro completo?' : '¿Cuántos gramos tiene 1 kilogramo (1 kg) de arroz?',
          visual: '<div style="font-size:2.6rem;">' + (isLen ? '📏 1 m = ? cm' : '⚖️ 1 kg = ? g') + '</div>',
          answer: isLen ? '100 cm' : '1.000 g',
          choices: isLen ? shuffle(new Array('100 cm', '10 cm', '50 cm')) : shuffle(new Array('1.000 g', '100 g', '500 g')),
          teachText: isLen ? '1 metro equivale a 100 centímetros.' : '1 kilogramo equivale a 1.000 gramos.'
        };
      }
      if (gt === 'probability') {
        const cases = new Array(
          { q: 'Si en una bolsa solo hay bolillas rojas, sacar una roja es:', a: 'Seguro', opts: new Array('Seguro', 'Imposible', 'Poco posible') },
          { q: 'Que mañana llueva en la ciudad es un evento:', a: 'Posible', opts: new Array('Posible', 'Imposible', 'Seguro') },
          { q: 'Que un perro salga volando como avión es:', a: 'Imposible', opts: new Array('Imposible', 'Seguro', 'Posible') }
        );
        const c = cases[i % cases.length];
        return {
          type: 'choice',
          prompt: c.q,
          visual: '<div style="font-size:2.8rem;">🎲</div>',
          answer: c.a,
          choices: shuffle(c.opts),
          teachText: 'Analiza si puede pasar o no: es ' + c.a + '.'
        };
      }
      const v1 = randInt(3, 7), v2 = randInt(2, 6);
      return {
        type: 'choice',
        prompt: 'Según la tabla, ¿cuántos votos tienen en total ' + icon + ' y 🍎?',
        visual: '<div style="font-size:1.3rem;background:#f8fafc;padding:10px;border-radius:12px;">' + icon + ': ' + '⭐'.repeat(v1) + ' (' + v1 + ')<br>🍎: ' + '⭐'.repeat(v2) + ' (' + v2 + ')</div>',
        answer: String(v1 + v2),
        choices: makeNumericChoices(v1 + v2, 2, 1).map(String),
        teachText: 'Sumamos ambas filas: ' + v1 + ' + ' + v2 + ' = ' + (v1 + v2) + '.'
      };
    }

    if (gt === 'mult_visual' || gt === 'division_visual' || gt === 'division_remainder') {
      if (gt === 'division_remainder') {
        const div = randInt(3, 5);
        const q = randInt(2, 4);
        const rem = randInt(1, div - 1);
        const total = div * q + rem;
        return {
          type: 'choice',
          prompt: 'Repartes ' + total + ' ' + obj + ' entre ' + div + ' amigos en partes iguales. ¿' + cuantos + ' SOBRAN?',
          visual: '<div style="font-size:1.8rem;font-weight:800;">' + total + ' ÷ ' + div + ' ➔ ¿Residuo?</div>',
          answer: String(rem),
          choices: makeNumericChoices(rem, 0, 1).map(String),
          teachText: div + ' × ' + q + ' = ' + (div * q) + ', así que sobran ' + rem + '.'
        };
      }
      if (gt === 'division_visual') {
        const groups = randInt(2, 5);
        const perGroup = randInt(2, 6);
        const total = groups * perGroup;
        return {
          type: 'choice',
          prompt: 'Reparte ' + total + ' ' + obj + ' en ' + groups + ' grupos iguales. ¿' + cuantos + ' van en cada grupo?',
          visual: '<div style="font-size:2rem;font-weight:800;">' + total + ' ÷ ' + groups + ' = ?</div>',
          answer: String(perGroup),
          choices: makeNumericChoices(perGroup, 1, 1).map(String),
          teachText: total + ' dividido entre ' + groups + ' es ' + perGroup + '.'
        };
      }
      const g = randInt(2, 5);
      const n = (new Array(2, 5, 10))[i % 3];
      const ans = g * n;
      return {
        type: 'choice',
        prompt: 'Hay ' + g + ' grupos con ' + n + ' ' + obj + ' cada uno. ¿' + cuantos + ' hay en total?',
        visual: '<div style="font-size:1.6rem;">' + Array(g).fill('(' + icon.repeat(Math.min(n, 5)) + ')').join(' ') + '</div>',
        answer: String(ans),
        choices: makeNumericChoices(ans, 2, n).map(String),
        teachText: g + ' veces ' + n + ' (' + g + ' × ' + n + ') = ' + ans + '.'
      };
        function buildArithmeticOrWord(skill, dept) {
    const gt = skill.gameType;
    const obj = dept.objectName;
    const cuantos = cuantosWord(obj);

    if (gt === 'word_problem') {
      const a = randInt(4, 15);
      const b = randInt(2, 9);
      const isAdd = Math.random() > 0.4;
      const ans = isAdd ? a + b : a - b;
      return {
        type: 'choice',
        prompt: isAdd
          ? dept.guide + ' compró ' + a + ' ' + obj + ' en la feria y luego le regalaron ' + b + '. ¿' + cuantos + ' tiene ahora?'
          : dept.guide + ' tenía ' + a + ' ' + obj + ' y compartió ' + b + ' con sus amigos. ¿' + cuantos + ' le quedan?',
        visual: '<div style="font-size:2.2rem;">' + dept.emoji + ' ' + dept.objectIcon + '</div>',
        answer: String(ans),
        choices: makeNumericChoices(ans, 1, 1).map(String),
        teachText: (isAdd ? a + ' + ' + b : a + ' - ' + b) + ' = ' + ans + '.'
      };
    }

    if (gt === 'mult_2digit') {
      const a = randInt(12, 34);
      const b = randInt(2, 5);
      const ans = a * b;
      return {
        type: 'choice',
        prompt: 'Calcula la multiplicación: ' + a + ' × ' + b,
        visual: '<div style="font-size:2.3rem;font-weight:900;">' + a + ' × ' + b + ' = ?</div>',
        answer: String(ans),
        choices: makeNumericChoices(ans, 10, b).map(String),
        teachText: a + ' × ' + b + ' = ' + ans + '.'
      };
    }

    if (skill.op === '×') {
      const tableSet = skill.tables === '2_5_10' ? new Array(2, 5, 10) : (skill.tables === '3_4_6' ? new Array(3, 4, 6) : new Array(7, 8, 9));
      const a = tableSet[randInt(0, tableSet.length - 1)];
      const b = randInt(2, 10);
      const ans = a * b;
      return {
        type: 'choice',
        prompt: '¿Cuánto es ' + a + ' × ' + b + '?',
        visual: '<div style="font-size:2.4rem;font-weight:900;">' + a + ' × ' + b + ' = ?</div>',
        answer: String(ans),
        choices: makeNumericChoices(ans, 2, a).map(String),
        teachText: a + ' × ' + b + ' = ' + ans + '.'
      };
    }

    const op = skill.op === '-' ? '-' : '+';
    const max = skill.max || 20;
    let a = randInt(Math.max(2, Math.floor(max * 0.2)), Math.max(5, Math.floor(max * 0.6)));
    let b = randInt(1, Math.max(3, Math.floor(max * 0.35)));
    if (op === '-' && b > a) { const tmp = a; a = b; b = tmp; }
    const ans = op === '+' ? a + b : a - b;
    return {
      type: 'choice',
      prompt: 'Resuelve la operación: ' + a + ' ' + op + ' ' + b,
      visual: '<div style="font-size:2.4rem;font-weight:900;">' + a + ' ' + op + ' ' + b + ' = ?</div>',
      answer: String(ans),
      choices: makeNumericChoices(ans, 0, max >= 100 ? 10 : 1).map(String),
      teachText: a + ' ' + op + ' ' + b + ' = ' + ans + '.'
    };
  }

  function startSkillSession(skill) {
    const dept = TECHREP_DATA.departments.find((d) => d.id === state.deptId) || TECHREP_DATA.departments[0];
    currentGame = {
      skill,
      stepIndex: 0,
      totalSteps: 5,
      items: buildSessionItems(skill, dept),
      startTime: Date.now(),
      touchCounted: 0
    };
    const avatar = document.getElementById('stage-guide-avatar');
    const code = document.getElementById('stage-skill-code');
    if (avatar) avatar.textContent = dept.emoji;
    if (code) code.textContent = skill.id + ' · ' + skill.title;
    switchView('view-game');
    renderCurrentStep();
  }

  function renderCurrentStep() {
    const item = currentGame.items[currentGame.stepIndex];
    if (!item) return finishSkillSession();

    const fill = document.getElementById('game-progress-fill');
    if (fill) fill.style.width = Math.round((currentGame.stepIndex / currentGame.totalSteps) * 100) + '%';

    const promptEl = document.getElementById('stage-question-text');
    if (promptEl) promptEl.textContent = item.prompt;

    const fbBanner = document.getElementById('feedback-banner');
    if (fbBanner) fbBanner.classList.add('hidden');

    const area = document.getElementById('interactive-board');
    if (!area) return;
    area.innerHTML = '';

    if (item.type === 'compare_baskets') {
      const wrap = document.createElement('div');
      wrap.style.cssText = 'display:flex;gap:16px;justify-content:center;flex-wrap:wrap;margin-top:12px;';
      (new Array('left', 'right')).forEach((side) => {
        const count = side === 'left' ? item.leftCount : item.rightCount;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'choice-btn';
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
        b.type = 'button';
        b.className = 'choice-btn';
        b.style.cssText = 'font-size:2.2rem;padding:12px 16px;';
        b.textContent = item.icon;
        b.onclick = () => {
          if (b.dataset.done) return;
          b.dataset.done = '1';
          b.style.opacity = '0.35';
          currentGame.touchCounted += 1;
          counter.textContent = currentGame.touchCounted + ' / ' + item.targetCount;
          safeSpeak(String(currentGame.touchCounted));
          if (currentGame.touchCounted >= item.targetCount) {
            setTimeout(() => checkAnswer(true, ''), 400);
          }
        };
        row.appendChild(b);
      }
      area.appendChild(counter);
      area.appendChild(row);
    } else {
      if (item.visual) {
        const vis = document.createElement('div');
        vis.style.cssText = 'margin:12px 0;';
        vis.innerHTML = item.visual;
        area.appendChild(vis);
      }
      const grid = document.createElement('div');
      grid.style.cssText = 'display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin-top:14px;';
      item.choices.forEach((ch) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'choice-btn';
        btn.style.cssText = 'min-width:110px;padding:14px 20px;font-size:1.3rem;font-weight:800;';
        btn.textContent = ch;
        btn.onclick = () => checkAnswer(String(ch) === String(item.answer), item.teachText);
        grid.appendChild(btn);
      });
      area.appendChild(grid);
    }

    safeSpeak(item.prompt);
  }

  function checkAnswer(isCorrect, teachText) {
    const fbBanner = document.getElementById('feedback-banner');
    const fbIcon = document.getElementById('feedback-icon');
    const fbMsg = document.getElementById('feedback-message');
    if (fbBanner) fbBanner.classList.remove('hidden');

    if (isCorrect) {
      safeSound('playSuccess');
      if (fbIcon) fbIcon.textContent = '⭐';
      if (fbMsg) fbMsg.textContent = '¡Excelente, ' + state.nickname + '!';
      setTimeout(() => {
        currentGame.stepIndex += 1;
        if (currentGame.stepIndex >= currentGame.totalSteps) finishSkillSession();
        else renderCurrentStep();
      }, 750);
    } else {
      safeSound('playGentleRetry');
      if (fbIcon) fbIcon.textContent = '💡';
      if (fbMsg) fbMsg.textContent = teachText || '¡Inténtalo otra vez!';
      safeSpeak(teachText || 'Inténtalo otra vez');
    }
  }

  function finishSkillSession() {
    const skillId = currentGame.skill.id;
    const prev = state.progress[skillId] || { levelIndex: 0, sessions: 0 };
    const nextIdx = Math.min(4, prev.levelIndex + 1);
    state.progress[skillId] = { levelIndex: nextIdx, sessions: (prev.sessions || 0) + 1 };
    state.sessionMinutes += Math.max(1, Math.round((Date.now() - currentGame.startTime) / 60000));
    saveState();
    safeSound('playCelebration');
    safeSpeak('¡Felicidades, ' + state.nickname + '! Completaste ' + currentGame.skill.title);
    openSkillsMap();
  }

  function exitGame() {
    openSkillsMap();
  }

  function repeatQuestion() {
    const item = currentGame.items[currentGame.stepIndex];
    if (item) safeSpeak(item.prompt);
  }

  function switchAdminRole(role) {
    document.querySelectorAll('.role-tab').forEach((t) => t.classList.toggle('active', t.dataset.role === role));
    const box = document.getElementById('admin-content');
    if (!box) return;
    const mastered = Object.values(state.progress).filter((p) => p.levelIndex >= 3).length;
    box.innerHTML = '<p><strong>Perfil activo:</strong> ' + role.toUpperCase() + '</p>' +
      '<p><strong>Estudiante:</strong> ' + state.nickname + ' (' + TECHREP_DATA.grades[state.grade] + ')</p>' +
      '<p><strong>Habilidades dominadas:</strong> ' + mastered + ' de ' + TECHREP_DATA.skills.length + '</p>' +
      '<p><strong>Sesiones acompañadas:</strong> ' + state.accompaniedSessions + '</p>';
  }

  function init() {
    loadState();
    renderDepartments();
    selectGrade(state.grade);
    if (state.deptId) selectDepartment(state.deptId);

    const soundBtn = document.getElementById('btn-sound-toggle');
    if (soundBtn) {
      soundBtn.onclick = () => {
        if (window.AudioEngine && typeof AudioEngine.toggleMute === 'function') {
          const muted = AudioEngine.toggleMute();
          soundBtn.textContent = muted ? '🔇' : '🔊';
        }
      };
    }
    const adultBtn = document.getElementById('btn-adult-zone');
    if (adultBtn) {
      adultBtn.onclick = () => {
        switchAdminRole('familia');
        switchView('view-admin');
      };
    }
  }
document.addEventListener('DOMContentLoaded', init);
return {
selectGrade,
selectDepartment,
speakWelcome,
requestAdultLock,
closeLockModal,
goHome,
openSkillsMap,
speakAdultTip,
exitGame,
repeatQuestion,
switchAdminRole
};
})();

    }

    return buildArithmeticOrWord(skill, dept);
  }
