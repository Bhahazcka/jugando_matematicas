const App = (() => {
  const STORAGE_KEY = 'techrep_jugando_matematicas_v1';
  let state = { grade: 'inicial_4', deptId: null, nickname: 'Amiguito', progress: {}, sessionMinutes: 0, accompaniedSessions: 0, familyChallengesCompleted: 0 };
  let currentGame = { skill: null, stepIndex: 0, totalSteps: 5, items: [], startTime: 0 };

  function loadState() {
    try { const s = localStorage.getItem(STORAGE_KEY); if (s) state = { ...state, ...JSON.parse(s) }; } catch (e) {}
  }
  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
  }
  function registerServiceWorker() {
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
  function renderDepartments() {
    const grid = document.getElementById('departments-grid');
    if (!grid) return;
    grid.innerHTML = '';
    TECHREP_DATA.departments.forEach((dept) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `dept-card ${state.deptId === dept.id ? 'selected' : ''}`;
      card.innerHTML = `<span class="dept-emoji">${dept.emoji}</span><span class="dept-name">${dept.name}</span><span class="dept-guide">${dept.guide}</span>`;
      card.onclick = () => selectDepartment(dept.id);
      grid.appendChild(card);
    });
  }
  function selectGrade(gradeKey) {
    state.grade = gradeKey;
    saveState();
    document.querySelectorAll('.grade-chip').forEach((b) => b.classList.toggle('active', b.dataset.grade === gradeKey));
    AudioEngine.playNote(2);
  }
  function selectDepartment(deptId) {
    state.deptId = deptId;
    saveState();
    renderDepartments();
    const dept = TECHREP_DATA.departments.find((d) => d.id === deptId);
    if (!dept) return;
    document.getElementById('selected-guide-bar').classList.remove('hidden');
    document.getElementById('guide-avatar-big').textContent = dept.emoji;
    document.getElementById('guide-name-label').textContent = `${dept.guide} de ${dept.name} (${dept.region})`;
    document.getElementById('guide-phrase-label').textContent = dept.phrase;
    AudioEngine.playNote(4);
    AudioEngine.speak(dept.phrase);
  }
  function speakWelcome() {
    AudioEngine.speak('¡Hola! Bienvenido a Jugando a las matemáticas. Elige tu departamento de Bolivia y a tu amigo guía para empezar.');
  }
  function requestAdultLock() {
    if (!state.deptId) { AudioEngine.speak('Primero toca el botón de tu departamento.'); return; }
    const nick = document.getElementById('child-nickname').value.trim();
    if (nick) state.nickname = nick;
    saveState();
    const targetNum = Math.floor(Math.random() * 7) + 2;
    const options = [targetNum, targetNum - 1, targetNum + 2].sort(() => Math.random() - 0.5);
    document.getElementById('lock-math-prompt').innerHTML = `Adulto acompañante, toca el número <strong>${targetNum}</strong> para confirmar:`;
    const box = document.getElementById('lock-options');
    box.innerHTML = '';
    options.forEach((num) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'lock-num-btn';
      btn.textContent = num;
      btn.onclick = () => {
        if (num === targetNum) { state.accompaniedSessions += 1; saveState(); closeLockModal(); openSkillsMap(); }
        else AudioEngine.playGentleRetry();
      };
      box.appendChild(btn);
    });
    document.getElementById('adult-lock-modal').classList.remove('hidden');
    AudioEngine.speak(`Para empezar, el adulto acompañante debe tocar el número ${targetNum}.`);
  }
  function closeLockModal() { document.getElementById('adult-lock-modal').classList.add('hidden'); }
  function switchView(id) { document.querySelectorAll('.view').forEach((v) => v.classList.remove('active')); document.getElementById(id).classList.add('active'); }
  function goHome() { switchView('view-welcome'); }
  function openSkillsMap() {
    const dept = TECHREP_DATA.departments.find((d) => d.id === state.deptId) || TECHREP_DATA.departments[0];
    document.getElementById('hud-guide-icon').textContent = dept.emoji;
    document.getElementById('hud-player-name').textContent = state.nickname;
    document.getElementById('hud-grade-label').textContent = `${TECHREP_DATA.grades[state.grade]} · ${dept.name}`;
    const mastered = Object.values(state.progress).filter((p) => p.levelIndex >= 3).length;
    document.getElementById('hud-stars-count').textContent = `${mastered} / 78 ⭐`;
    const gradeSkills = TECHREP_DATA.skills.filter((s) => s.grade === state.grade);
    const list = document.getElementById('skills-path-list');
    list.innerHTML = '';
    gradeSkills.forEach((skill) => {
      const prog = state.progress[skill.id] || { levelIndex: 0 };
      const lvl = TECHREP_DATA.masteryLevels[prog.levelIndex];
      const card = document.createElement('div');
      card.className = 'skill-card';
      card.innerHTML = `<div class="skill-meta"><span class="skill-code-badge">${skill.id} · Bloque ${skill.block}</span><span class="skill-title">${skill.title}</span><span class="skill-context">${skill.context}</span></div><div class="mastery-pill"><div style="font-size:1.5rem;">${lvl.icon}</div><div>${lvl.label}</div></div>`;
      card.onclick = () => startSkillSession(skill);
      list.appendChild(card);
    });
    if (gradeSkills[0]) document.getElementById('adult-tip-text').textContent = `Consejo en casa: ${gradeSkills[0].homeTip}`;
    switchView('view-map');
    AudioEngine.speak(`¡Muy bien, ${state.nickname}! Toca una tarjeta para empezar a jugar.`);
  }
  function speakAdultTip() { AudioEngine.speak(document.getElementById('adult-tip-text').textContent); }
  function buildSessionItems(skill, dept) {
    const items = [];
    const icon = dept.objectIcon;
    const objName = dept.objectName;
    for (let i = 0; i < 5; i++) {
      if (skill.id === 'I4-01' || skill.id === 'I4-02' || skill.block === 'B') {
        const few = skill.id === 'I4-01' ? 1 : Math.floor(Math.random() * 2) + 1;
        const many = Math.floor(Math.random() * 4) + 5;
        const askMore = i % 2 === 0;
        const leftMany = Math.random() > 0.5;
        items.push({ type: 'compare_baskets', prompt: askMore ? `Toca el cesto donde hay MÁS ${objName}` : `Toca el cesto donde hay MENOS ${objName}`, leftCount: leftMany ? many : few, rightCount: leftMany ? few : many, correctSide: askMore ? (leftMany ? 'left' : 'right') : (leftMany ? 'right' : 'left'), icon, teachText: `Mira bien: en un cesto hay ${few} y en el otro hay ${many}. ¡Intenta de nuevo!` });
      } else if (skill.grade === 'inicial_4' || skill.grade === 'inicial_5') {
        const target = Math.floor(Math.random() * 4) + 2;
        items.push({ type: 'touch_count', prompt: `Toca los ${target} ${objName} uno por uno para contarlos`, targetCount: target, icon, teachText: `Vamos despacio: toca cada objeto hasta llegar a ${target}.` });
      } else {
        const a = Math.floor(Math.random() * 9) + 2;
        const b = Math.floor(Math.random() * 7) + 2;
        const op = skill.grade === 'primaria_3' ? '×' : (skill.block === 'E' ? '-' : '+');
        const x = op === '-' && b > a ? b : a;
        const y = op === '-' && b > a ? a : b;
        const answer = op === '+' ? x + y : (op === '-' ? x - y : x * y);
        const choices = Array.from(new Set([answer, answer + 2, Math.max(1, answer - 1), answer + 4])).slice(0, 3).sort(() => Math.random() - 0.5);
        items.push({ type: 'math_choice', prompt: `${dept.guide} tiene ${x} ${objName}. ¿Cuánto es ${x} ${op} ${y}?`, expression: `${x} ${op} ${y} = ?`, answer, choices, teachText: `Revisemos juntos: ${x} ${op} ${y} da ${answer}. ¡Prueba otra vez!` });
      }
    }
    return items;
  }
  function startSkillSession(skill) {
    const dept = TECHREP_DATA.departments.find((d) => d.id === state.deptId) || TECHREP_DATA.departments[0];
    currentGame = { skill, stepIndex: 0, totalSteps: 5, items: buildSessionItems(skill, dept), startTime: Date.now() };
    document.getElementById('stage-guide-avatar').textContent = dept.emoji;
    document.getElementById('stage-skill-code').textContent = `${skill.id} · ${skill.title}`;
    switchView('view-game');
    renderCurrentQuestion();
  }
  function renderCurrentQuestion() {
    const item = currentGame.items[currentGame.stepIndex];
    document.getElementById('game-progress-fill').style.width = `${(currentGame.stepIndex / currentGame.totalSteps) * 100}%`;
    document.getElementById('stage-question-text').textContent = item.prompt;
    document.getElementById('feedback-banner').classList.add('hidden');
    const board = document.getElementById('interactive-board');
    board.innerHTML = '';
    if (item.type === 'compare_baskets') {
      const row = document.createElement('div');
      row.className = 'baskets-row';
      ['left', 'right'].forEach((side) => {
        const count = side === 'left' ? item.leftCount : item.rightCount;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'basket-btn';
        btn.dataset.side = side;
        btn.innerHTML = Array(count).fill(`<span class="obj-item">${item.icon}</span>`).join('');
        btn.onclick = () => handleAnswer(side === item.correctSide);
        row.appendChild(btn);
      });
      board.appendChild(row);
    } else if (item.type === 'touch_count') {
      let counted = 0;
      const grid = document.createElement('div');
      grid.className = 'touch-count-grid';
      for (let i = 0; i < item.targetCount; i++) {
        const objBtn = document.createElement('button');
        objBtn.type = 'button';
        objBtn.className = 'countable-obj';
        objBtn.innerHTML = item.icon;
        objBtn.onclick = () => {
          if (objBtn.classList.contains('counted')) return;
          counted += 1;
          objBtn.classList.add('counted');
          objBtn.innerHTML = `${item.icon}<span class="count-badge">${counted}</span>`;
          AudioEngine.playNote(counted - 1);
          AudioEngine.speak(String(counted));
          if (counted === item.targetCount) setTimeout(() => handleAnswer(true), 450);
        };
        grid.appendChild(objBtn);
      }
      board.appendChild(grid);
    } else {
      const expr = document.createElement('div');
      expr.style.cssText = 'font-size:2.2rem;font-weight:900;color:#0F4C81;padding:10px 20px;background:#F4F8FB;border-radius:18px;';
      expr.textContent = item.expression;
      board.appendChild(expr);
      const choicesRow = document.createElement('div');
      choicesRow.className = 'choices-row';
      item.choices.forEach((val) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'choice-btn';
        btn.textContent = val;
        btn.onclick = () => handleAnswer(val === item.answer);
        choicesRow.appendChild(btn);
      });
      board.appendChild(choicesRow);
    }
    AudioEngine.speak(item.prompt);
  }
  function repeatQuestion() { const item = currentGame.items[currentGame.stepIndex]; if (item) AudioEngine.speak(item.prompt); }
  function handleAnswer(isCorrect) {
    const item = currentGame.items[currentGame.stepIndex];
    const feedback = document.getElementById('feedback-banner');
    if (isCorrect) {
      AudioEngine.playCelebration();
      feedback.className = 'feedback-banner success';
      document.getElementById('feedback-icon').textContent = '🌟';
      document.getElementById('feedback-message').textContent = `¡Excelente, ${state.nickname}! ¡Lo lograste!`;
      AudioEngine.speak(`¡Excelente, ${state.nickname}!`);
      setTimeout(() => { currentGame.stepIndex += 1; if (currentGame.stepIndex < currentGame.totalSteps) renderCurrentQuestion(); else finishSkillSession(); }, 1100);
    } else {
      AudioEngine.playGentleRetry();
      feedback.className = 'feedback-banner teach';
      document.getElementById('feedback-icon').textContent = '💡';
      document.getElementById('feedback-message').textContent = item.teachText;
      AudioEngine.speak(item.teachText);
      if (item.type === 'compare_baskets') {
        const correctBtn = document.querySelector(`.basket-btn[data-side="${item.correctSide}"]`);
        if (correctBtn) correctBtn.classList.add('hint-glow');
      }
    }
  }
  function finishSkillSession() {
    document.getElementById('game-progress-fill').style.width = '100%';
    launchConfetti();
    AudioEngine.playCelebration();
    const skillId = currentGame.skill.id;
    const prev = state.progress[skillId] || { levelIndex: 0 };
    const nextLevel = Math.min(4, prev.levelIndex + 1);
    state.progress[skillId] = { levelIndex: nextLevel };
    state.sessionMinutes += Math.max(2, Math.round((Date.now() - currentGame.startTime) / 60000));
    saveState();
    AudioEngine.speak(`¡Terminamos por hoy, ${state.nickname}! Subiste al nivel ${TECHREP_DATA.masteryLevels[nextLevel].label}.`);
    setTimeout(() => openSkillsMap(), 2500);
  }
  function exitGame() { openSkillsMap(); }
    function switchAdminRole(role) {
    document.querySelectorAll('.role-tab').forEach((t) => t.classList.toggle('active', t.dataset.role === role));
    const container = document.getElementById('admin-content');
    const dept = TECHREP_DATA.departments.find((d) => d.id === state.deptId) || TECHREP_DATA.departments[0];
    const masteredCount = Object.values(state.progress).filter((p) => p.levelIndex >= 3).length;
    if (role === 'familia') {
      const sampleSkill = TECHREP_DATA.skills.find((s) => s.grade === state.grade) || TECHREP_DATA.skills[0];
      container.innerHTML = '<h3>Resumen Semanal de ' + state.nickname + '</h3><p style="color:#52667A;margin-top:4px;">Departamento: ' + dept.name + '</p><div class="stat-cards"><div class="stat-box"><strong>' + state.sessionMinutes + ' min</strong><span>Tiempo (Meta: 30 min)</span></div><div class="stat-box"><strong>' + masteredCount + ' / 78</strong><span>Habilidades logradas</span></div><div class="stat-box"><strong>' + state.accompaniedSessions + '</strong><span>Sesiones acompañadas</span></div></div><div style="background:#FFF9E6;padding:14px;border-radius:16px;margin:12px 0;"><strong>🏠 Reto Familiar Solidario:</strong><p style="margin-top:6px;">' + sampleSkill.homeTip + '</p></div><div style="display:flex;gap:10px;flex-wrap:wrap;"><button class="primary-cta" onclick="App.completeFamilyChallenge()">✅ Marcar Reto Familiar (+1)</button><button class="back-btn" onclick="App.shareWhatsAppSummary()">📲 Enviar por WhatsApp</button></div><p style="margin-top:10px;font-size:0.85rem;color:#52667A;">Retos familiares completados: <strong>' + state.familyChallengesCompleted + '</strong></p>';
    } else if (role === 'maestro') {
      const rows = TECHREP_DATA.skills.filter((s) => s.grade === state.grade).map((s) => {
        const p = state.progress[s.id] || { levelIndex: 0 };
        const lvl = TECHREP_DATA.masteryLevels[p.levelIndex];
        return '<div style="padding:10px 0;border-bottom:1px solid #DCE6F0;display:flex;justify-content:space-between;"><span><strong>' + s.id + '</strong> · ' + s.title + '</span><span>' + lvl.icon + ' ' + lvl.label + '</span></div>';
      }).join('');
      container.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;"><div><h3>Matriz — ' + TECHREP_DATA.grades[state.grade] + '</h3><p style="color:#52667A;">Cero digitación · Offline</p></div><button class="primary-cta" onclick="App.exportCSV()">📥 Descargar CSV</button></div>' + rows;
    } else {
      container.innerHTML = '<h3>Tablero Agregado de Unidad Educativa</h3><div class="stat-cards"><div class="stat-box"><strong>' + (state.sessionMinutes >= 30 ? '🟢 Óptima' : '🟡 En curso') + '</strong><span>Dosis semanal</span></div><div class="stat-box"><strong>' + Object.keys(state.progress).length + '</strong><span>Habilidades activadas</span></div><div class="stat-box"><strong>100%</strong><span>Operación Offline</span></div></div>';
    }
  }
  function completeFamilyChallenge() { state.familyChallengesCompleted += 1; saveState(); AudioEngine.playCelebration(); launchConfetti(); switchAdminRole('familia'); }
  function shareWhatsAppSummary() {
    const masteredCount = Object.values(state.progress).filter((p) => p.levelIndex >= 3).length;
    const msg = 'Esta semana ' + state.nickname + ' practicó ' + state.sessionMinutes + ' min en Jugando a las matemáticas (TechRep SRL) y logró ' + masteredCount + ' habilidades.';
    window.open('https://wa.me' + encodeURIComponent(msg), '_blank', 'noopener');
  }
  function exportCSV() {
    let csv = 'Apodo,Grado,Codigo,Habilidad,Nivel\n';
    TECHREP_DATA.skills.forEach((s) => { const p = state.progress[s.id] || { levelIndex: 0 }; csv += state.nickname + ',' + TECHREP_DATA.grades[s.grade] + ',' + s.id + ',"' + s.title + '",' + TECHREP_DATA.masteryLevels[p.levelIndex].label + '\n'; });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    link.download = 'reporte_matematicas_' + state.nickname + '.csv';
    link.click();
  }
  function launchConfetti() {
    const canvas = document.getElementById('confetti-canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const colors = ['#EF476F', '#FFD166', '#06D6A0', '#0F4C81'];
    const particles = Array.from({ length: 70 }, () => ({ x: Math.random() * canvas.width, y: Math.random() * canvas.height - canvas.height, r: Math.random() * 7 + 4, d: Math.random() * 4 + 2, color: colors[Math.floor(Math.random() * colors.length)] }));
    let frame = 0;
    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => { ctx.beginPath(); ctx.fillStyle = p.color; ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); p.y += p.d; });
      if (++frame < 100) requestAnimationFrame(draw);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    draw();
  }
  function init() {
    loadState();
    registerServiceWorker();
    renderDepartments();
    document.getElementById('btn-sound-toggle').onclick = (e) => { e.target.textContent = AudioEngine.toggleSound() ? '🔊' : '🔇'; };
    document.getElementById('btn-adult-zone').onclick = () => { switchView('view-admin'); switchAdminRole('familia'); };
  }
  document.addEventListener('DOMContentLoaded', init);
  return { goHome, selectGrade, speakWelcome, requestAdultLock, closeLockModal, speakAdultTip, repeatQuestion, exitGame, switchAdminRole, completeFamilyChallenge, shareWhatsAppSummary, exportCSV };
})();

