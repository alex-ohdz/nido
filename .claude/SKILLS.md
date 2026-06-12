# My Skills

Skills disponibles en este proyecto (`.claude/skills/`).

## /diagnose

Debug loop disciplinado para bugs difíciles y regresiones de performance.
Fases: feedback loop → reproducir → hipótesis → instrumentar → fix → regression test.
**Usar cuando:** algo está roto, throwing, failing, o hay regresión de performance.

## /grill-me

Entrevista relentless sobre un plan o diseño hasta llegar a entendimiento compartido.
Resuelve cada rama del árbol de decisiones una por una. Da recomendación por pregunta.
**Usar cuando:** quiero stress-testear un plan o diseño antes de implementar.

## /handoff

Compacta la conversación actual en documento de handoff para otro agente.
No duplica contenido ya en PRDs/planes/commits — los referencia por path/URL.
**Usar cuando:** quiero pasar trabajo a nueva sesión o agente fresco.

## /improve-codebase-architecture

Encuentra oportunidades de refactor — módulos shallow → deep, mejor testabilidad.
Usa vocabulario de ARCHITECTURE.md y respeta las convenciones de CONVENTIONS.md.
**Usar cuando:** quiero mejorar arquitectura, consolidar módulos acoplados, o hacer el código más navegable.

## /document-project

Escribe o revisa documentación técnica de features siguiendo convenciones del proyecto.
Genera docs con estructura estándar (Objetivo, Alcance, Contrato, API, Flujo, Archivos clave).
Si detecta violaciones de convención, las reporta en `docs/CONVENTION_VIOLATIONS.md`.
**Usar cuando:** quiero documentar una feature nueva, actualizar docs existentes, o auditar si el código respeta convenciones de ubicación/estructura/exports (Bulletproof React: features con API pública vía `index.ts`, código colocated, naming según CONVENTIONS.md).

## /write-a-skill

Crea nuevos skills con estructura correcta (SKILL.md + archivos de referencia si aplica).
**Usar cuando:** quiero crear un skill nuevo.

---

## Global (caveman plugin — usuario)

| Skill          | Comando            | Qué hace                       |
| -------------- | ------------------ | ------------------------------ |
| caveman        | `/caveman`         | Modo caveman (lite/full/ultra) |
| caveman-commit | `/caveman-commit`  | Commit messages comprimidos    |
| caveman-review | `/caveman-review`  | Code review comprimido         |
| caveman-stats  | `/caveman-stats`   | Token usage de la sesión       |
| cavecrew       | delegación interna | Subagentes especializados      |
