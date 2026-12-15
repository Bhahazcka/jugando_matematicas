const App = (() => {
  const STORAGE_KEY = 'techrep_jugando_matematicas_v1';

  let state = {
    grade: 'inicial_4',
    deptId: null,
    nickname: 'Amiguito',
    progress: {},
    sessionMinutes: 0,
    accompaniedSessions: 0,
    familyChallengesCompleted: 0,
    logs: []
  };

  let currentGame = {
    skill: null,
    stepIndex: 0,
    totalSteps: 5,
    errorsInItem: 0,
    items: [],
    startTime: 0
  };

  function loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) state = { ...state, ...JSON.parse(saved) };
    } catch (e) {}
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
    const updateOnlinePill = () => {
      const pill = document.getElementById('offline-pill');
      if (!pill) return;
      if (navigator.onLine) {
        pill.textContent = '● Listo Offline';
        pill.className = 'status-pill online';
      } else {
        pill.textContent = '● Modo Sin Internet';
        pill.className = 'status-pill offline';
      }
    };
    window.addEventListener('online', updateOnlinePill);
    window.addEventListener('offline', updateOnlinePill);
    updateOnlinePill();
  }

  function renderDepartments() {
    const grid = document.getElementById('departments-grid');
    if (!grid) return;
    grid.innerHTML = '';
    TECHREP_DATA.departments.forEach((dept) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `dept-card ${state.deptId === dept.id ? 'selected' : ''}`;
      card.innerHTML = `
        <span class="dept-emoji">${dept.emoji}</span>
        <span class="dept-name">${dept.name}</span>
        <span class="dept-guide">${dept.guide}</span>
      `;
      card.onclick = () => selectDepartment(dept.id);
      grid.appendChild(card);
    });
  }

  function selectGrade(gradeKey) {
    state.grade = gradeKey;
    saveState();
    document.querySelectorAll('.grade-chip').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.grade === gradeKey);
    });
    AudioEngine.playNote(2);
  }

  function selectDepartment(deptId) {
    state.deptId = deptId;
    saveState();
    renderDepartments();

    const dept = TECHREP_DATA.departments.find((d) => d.id === deptId);
    if (!dept) return;

    const launchBar = document.getElementById('selected-guide-bar');
    launchBar.classList.remove('hidden');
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
    if (!state.deptId) {
      AudioEngine.speak('Primero toca el botón de tu departamento.');
      return;
    }
    const nickInput = document.getElementById('child-nickname').value.trim();
    if (nickInput) state.nickname = nickInput;
    saveState();

    const targetNum = Math.floor(Math.random() * 8) + 2;
    const distractors = [targetNum - 1, targetNum + 2, targetNum + 4].sort(() => Math.random() - 0.5);
    const options = [targetNum, distractors[0], distractors[1]].sort(() => Math.random() - 0.5);

    document.getElementById('lock-math-prompt').innerHTML = `Adulto acompañante, toca el número <strong>${targetNum}</strong> para confirmar:`;
    const optContainer = document.getElementById('lock-options');
    optContainer.innerHTML = '';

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
          AudioEngine.playGentleRetry();
        }
      };
      optContainer.appendChild(btn);
    });

    document.getElementById('adult-lock-modal').classList.remove('hidden');
    AudioEngine.speak(`Para empezar, el adulto acompañante debe tocar el número ${targetNum}.`);
  }

  function closeLockModal() {
    document.getElementById('adult-lock-modal').classList.add('hidden');
  }

  function switchView(viewId) {
    document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
    document.getElementById(viewId).classList.add('active');
  }
  function openSkillsMap() {
    const dept = TECHREP_DATA.departments.find((d) => d.id === state.deptId) || TECHREP_DATA.departments[0];
    document.getElementById('hud-guide-icon').textContent = dept.emoji;
    document.getElementById('hud-player-name').textContent = state.nickname;
    document.getElementById('hud-grade-label').textContent = `${TECHREP_DATA.grades[state.grade]} · ${dept.name}`;

    const masteredCount = Object.values(state.progress).filter((p) => p.levelIndex >= 3).length;
    document.getElementById('hud-stars-count').textContent = `${masteredCount} / 78 ⭐`;

    const gradeSkills = TECHREP_DATA.skills.filter((s) => s.grade === state.grade);
    const list = document.getElementById('skills-path-list');
    list.innerHTML = '';

    gradeSkills.forEach((skill) => {
      const prog = state.progress[skill.id] || { levelIndex: 0 };
      const lvl = TECHREP_DATA.masteryLevels[prog.levelIndex];

      const card = document.createElement('div');
      card.className = 'skill-card';
      card.innerHTML = `
        <div class="skill-meta">
          <span class="skill-code-badge">${skill.id} · Bloque ${skill.block}</span>
          <span class="skill-title">${skill.title}</span>
          <span class="skill-context">Contexto: ${skill.context}</span>
        </div>
        <div class="mastery-pill">
          <div style="font-size:1.5rem;">${lvl.icon}</div>
          <div>${lvl.label}</div>
        </div>
      `;
      card.onclick = () => startSkillSession(skill);
      list.appendChild(card);
    });

    if (gradeSkills[0]) {
      document.getElementById('adult-tip-text').textContent = `Consejo en casa: ${gradeSkills[0].homeTip}`;
    }

    switchView('view-map');
    AudioEngine.speak(`¡Muy bien, ${state.nickname}! Toca una tarjeta para empezar a jugar.`);
  }

  function speakAdultTip() {
    AudioEngine.speak(document.getElementById('adult-tip-text').textContent);
  }

  function buildSessionItems(skill, dept) {
    const items = [];
    const icon = dept.objectIcon;
    const objName = dept.objectName;

    for (let i = 0; i < 5; i++) {
      if (skill.id === 'I4-01' || skill.id === 'I4-02' || skill.block === 'B') {
        const fewCount = skill.id === 'I4-01' ? 1 : Math.floor(Math.random() * 2) + 1;
        const manyCount = Math.floor(Math.random() * 4) + 5;
        const askMore = i % 2 === 0;
        const leftIsMany = Math.random() > 0.5;
        items.push({
          type: 'compare_baskets',
          prompt: askMore ? `Toca el cesto donde hay MÁS ${objName}` : `Toca el cesto donde hay MENOS ${objName}`,
          leftCount: leftIsMany ? manyCount : fewCount,
          rightCount: leftIsMany ? fewCount : manyCount,
          correctSide: askMore ? (leftIsMany ? 'left' : 'right') : (leftIsMany ? 'right' : 'left'),
          icon,
          teachText: `Mira bien: en un cesto hay ${fewCount} y en el otro hay ${manyCount}. ¡Intentemos de nuevo!`
        });
      } else if (skill.grade === 'inicial_4' || skill.grade === 'inicial_5') {
        const target = Math.floor(Math.random() * 4) + 2;
        items.push({
          type: 'touch_count',
          prompt: `Toca los ${target} ${objName} uno por uno para contarlos`,
          targetCount: target,
          icon,
          teachText: `Vamos despacio: toca cada objeto hasta llegar a ${target}.`
        });
      } else {
        let a, b, op, answer;
        if (skill.grade === 'primaria_1') {
          a = Math.floor(Math.random() * 9) + 2;
          b = Math.floor(Math.random() * 8) + 1;
          op = skill.block === 'E' ? '-' : '+';
          if (op === '-' && b > a) [a, b] = [b, a];
          answer = op === '+' ? a + b : a - b;
        } else if (skill.grade === 'primaria_2') {
          a = Math.floor(Math.random() * 45) + 15;
          b = Math.floor(Math.random() * 25) + 10;
          op = skill.block === 'E' ? '-' : '+';
          answer = op === '+' ? a + b : a - b;
        } else {
          a = Math.floor(Math.random() * 8) + 3;
          b = Math.floor(Math.random() * 7) + 2;
          op = '×';
          answer = a * b;
        }

        const choices = Array.from(new Set([answer, answer + 2, Math.max(1, answer - 1), answer + 5])).slice(0, 3);
        if (!choices.includes(answer)) choices[0] = answer;

        items.push({
          type: 'math_choice',
          prompt: `${dept.guide} tiene ${a} ${objName} ${op === '+' ? 'y recibe' : op === '-' ? 'y vende' : 'en cada una de sus'} ${b}${op === '×' ? ' canastas' : ''}. ¿Cuánto es ${a} ${op} ${b}?`,
          expression: `${a} ${op} ${b} = ?`,
          answer,
          choices: choices.sort(() => Math.random() - 0.5),
          teachText: `Revisemos juntos: ${a} ${op} ${b} da como resultado ${answer}. ¡Prueba otra vez!`
        });
      }
    }
    return items;
  }

  function startSkillSession(skill) {
    const dept = TECHREP_DATA.departments.find((d) => d.id === state.deptId) || TECHREP_DATA.departments[0];
    currentGame = { skill, stepIndex: 0, totalSteps: 5, errorsInItem: 0, items: buildSessionItems(skill, dept), startTime: Date.now() };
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

  function repeatQuestion() {
    const item = currentGame.items[currentGame.stepIndex];
    if (item) AudioEngine.speak(item.prompt);
  }

  function handleAnswer(isCorrect) {
    const item = currentGame.items[currentGame.stepIndex];
    const feedback = document.getElementById('feedback-banner');
    const fbIcon = document.getElementById('feedback-icon');
    const fbMsg = document.getElementById('feedback-message');

    if (isCorrect) {
      AudioEngine.playCelebration();
      feedback.className = 'feedback-banner success';
      fbIcon.textContent = '🌟';
      fbMsg.textContent = `¡Excelente, ${state.nickname}! ¡Lo lograste!`;
      AudioEngine.speak(`¡Excelente, ${state.nickname}!`);

      setTimeout(() => {
        currentGame.stepIndex += 1;
        if (currentGame.stepIndex < currentGame.totalSteps) renderCurrentQuestion();
        else finishSkillSession();
      }, 1100);
    } else {
      AudioEngine.playGentleRetry();
      feedback.className = 'feedback-banner teach';
      fbIcon.textContent = '💡';
      fbMsg.textContent = item.teachText;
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
    const prev = state.progress[skillId] || { levelIndex: 0, attempts: 0, correct: 0 };
    const nextLevel = Math.min(4, prev.levelIndex + 1);

    state.progress[skillId] = { levelIndex: nextLevel, attempts: prev.attempts + 1, correct: prev.correct + 5, lastPracticed: new Date().toISOString() };
state.sessionMinutes += Math.max(2, Math.round((Date.now() - currentGame.startTime) / 60000));
saveState();
AudioEngine.speak(¡Terminamos por hoy, ${state.nickname}! Subiste al nivel ${TECHREP_DATA.masteryLevels[nextLevel].label}.);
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
container.innerHTML = `
Resumen Semanal de ${state.nickname}
Sin datos personales expuestos · Departamento: ${dept.name}
${state.sessionMinutes} minTiempo practicado (Meta: 30 min)
${masteredCount} / 78Habilidades logradas
${state.accompaniedSessions}Sesiones acompañadas


🏠 Reto Familiar Solidario de la semana:
${sampleSkill.homeTip}
✅ Marcar Reto Familiar (+1)
📲 Enviar por WhatsApp
; } else if (role === 'maestro') { const rows = TECHREP_DATA.skills.filter((s) => s.grade === state.grade).map((s) => { const p = state.progress[s.id] || { levelIndex: 0 }; const lvl = TECHREP_DATA.masteryLevels[p.levelIndex]; return ${s.id}${s.title}${lvl.icon} ${lvl.label}; }).join(''); container.innerHTML = 

Matriz de Curso — ${TECHREP_DATA.grades[state.grade]}
📥 Descargar CSV
${rows}

Código	Habilidad	Dominio

`;
} else {
container.innerHTML =  <h3>Tablero Agregado de Unidad Educativa</h3> <div class="stat-cards"> <div class="stat-box"><strong>${state.sessionMinutes >= 30 ? '🟢 Óptima' : '🟡 En curso'}</strong><span>Dosis semanal</span></div> <div class="stat-box"><strong>${Object.keys(state.progress).length}</strong><span>Habilidades activadas</span></div> <div class="stat-box"><strong>100%</strong><span>Operación Offline</span></div> </div>;
}
}
function completeFamilyChallenge() {
state.familyChallengesCompleted += 1;
saveState();
AudioEngine.playCelebration();
launchConfetti();
switchAdminRole('familia');
}
function shareWhatsAppSummary() {
const masteredCount = Object.values(state.progress).filter((p) => p.levelIndex >= 3).length;
const msg = Esta semana ${state.nickname} practicó ${state.sessionMinutes} min en Jugando a las matemáticas (TechRep SRL) y logró ${masteredCount} habilidades. 🌟;
window.open(https://wa.me{encodeURIComponent(msg)}, '_blank', 'noopener');
}
function exportCSV() {
let csv = 'Apodo,Grado,Codigo,Habilidad,Nivel\n';
TECHREP_DATA.skills.forEach((s) => {
const p = state.progress[s.id] || { levelIndex: 0 };
csv += ${state.nickname},${TECHREP_DATA.grades[s.grade]},${s.id},"${s.title}",${TECHREP_DATA.masteryLevels[p.levelIndex].label}\n;
});
const link = document.createElement('a');
link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
link.download = reporte_matematicas_${state.nickname}.csv;
link.click();
}
function launchConfetti() {
const canvas = document.getElementById('confetti-canvas');
const ctx = canvas.getContext('2d');
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;
const colors = ['#EF476F', '#FFD166', '#06D6A0', '#0F4C81'];
const particles = Array.from({ length: 70 }, () => ({
x: Math.random() * canvas.width, y: Math.random() * canvas.height - canvas.height,
r: Math.random() * 7 + 4, d: Math.random() * 4 + 2, color: colors[Math.floor(Math.random() * colors.length)]
}));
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
  function goHome() {
    switchView('view-welcome');
  }

