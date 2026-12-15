/**
 * TechRep SRL - Motor de Evaluación, Analítica y Diagnóstico Pedagógico (Estilo Khan Academy)
 * Proyecto: Jugando a las matemáticas (Offline-First / Bolivia)
 * Copyright 2027. By TechRep SRL. All rights reserved.
 */
const TechRepAnalytics = (() => {
  const STORAGE_KEY = 'techrep_jugando_matematicas_v4';

  const BLOCK_NAMES = {
    A: 'Números y Conteo',
    B: 'Relaciones y Orden',
    C: 'Valor Posicional',
    D: 'Suma y Composición',
    E: 'Resta y Descomposición',
    F: 'Multiplicación y División',
    G: 'Medidas y Moneda Boliviana',
    H: 'Geometría y Patrones'
  };

  let currentStepStart = 0;
  let currentStepMistakes = 0;
  let sessionTelemetry = [];

  function startSession(skillId) {
    currentStepStart = Date.now();
    currentStepMistakes = 0;
    sessionTelemetry = [];
  }

  function startStep() {
    currentStepStart = Date.now();
    currentStepMistakes = 0;
  }

  function recordAttempt(isCorrect) {
    if (!isCorrect) {
      currentStepMistakes += 1;
      return;
    }
    const elapsedMs = Math.max(800, Date.now() - (currentStepStart || Date.now()));
    sessionTelemetry.push({
      timeMs: elapsedMs,
      mistakes: currentStepMistakes,
      firstTry: currentStepMistakes === 0
    });
  }

  function getTodayKey() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function calculateStreak(activeDays) {
    if (!Array.isArray(activeDays) || activeDays.length === 0) return 0;
    const unique = Array.from(new Set(activeDays)).sort().reverse();
    const today = getTodayKey();
    const yestDate = new Date();
    yestDate.setDate(yestDate.getDate() - 1);
    const yesterday = yestDate.getFullYear() + '-' + String(yestDate.getMonth() + 1).padStart(2, '0') + '-' + String(yestDate.getDate()).padStart(2, '0');

    if (unique[0] !== today && unique[0] !== yesterday) return 0;

    let streak = 1;
    for (let i = 0; i < unique.length - 1; i++) {
      const curr = new Date(unique[i] + 'T12:00:00');
      const next = new Date(unique[i + 1] + 'T12:00:00');
      const diffDays = Math.round((curr - next) / (1000 * 60 * 60 * 24));
      if (diffDays === 1) streak += 1;
      else break;
    }
    return streak;
  }

  function evaluateSession(state, skill, durationMinutes) {
    if (!state.analytics) {
      state.analytics = {
        activeDays: [],
        weeklyMinutes: {},
        totalQuestions: 0,
        totalFirstTry: 0,
        resilienceWins: 0
      };
    }

    const today = getTodayKey();
    if (!state.analytics.activeDays.includes(today)) {
      state.analytics.activeDays.push(today);
    }
    state.analytics.weeklyMinutes[today] = (state.analytics.weeklyMinutes[today] || 0) + durationMinutes;

    const totalSteps = Math.max(1, sessionTelemetry.length || 5);
    const firstTryCount = sessionTelemetry.filter((t) => t.firstTry).length;
    const accuracy = Math.round((firstTryCount / totalSteps) * 100);
    const avgTimeSec = sessionTelemetry.length
      ? Number((sessionTelemetry.reduce((acc, t) => acc + t.timeMs, 0) / sessionTelemetry.length / 1000).toFixed(1))
      : 5.0;
    const hadMistakesButFinished = sessionTelemetry.some((t) => t.mistakes > 0);

    state.analytics.totalQuestions += totalSteps;
    state.analytics.totalFirstTry += firstTryCount;

    const prev = state.progress[skill.id] || {
      levelIndex: 0,
      sessions: 0,
      bestAccuracy: 0,
      initialAvgSec: avgTimeSec,
      lastAvgSec: avgTimeSec,
      lastPracticedDate: null,
      hadStruggle: false
    };

    const initialAvgSec = prev.sessions === 0 ? avgTimeSec : (prev.initialAvgSec || avgTimeSec);
    let newLevel = prev.levelIndex;

    if (accuracy < 70) {
      newLevel = prev.levelIndex === 4 ? 3 : Math.max(1, prev.levelIndex);
    } else if (accuracy < 90) {
      newLevel = prev.levelIndex === 4 ? 3 : Math.max(2, prev.levelIndex);
    } else {
      if (prev.levelIndex >= 3 && prev.lastPracticedDate && prev.lastPracticedDate !== today) {
        newLevel = 4;
      } else {
        newLevel = Math.max(3, prev.levelIndex);
      }
    }

    const overcameStruggle = (prev.hadStruggle || hadMistakesButFinished) && newLevel >= 3 && prev.levelIndex < 3;
    if (overcameStruggle) {
      state.analytics.resilienceWins += 1;
    }

    state.progress[skill.id] = {
      levelIndex: newLevel,
      sessions: (prev.sessions || 0) + 1,
      bestAccuracy: Math.max(prev.bestAccuracy || 0, accuracy),
      lastAccuracy: accuracy,
      initialAvgSec: initialAvgSec,
      lastAvgSec: avgTimeSec,
      lastPracticedDate: today,
      hadStruggle: prev.hadStruggle || accuracy < 70 || hadMistakesButFinished
    };

    return {
      skillId: skill.id,
      newLevel,
      accuracy,
      avgTimeSec,
      overcameStruggle
    };
  }
  function getLast7DaysMinutes(state) {
    if (!state.analytics || !state.analytics.weeklyMinutes) return state.sessionMinutes || 0;
    const now = new Date();
    let sum = 0;
    for (let i = 0; i < 7; i++) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      sum += state.analytics.weeklyMinutes[key] || 0;
    }
    return sum || state.sessionMinutes || 0;
  }

  function generateReport(state) {
    const gradeSkills = TECHREP_DATA.skills.filter((s) => s.grade === state.grade);
    const totalGradeSkills = gradeSkills.length || 1;

    let counts = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0 };
    let speedImprovements = [];
    let masteredSkills = [];
    let proficientSkills = [];
    let strugglingSkills = [];
    let slowButAccurateSkills = [];
    let unstartedSkills = [];
    let blockStats = {};

    gradeSkills.forEach((sk) => {
      const p = state.progress[sk.id];
      const lvl = p ? p.levelIndex : 0;
      counts[lvl] = (counts[lvl] || 0) + 1;

      if (!blockStats[sk.block]) {
        blockStats[sk.block] = { block: sk.block, name: BLOCK_NAMES[sk.block] || ('Bloque ' + sk.block), total: 0, masteredOrProf: 0 };
      }
      blockStats[sk.block].total += 1;
      if (lvl >= 3) blockStats[sk.block].masteredOrProf += 1;

      if (!p || lvl === 0) {
        unstartedSkills.push(sk);
      } else {
        if (lvl === 4) masteredSkills.push({ skill: sk, prog: p });
        if (lvl === 3) proficientSkills.push({ skill: sk, prog: p });
        if (lvl === 1) strugglingSkills.push({ skill: sk, prog: p });

        if (p.initialAvgSec > 0 && p.lastAvgSec > 0 && p.sessions > 1) {
          const pct = Math.round(((p.initialAvgSec - p.lastAvgSec) / p.initialAvgSec) * 100);
          speedImprovements.push({ skill: sk, pct, prog: p });
        }

        if (lvl >= 3 && p.lastAvgSec >= 7.5) {
          slowButAccurateSkills.push({ skill: sk, prog: p });
        }
      }
    });

    const completedCount = counts[3] + counts[4];
    const masteryPct = Math.round(((counts[4] * 1 + counts[3] * 0.8 + counts[2] * 0.5 + counts[1] * 0.25) / totalGradeSkills) * 100);
    const weeklyMinutes = getLast7DaysMinutes(state);
    const streakDays = state.analytics ? calculateStreak(state.analytics.activeDays) : (state.sessionMinutes > 0 ? 1 : 0);
    const resilienceWins = state.analytics ? state.analytics.resilienceWins : 0;
    const globalAccuracy = state.analytics && state.analytics.totalQuestions > 0
      ? Math.round((state.analytics.totalFirstTry / state.analytics.totalQuestions) * 100)
      : (completedCount > 0 ? 85 : 0);

    speedImprovements.sort((a, b) => b.pct - a.pct);
    const bestSpeedSkill = speedImprovements.length > 0 && speedImprovements[0].pct > 5 ? speedImprovements[0] : null;
    const recommendedNext = (strugglingSkills[0] && strugglingSkills[0].skill)
      || (proficientSkills[0] && proficientSkills[0].skill)
      || unstartedSkills[0]
      || gradeSkills[0];

    const name = state.nickname || 'El estudiante';
    const gradeLabel = TECHREP_DATA.grades[state.grade] || state.grade;

    const familyInsights = [];
    if (bestSpeedSkill) {
      familyInsights.push(
        '⚡ Agilidad mental: ' + name + ' redujo su tiempo de respuesta en "' + bestSpeedSkill.skill.title + '" en un ' + bestSpeedSkill.pct + '%. Esto demuestra que ya no cuenta con los dedos y calcula con seguridad.'
      );
    } else if (masteredSkills.length > 0) {
      familyInsights.push(
        '⭐ Aprendizaje consolidado: ' + name + ' ya domina "' + masteredSkills[0].skill.title + '" incluso en repasos de días distintos.'
      );
    }

    if (slowButAccurateSkills.length > 0) {
      familyInsights.push(
        '🧠 Comprensión sólida: ' + name + ' entiende muy bien "' + slowButAccurateSkills[0].skill.title + '" (' + slowButAccurateSkills[0].prog.lastAccuracy + '% de acierto), pero aún se toma su tiempo para pensar cada paso. Recomendación: 10 minutos hoy para ganar rapidez.'
      );
    }

    if (resilienceWins > 0) {
      familyInsights.push(
        '💪 Mentalidad de crecimiento: ' + name + ' superó ' + resilienceWins + (resilienceWins === 1 ? ' tema difícil' : ' temas difíciles') + ' donde al inicio se equivocó pero insistió hasta lograrlo. ¡Felicítenlo en casa!'
      );
    }

    if (strugglingSkills.length > 0) {
      familyInsights.push(
        '🎯 Refuerzo sugerido: Le está costando "' + strugglingSkills[0].skill.title + '". Consejo práctico en casa: ' + strugglingSkills[0].skill.homeTip
      );
    } else if (recommendedNext) {
      familyInsights.push(
        '🚀 Siguiente paso recomendado: Practicar 10 minutos "' + recommendedNext.title + '" (' + recommendedNext.context + ') para seguir subiendo de nivel.'
      );
    }

    if (weeklyMinutes < 20) {
      familyInsights.push(
        '⏱️ Hábito semanal: Lleva ' + weeklyMinutes + ' min activos esta semana (meta ideal: 30 min). Con 3 sesiones cortas de 10 minutos subirá rápidamente en su boletín.'
      );
    } else {
      familyInsights.push(
        '🔥 ¡Gran constancia! Lleva ' + weeklyMinutes + ' minutos de práctica efectiva esta semana' + (streakDays > 1 ? ' y una racha de ' + streakDays + ' días seguidos.' : '.')
      );
    }

    const blockList = Object.values(blockStats).map((b) => ({
      ...b,
      pct: Math.round((b.masteredOrProf / Math.max(1, b.total)) * 100)
    }));
    const strongestBlock = [...blockList].sort((a, b) => b.pct - a.pct)[0];
    const weakestBlock = [...blockList].sort((a, b) => a.pct - b.pct)[0];

    const teacherSummary = [
      'Grado evaluado: ' + gradeLabel + ' (' + completedCount + ' de ' + totalGradeSkills + ' habilidades en nivel Competente o Dominado; Índice Khan: ' + masteryPct + '%).',
      'Precisión global al primer intento: ' + globalAccuracy + '% | Sesiones con acompañamiento familiar: ' + (state.accompaniedSessions || 0) + '.',
      strongestBlock ? 'Área de mayor fortaleza: Bloque ' + strongestBlock.block + ' - ' + strongestBlock.name + ' (' + strongestBlock.pct + '% logrado).' : '',
      weakestBlock ? 'Área prioritaria de intervención: Bloque ' + weakestBlock.block + ' - ' + weakestBlock.name + ' (' + weakestBlock.pct + '% logrado).' : '',
      recommendedNext ? 'Actividad sugerida en aula/tarea: Reforzar "' + recommendedNext.id + ' - ' + recommendedNext.title + '".' : ''
    ].filter(Boolean);

    const directorSummary = [
      'Indicador de Impacto Pedagógico (' + gradeLabel + '): ' + masteryPct + '% de avance curricular verificado bajo rúbrica de 4 niveles de dominio.',
      'Tiempo efectivo de práctica autónoma: ' + weeklyMinutes + ' min/semana | Índice de resiliencia (habilidades recuperadas tras error): ' + resilienceWins + '.',
      'Corresponsabilidad familia-escuela: ' + (state.accompaniedSessions || 0) + ' sesiones iniciadas con validación de tutor adulto en hogar.'
    ];

    const firstInsight = familyInsights[0] ? familyInsights[0].replace(/^[^\s]+\s/, '') : '¡Buen progreso constante!';
    const whatsappText =
      '📊 *Boletín de Avance - Jugando a las Matemáticas*\n' +
      '👦👧 *Estudiante:* ' + name + ' (' + gradeLabel + ')\n' +
      '⭐ *Habilidades logradas:* ' + completedCount + ' de ' + totalGradeSkills + ' (' + masteryPct + '%)\n' +
      '🎯 *Precisión:* ' + globalAccuracy + '% | ⏱️ *Práctica semanal:* ' + weeklyMinutes + ' min\n\n' +
      '💡 *Diagnóstico:* ' + firstInsight + '\n\n' +
      '_Evaluación inteligente by TechRep SRL (Bolivia)_';

    return {
      studentName: name,
      gradeLabel,
      totalGradeSkills,
      counts,
      completedCount,
      masteryPct,
      globalAccuracy,
      weeklyMinutes,
      streakDays,
      resilienceWins,
      bestSpeedSkill,
      recommendedNext,
      blockList,
      familyInsights,
      teacherSummary,
      directorSummary,
      whatsappText,
      whatsappUrl: 'https://wa.me' + encodeURIComponent(whatsappText)
    };
  }

  return {
    STORAGE_KEY,
    startSession,
    startStep,
    recordAttempt,
    evaluateSession,
    generateReport
  };
})();
