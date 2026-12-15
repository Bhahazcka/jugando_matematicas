const TechRepAnalytics = (() => {
  const TOTAL_SCHOOL_DAYS = 200;
  const BIMESTERS = new Array(
    { id: 1, name: '1.º Bimestre (Días 1 – 50)', days: 50, pctTarget: 25 },
    { id: 2, name: '2.º Bimestre (Días 51 – 100)', days: 50, pctTarget: 50 },
    { id: 3, name: '3.º Bimestre (Días 101 – 150)', days: 50, pctTarget: 75 },
    { id: 4, name: '4.º Bimestre (Días 151 – 200)', days: 50, pctTarget: 100 }
  );

  const BLOCK_NAMES = {
    A: 'Conteo y Numeración',
    B: 'Orden y Comparación',
    C: 'Valor Posicional y Fracciones',
    D: 'Suma y Multiplicación',
    E: 'Resta y División',
    F: 'Geometría y Espacio',
    G: 'Medidas, Tiempo y Bolivianos',
    H: 'Patrones, Datos y Probabilidad'
  };

  let sessionMetrics = {
    skillId: null,
    stepAttempts: 0,
    firstTryHits: 0,
    totalHits: 0,
    totalMistakes: 0,
    resilienceWins: 0
  };

  function startSession(skillId) {
    sessionMetrics = {
      skillId,
      stepAttempts: 0,
      firstTryHits: 0,
      totalHits: 0,
      totalMistakes: 0,
      resilienceWins: 0
    };
  }

  function startStep() {
    sessionMetrics.stepAttempts = 0;
  }

  function recordAttempt(isCorrect) {
    sessionMetrics.stepAttempts += 1;
    if (isCorrect) {
      sessionMetrics.totalHits += 1;
      if (sessionMetrics.stepAttempts === 1) {
        sessionMetrics.firstTryHits += 1;
      } else {
        sessionMetrics.resilienceWins += 1;
      }
    } else {
      sessionMetrics.totalMistakes += 1;
    }
  }

  function getBimesterForIndex(idx, totalInGrade) {
    const quarter = Math.ceil(totalInGrade / 4);
    if (idx < quarter) return 1;
    if (idx < quarter * 2) return 2;
    if (idx < quarter * 3) return 3;
    return 4;
  }

  function registerStudyDay(state) {
    if (!state.studyDays) state.studyDays = new Array();
    const today = new Date().toISOString().slice(0, 10);
    if (!state.studyDays.includes(today)) {
      state.studyDays.push(today);
    }
  }

  function evaluateSession(state, skill, minutes) {
    registerStudyDay(state);
    if (!state.stats) {
      state.stats = { firstTryHits: 0, totalHits: 0, totalMistakes: 0, resilienceWins: 0, totalExercises: 0 };
    }
    state.stats.firstTryHits += sessionMetrics.firstTryHits;
    state.stats.totalHits += sessionMetrics.totalHits;
    state.stats.totalMistakes += sessionMetrics.totalMistakes;
    state.stats.resilienceWins += sessionMetrics.resilienceWins;
    state.stats.totalExercises += sessionMetrics.totalHits;

    const prev = state.progress[skill.id] || { levelIndex: 0, sessions: 0, exercisesDone: 0, lastPlayed: null };
    const nextLevel = Math.min(4, (prev.levelIndex || 0) + 1);
    state.progress[skill.id] = {
      levelIndex: nextLevel,
      sessions: (prev.sessions || 0) + 1,
      exercisesDone: (prev.exercisesDone || 0) + sessionMetrics.totalHits,
      lastPlayed: new Date().toISOString().slice(0, 10)
    };
  }

  function generateReport(state) {
    const gradeSkills = TECHREP_DATA.skills.filter((s) => s.grade === state.grade);
    const dept = TECHREP_DATA.departments.find((d) => d.id === state.deptId) || TECHREP_DATA.departments.at(0);
    const counts = { '0': 0, '1': 0, '2': 0, '3': 0, '4': 0 };
    let totalPoints = 0;
    let completedCount = 0;

    const blockMap = {};
    const bimesterStats = {
      1: { name: '1.º Bimestre', total: 0, done: 0, points: 0 },
      2: { name: '2.º Bimestre', total: 0, done: 0, points: 0 },
      3: { name: '3.º Bimestre', total: 0, done: 0, points: 0 },
      4: { name: '4.º Bimestre', total: 0, done: 0, points: 0 }
    };

    gradeSkills.forEach((sk, idx) => {
      const p = state.progress[sk.id] || { levelIndex: 0 };
      const lvl = p.levelIndex || 0;
      counts[String(lvl)] = (counts[String(lvl)] || 0) + 1;
      const mObj = TECHREP_DATA.masteryLevels.at(lvl) || { points: 0 };
      const pts = mObj.points || 0;
      totalPoints += pts;
      if (lvl >= 3) completedCount += 1;

      const bim = getBimesterForIndex(idx, gradeSkills.length);
      bimesterStats[bim].total += 1;
      bimesterStats[bim].points += pts;
      if (lvl >= 3) bimesterStats[bim].done += 1;

      if (!blockMap[sk.block]) {
        blockMap[sk.block] = { block: sk.block, name: BLOCK_NAMES[sk.block] || ('Bloque ' + sk.block), total: 0, masteredOrProf: 0 };
      }
      blockMap[sk.block].total += 1;
      if (lvl >= 3) blockMap[sk.block].masteredOrProf += 1;
    });

    const maxPoints = gradeSkills.length * 100 || 1;
    const masteryPct = Math.round((totalPoints / maxPoints) * 100);
    const activeDays = (state.studyDays && state.studyDays.length) || (completedCount > 0 ? 1 : 0);
    const projectedDay = Math.max(activeDays, Math.round((masteryPct / 100) * TOTAL_SCHOOL_DAYS));
    const currentBimester = masteryPct >= 75 ? 4 : (masteryPct >= 50 ? 3 : (masteryPct >= 25 ? 2 : 1));

    const st = state.stats || { firstTryHits: 0, totalHits: 0, resilienceWins: 0, totalExercises: 0 };
    const globalAccuracy = st.totalHits > 0 ? Math.round((st.firstTryHits / st.totalHits) * 100) : 100;

    const blockList = Object.values(blockMap).map((b) => ({
      ...b,
      pct: Math.round((b.masteredOrProf / (b.total || 1)) * 100)
    }));

    const nextSkill = gradeSkills.find((s) => ((state.progress[s.id] || {}).levelIndex || 0) < 4) || gradeSkills.at(0);

    const familyInsights = new Array(
      '📅 Calendario 200 Días: Avance equivalente al Día ' + projectedDay + ' de ' + TOTAL_SCHOOL_DAYS + ' (' + currentBimester + '.º Bimestre en curso, ' + activeDays + ' día(s) practicados).',
      '🎯 Próximo tema sugerido: "' + (nextSkill ? nextSkill.title : 'Repaso general') + '" — ' + (nextSkill ? nextSkill.homeTip : ''),
      '💪 Perseverancia: Superó ' + (st.resilienceWins || 0) + ' ejercicio(s) tras intentarlo de nuevo con la guía de ' + dept.guide + '.'
    );

    const sortedBlocks = [...blockList].sort((a, b) => a.pct - b.pct);
    const weakBlock = sortedBlocks.at(0);
    const teacherSummary = new Array(
      'Cobertura en ' + TECHREP_DATA.grades[state.grade] + ': ' + completedCount + ' de ' + gradeSkills.length + ' habilidades consolidadas (' + masteryPct + '% Índice de Dominio).',
      'Avance bimestral (200 días): B1 (' + bimesterStats[1].done + '/' + bimesterStats[1].total + ') · B2 (' + bimesterStats[2].done + '/' + bimesterStats[2].total + ') · B3 (' + bimesterStats[3].done + '/' + bimesterStats[3].total + ') · B4 (' + bimesterStats[4].done + '/' + bimesterStats[4].total + ').',
      weakBlock ? 'Eje prioritario de refuerzo: Bloque ' + weakBlock.block + ' (' + weakBlock.name + ' — ' + weakBlock.pct + '%).' : 'Todos los ejes al día.'
    );

    const directorSummary = new Array(
      'Indicador Institucional TechRep Core (' + dept.name + '): Avance curricular anual al ' + masteryPct + '% sobre la meta de ' + TOTAL_SCHOOL_DAYS + ' días hábiles.',
      'Tiempo efectivo registrado: ' + (state.sessionMinutes || 0) + ' minutos en ' + (st.totalExercises || 0) + ' ejercicios resueltos con acompañamiento familiar (' + (state.accompaniedSessions || 0) + ' sesiones validadas).',
      'Corte evaluativo actual: ' + currentBimester + '.º Bimestre (' + (currentBimester * 50) + ' días acumulados de referencia).'
    );

    const whatsappText =
      '📊 Reporte Matemático — TechRep SRL\n' +
      '👦 Estudiante: ' + state.nickname + ' (' + TECHREP_DATA.grades[state.grade] + ' - ' + dept.name + ')\n' +
      '⭐ Dominio anual: ' + masteryPct + '% (' + completedCount + '/' + gradeSkills.length + ' habilidades)\n' +
      '📅 Calendario escolar: Día ' + projectedDay + ' / 200 días (' + currentBimester + '.º Bimestre)\n' +
      '🎯 Precisión: ' + globalAccuracy + '% | Ejercicios: ' + (st.totalExercises || 0) + '\n' +
      '📌 Siguiente tema: ' + (nextSkill ? nextSkill.title : 'Completado');

    return {
      studentName: state.nickname || 'Estudiante',
      gradeLabel: TECHREP_DATA.grades[state.grade] || state.grade,
      deptName: dept.name,
      guideName: dept.guide,
      masteryPct,
      completedCount,
      totalGradeSkills: gradeSkills.length,
      globalAccuracy,
      weeklyMinutes: state.sessionMinutes || 0,
      resilienceWins: st.resilienceWins || 0,
      totalExercises: st.totalExercises || 0,
      activeDays,
      projectedDay,
      currentBimester,
      counts,
      bimesterStats,
      blockList,
      familyInsights,
      teacherSummary,
      directorSummary,
      whatsappText
    };
  }

  return {
    TOTAL_SCHOOL_DAYS,
    BIMESTERS,
    startSession,
    startStep,
    recordAttempt,
    evaluateSession,
    generateReport,
    getBimesterForIndex
  };
})();
window.TechRepAnalytics = TechRepAnalytics;

