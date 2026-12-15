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

  function goHome() {
    switchView('view-welcome');
  }

