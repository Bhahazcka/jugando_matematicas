const TechRepAnalytics = (() => {
  const TOTAL_SCHOOL_DAYS = 200;
  const TRIMESTERS = [
    { id: 1, name: '1.º Trimestre (Días 1 – 67)', days: 67, pctTarget: 33 },
    { id: 2, name: '2.º Trimestre (Días 68 – 134)', days: 67, pctTarget: 67 },
    { id: 3, name: '3.º Trimestre (Días 135 – 200)', days: 66, pctTarget: 100 }
  ];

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

  function getTrimesterForIndex(idx, totalInGrade) {
    const third = Math.ceil(totalInGrade / 3);
    if (idx < third) return 1;
    if (idx < third * 2) return 2;
    return 3;
  }

  function registerStudyDay(state) {
    if (!state.studyDays) state.studyDays = [];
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
    const dept = TECHREP_DATA.departments.find((d) => d.id === state.deptId) || TECHREP_DATA.departments[0];
    const counts = { '0': 0, '1': 0, '2': 0, '3': 0, '4': 0 };
    let totalPoints = 0;
    let completedCount = 0;

    const blockMap = {};
    const trimesterStats = {
      1: { name: '1.º Trimestre', total: 0, done: 0, points: 0 },
      2: { name: '2.º Trimestre', total: 0, done: 0, points: 0 },
      3: { name: '3.º Trimestre', total: 0, done: 0, points: 0 }
    };

    gradeSkills.forEach((sk, idx) => {
      const p = state.progress[sk.id] || { levelIndex: 0 };
      const lvl = p.levelIndex || 0;
      counts[String(lvl)] = (counts[String(lvl)] || 0) + 1;
      const pts = (TECHREP_DATA.masteryLevels[lvl] || { points: 0 }).points;
      totalPoints += pts;
      if (lvl >= 3) completedCount += 1;

      const tri = getTrimesterForIndex(idx, gradeSkills.length);
      trimesterStats[tri].total += 1;
      trimesterStats[tri].points += pts;
      if (lvl >= 3) trimesterStats[tri].done += 1;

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

    const st = state.stats || { firstTryHits: 0, totalHits: 0, resilienceWins: 0, totalExercises: 0 };
    const globalAccuracy = st.totalHits > 0 ? Math.round((st.firstTryHits / st.totalHits) * 100) : 100;

    const blockList = Object.values(blockMap).map((b) => ({
      ...b,
      pct: Math.round((b.masteredOrProf / (b.total || 1)) * 100)
    }));

    const nextSkill = gradeSkills.find((s) => ((state.progress[s.id] || {}).levelIndex || 0) < 4) || gradeSkills[0];

    const familyInsights = [
      `📅 Calendario 200 Días: Lleva ${activeDays} día(s) activo(s) de práctica (equivalente al Día ${projectedDay} de ${TOTAL_SCHOOL_DAYS} del año escolar).`,
      `🎯 Próximo paso sugerido: "${nextSkill ? nextSkill.title : 'Repaso general'}" — ${nextSkill ? nextSkill.homeTip : ''}`,
      `💪 Aprendizaje sin miedo: Superó ${st.resilienceWins || 0} ejercicio(s) tras intentarlo una segunda vez con ayuda de ${dept.guide}.`
    ];

    const weakBlock = [...blockList].sort((a, b) => a.pct - b.pct)[0];
    const teacherSummary = [
      `Cobertura curricular en ${TECHREP_DATA.grades[state.grade]}: ${completedCount} de ${gradeSkills.length} habilidades consolidadas (${masteryPct}% Índice de Dominio).`,
      `Ritmo trimestral: T1 (${trimesterStats[1].done}/${trimesterStats[1].total}) · T2 (${trimesterStats[2].done}/${trimesterStats[2].total}) · T3 (${trimesterStats[3].done}/${trimesterStats[3].total}).`,
      weakBlock ? `Eje prioritario de refuerzo en aula: Bloque ${weakBlock.block} (${weakBlock.name} — ${weakBlock.pct}%).` : 'Todos los ejes en curso.'
    ];

    const directorSummary = [
      `Indicador Institucional TechRep Core (${dept.name}): Avance anual proyectado al ${masteryPct}% sobre la meta de ${TOTAL_SCHOOL_DAYS} días hábiles.`,
      `Tiempo efectivo acumulado: ${state.sessionMinutes || 0} minutos en ${st.totalExercises || 0} ejercicios resueltos con acompañamiento familiar (${state.accompaniedSessions || 0} sesiones validadas).`,
      `Estatus de cumplimiento curricular boliviano: ${masteryPct >= 67 ? '3.º Trimestre / Cierre de Gestión' : (masteryPct >= 33 ? '2.º Trimestre en curso' : '1.º Trimestre en desarrollo')}.`
    ];

    const whatsappText =
      `📊 *Reporte Matemático — TechRep SRL*\n` +
      `👦 Estudiante: *${state.nickname}* (${TECHREP_DATA.grades[state.grade]} - ${dept.name})\n` +
      `⭐ Dominio curricular: *${masteryPct}%* (${completedCount}/${gradeSkills.length} habilidades)\n` +
      `📅 Avance calendario: *Día ${projectedDay} / 200 días*\n` +
      `🎯 Precisión: *${globalAccuracy}%* | Ejercicios: *${st.totalExercises || 0}*\n` +
      `📌 Siguiente tema: ${nextSkill ? nextSkill.title : 'Completado'}`;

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
      counts,
      trimesterStats,
      blockList,
      familyInsights,
      teacherSummary,
      directorSummary,
      whatsappText
    };
  }

  return {
    TOTAL_SCHOOL_DAYS,
    TRIMESTERS,
    startSession,
    startStep,
    recordAttempt,
    evaluateSession,
    generateReport,
    getTrimesterForIndex
  };
})();
window.TechRepAnalytics = TechRepAnalytics;
