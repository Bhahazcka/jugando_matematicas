# Project Rules: Jugando a las Matemáticas — TechRep SRL

## Identidad y Alcance
- **Producto:** Jugando a las matemáticas (Vertical Educación — TechRep SRL).
- **Currículo:** Educación Inicial (4 y 5 años) y Primaria (1.º a 3.º) alineado al calendario escolar boliviano de 200 días hábiles (dividido en 3 Trimestres).
- **Arquitectura:** Web App Offline-First (HTML5, CSS3, Vanilla JS, Web Audio API, SpeechSynthesis, Canvas Confetti/Diplomas, LocalStorage) lista para GitHub y Vercel.

## Reglas Técnicas Obligatorias
1. **Sin truncamientos ni fragmentos:** Todo archivo entregado debe ser completo y listo para reemplazar en el repositorio.
2. **Coherencia Visual Contextual:** Los gráficos y emojis de cada ejercicio deben corresponder estrictamente al contexto cultural de la habilidad (`skill.context`) y complementar la guía departamental.
3. **Progresión Pedagógica (200 Días / 3 Trimestres):**
   - Cada habilidad requiere completar 4 etapas progresivas (20 ejercicios acumulados) para alcanzar el estado **Lo domino (⭐)**.
   - El flujo entre actividades es correlativo y guiado por voz al finalizar cada sesión.
4. **Refuerzo Positivo (Fiesta Sensorial):** Cada acierto activa animación de confeti en `#confetti-canvas`, fanfarria musical en `AudioEngine` y refuerzo verbal.
5. **Centro de Control y Portabilidad (`analytics.js`):**
   - Vistas diferenciadas y funcionales para **Familia**, **Maestro** y **Director**.
   - Exportación de **Boletín/Diploma PNG**, copia/envío por **WhatsApp**, y **Respaldo/Restauración** del progreso.
6. **Compatibilidad y Pie de Página:** 100% responsivo (Android, iOS, Desktop) y pie de página obligatorio: `Copyright 2027. By TechRep SRL. All rights reserved.`
