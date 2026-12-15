# Project Rules & Architecture Sync — Jugando a las Matemáticas (TechRep SRL)

## 1. Identidad y Gobernanza
- **Empresa:** TechRep SRL (Bolivia)
- **Producto:** Jugando a las matemáticas (Vertical Educación — Modelo TechRep Core)
- **Versión:** 1.0.0 (MVP Offline-First)
- **Footer Obligatorio:** `Copyright 2027. By TechRep SRL. All rights reserved.`

## 2. Reglas de Diseño y Desarrollo Permanentes
1. **Mobile-First & Responsive:** Diseñado prioritariamente para pantallas táctiles de celulares de gama baja, tabletas y escritorio, compatible con Android (Chrome) e iOS (Safari / PWA).
2. **Offline-First:** Toda la experiencia del niño, audios sintéticos/locales, imágenes vectoriales y progreso funcionan sin conexión mediante `Service Worker` y `localStorage`.
3. **Cero Lectura Obligatoria en Inicial:** Interfaz guiada por voz joven latina, íconos grandes, botones táctiles amplios y refuerzo positivo.
4. **Ética y Privacidad de Menores:** Sin nombres completos, fotos ni chat abierto. Registro mediante apodo y acceso protegido por Candado de Acompañante Adulto. Separación estricta de vistas por rol: Familia, Maestro y Director.
5. **Pedagogía:** 78 habilidades organizadas desde Inicial (4 años) hasta 3.º de Primaria en 9 bloques temáticos, con 5 niveles de dominio por habilidad y error sin castigo.

## 3. Sincronización de Repositorio (GitHub / Vercel)
- Proyecto construido en HTML5, CSS3 y JavaScript modular sin dependencias externas bloqueantes.
- Cualquier actualización futura debe entregar los archivos completos afectados y mantener actualizado este `project_rules.md`.
