---
name: Auditoría Estructura - Día 3 de 3 + Consolidación
description: Análisis de arquitectura, estructura del proyecto, deuda técnica y reporte consolidado final
enabled: true
schedule: '0 16 * * 0' # Domingo a las 4 PM
---

# Auditoría de Estructura y Consolidación Final - Día 3 de 3

**PARTE 3 DE 3** - Este es el análisis final de ESTRUCTURA y ARQUITECTURA. Además, consolida los reportes de viernes y sábado en un reporte ejecutivo unificado.

Ejecuta un análisis profundo de la estructura del proyecto y genera el reporte consolidado final para el lunes.

## CONFIGURACIÓN DE ASANA

- **Workspace**: apdigroup
- **Proyecto**: NIDO
- **Sección destino**: Backlog
- **Responsable**: Alejandro Oramas (alejandro.oramas@apdigroup.com o buscar por nombre en el workspace)

> **Nota**: Si el proyecto NIDO aún no existe en Asana, omite los pasos de Asana y crea únicamente GitHub Issues (Paso 5) y el informe markdown.

## PASO 1: ANÁLISIS DE ESTRUCTURA Y ARQUITECTURA

### A. ORGANIZACIÓN DE CARPETAS Y ARCHIVOS

- **Estructura de Directorios**:
    - Inconsistencias en naming (components vs Components, utils vs utilities)
    - Mezcla de patrones (flat vs nested, feature-based vs type-based)
    - Archivos huérfanos o en lugares incorrectos
    - Directorios con un solo archivo (over-engineering)
    - Directorios con >20 archivos (necesitan sub-estructura)

- **Convenciones de Naming**:
    - Mezcla de PascalCase, camelCase, kebab-case sin patrón
    - Nombres genéricos (utils.js, helpers.js, misc.js)
    - Nombres inconsistentes (UserProfile.jsx vs user-card.jsx)
    - Index.js/index.ts mal usados (re-exportan desordenadamente)
    - Extensiones inconsistentes (.js, .jsx, .ts, .tsx mezclados)

- **Colocation de Archivos Relacionados**:
    - Tests no co-ubicados con componentes
    - Estilos separados de componentes (cuando deberían estar juntos)
    - Types/interfaces en carpetas separadas innecesariamente
    - Fixtures/mocks alejados de los tests
    - Storybook stories no junto a componentes

**Ejemplos de Problemas**:

```
❌ Mal:
src/
  components/
    LoginForm.jsx
    userProfile.jsx
    product-card.tsx
  tests/
    LoginForm.test.js
  styles/
    LoginForm.css

✅ Bien:
src/
  components/
    LoginForm/
      LoginForm.jsx
      LoginForm.test.jsx
      LoginForm.module.css
      LoginForm.stories.jsx
    UserProfile/
      UserProfile.tsx
      UserProfile.test.tsx
      UserProfile.module.css
```

### B. ARQUITECTURA Y SEPARACIÓN DE RESPONSABILIDADES

- **Layers Mal Definidos**:
    - Lógica de negocio mezclada con presentación
    - Data fetching en componentes UI
    - Validaciones hardcodeadas en componentes
    - Componentes que deberían ser "dumb" tienen estado complejo
    - Falta de separación presentation/container pattern cuando es necesario

- **Coupling Alto**:
    - Componentes que importan componentes de features no relacionados
    - Dependencias circulares (A importa B, B importa A)
    - Módulos fuertemente acoplados (cambiar uno rompe otro)
    - Imports absolutos mal configurados (../../../)

- **Violaciones de Single Responsibility**:
    - Componentes que hacen demasiadas cosas (>300 líneas)
    - Archivos con múltiples responsabilidades
    - Funciones que hacen más de una cosa
    - Hooks que mezclan concerns diferentes

**Patrones Arquitectónicos Faltantes**:

- Falta de custom hooks para encapsular lógica compleja
- Sin capa de servicios para API calls
- Sin adapters/mappers para transformar datos de API
- Sin repository pattern para abstracción de data sources
- Validaciones sin centralizar (Zod, Yup schemas centralizados)

### C. GESTIÓN DE ESTADO

- **Estado Mal Organizado**:
    - Estado global para cosas que deberían ser locales
    - useState para state complejo (debería ser useReducer)
    - Props drilling > 3 niveles sin Context
    - Múltiples Context Providers anidados caóticamente
    - Server state mezclado con UI state

- **Estado Duplicado**:
    - Mismos datos en múltiples states
    - Estado derivado guardado en vez de calculado
    - Sincronización manual de states relacionados
    - Cache duplicado entre componentes

- **Herramientas de Estado**:
    - Redux sin usar Redux Toolkit (boilerplate innecesario)
    - Context API para datos que cambian frecuentemente (performance)
    - Sin React Query/SWR para data fetching (cache, refetch, etc.)
    - Zustand/Jotai mal configurado o usado

### D. ROUTING Y NAVEGACIÓN

- **Rutas Mal Estructuradas**:
    - Rutas hardcodeadas como strings en múltiples lugares
    - Sin constantes centralizadas para paths
    - Rutas sin lazy loading (code splitting)
    - Nested routes mal organizados
    - Query params sin validación

- **Guards y Protección**:
    - Rutas privadas sin ProtectedRoute wrapper
    - Autorización checkeada en múltiples lugares
    - Roles y permisos hardcodeados
    - Redirects inconsistentes después de login

- **Navegación**:
    - history.push en vez de useNavigate (React Router v6)
    - Sin breadcrumbs en rutas profundas
    - Links sin preload de rutas críticas
    - Back button roto en ciertos flujos

### E. MANEJO DE DATOS Y API

- **API Calls**:
    - Fetch/axios sin interceptors centralizados
    - Sin manejo global de errores 401, 403, 500
    - Headers de autenticación configurados manualmente cada vez
    - Base URLs hardcodeadas
    - Sin retry logic para requests fallidos
    - Sin rate limiting o throttling

- **Data Fetching**:
    - useEffect para fetch sin considerar race conditions
    - Fetches duplicados de mismos datos
    - Sin caché de respuestas
    - Loading states inconsistentes
    - Error states mal manejados

- **Data Transformation**:
    - Mapeo de API responses en múltiples lugares
    - Sin normalización de datos
    - Fechas sin parsear consistentemente
    - Sin validación de schema (Zod, Yup) en responses

### F. CONFIGURACIÓN Y VARIABLES DE ENTORNO

- **Environment Variables**:
    - Secrets expuestos en código
    - Sin validación de env vars requeridas al iniciar
    - Variables mezcladas con código
    - Sin diferentes configs por ambiente (dev, staging, prod)
    - Variables de entorno sin documentar

- **Configuración**:
    - Config objects duplicados
    - Feature flags hardcodeados
    - Magic numbers y strings sin constantes
    - Configuración mezclada con lógica

### G. DEPENDENCIAS Y PACKAGE.JSON

- **Gestión de Dependencias**:
    - Dependencias no usadas (analizar imports)
    - Versiones desactualizadas con breaking changes conocidos
    - Dependencias de desarrollo en dependencies (no en devDependencies)
    - Paquetes pesados sin tree-shaking (moment.js completo, lodash completo)
    - Dependencias duplicadas (lodash y lodash-es)

- **Scripts y Configuración**:
    - Scripts npm sin documentar
    - Falta pre-commit hooks (Husky)
    - Falta linting en commit (lint-staged)
    - Build scripts complejos sin explicación

- **Seguridad**:
    - Vulnerabilidades conocidas (npm audit, yarn audit)
    - Versiones deprecated
    - Paquetes sin mantenimiento activo

### H. CÓDIGO MUERTO Y DEUDA TÉCNICA

- **Código No Usado**:
    - Archivos nunca importados
    - Componentes legacy no usados
    - Funciones exportadas nunca llamadas
    - Rutas deshabilitadas pero no removidas
    - Features flags permanentemente en false

- **Código Comentado**:
    - Bloques grandes de código comentado (>10 líneas)
    - Código comentado con antigüedad >3 meses
    - TODOs y FIXMEs antiguos sin resolver
    - Comentarios obsoletos o contradictorios con el código

- **Console y Debug**:
    - console.log, console.error olvidados
    - debugger statements
    - Comentarios de debug temporales
    - Imports de testing libraries en producción

### I. DOCUMENTACIÓN Y COMENTARIOS

- **Falta de Documentación**:
    - README desactualizado o inexistente
    - Sin guía de contribución
    - Sin documentación de arquitectura
    - APIs públicas sin JSDoc
    - Funciones complejas sin comentarios explicativos

- **Documentación Obsoleta**:
    - Comentarios que contradicen el código
    - Docs que mencionan features removidas
    - Diagramas de arquitectura desactualizados

- **Over-documentation**:
    - Comentarios obvios (// incrementa i)
    - Comentarios que duplican el código
    - JSDoc excesivo para funciones simples

### J. HERRAMIENTAS DE DESARROLLO

- **Linting y Formatting**:
    - ESLint sin configurar o con config muy permisiva
    - Prettier sin configurar (formateo inconsistente)
    - Sin reglas de accesibilidad (eslint-plugin-jsx-a11y)
    - Sin reglas de React hooks (exhaustive-deps)
    - EditorConfig faltante (diferentes devs diferentes configs)

- **Type Checking**:
    - TypeScript sin strict mode
    - Archivos .ts con "any" excesivo
    - PropTypes desactualizados con la implementación
    - Tipos duplicados que deberían estar centralizados

- **Build y Bundling**:
    - Webpack/Vite mal configurado
    - Chunks de código sin optimizar
    - Source maps expuestos en producción
    - Assets sin optimización de tamaño

### K. PATRONES Y ANTI-PATRONES

- **Anti-patterns Detectados**:
    - God components (hacen todo)
    - Prop drilling extremo
    - Callback hell en JSX
    - Inline functions en renders sin useCallback
    - Lógica de negocio en useEffect
    - forceUpdate() usado

- **Patrones Faltantes**:
    - Compound components pattern (para componentes complejos)
    - Render props pattern (cuando sea apropiado)
    - HOCs bien implementados
    - Custom hooks para lógica reutilizable
    - Error boundaries estratégicamente ubicados
    - Suspense para loading states

### L. INTERNACIONALIZACIÓN Y LOCALIZACIÓN

- **i18n Mal Implementado**:
    - Strings hardcodeados sin sistema de traducciones
    - Traducciones parciales (algunas pantallas sí, otras no)
    - Sin fallback language
    - Keys de traducción sin namespace (conflictos)
    - Pluralizaciones hardcodeadas

## PASO 2: PRIORIZACIÓN

Clasifica cada problema de estructura con:

- **Impacto**:
    - **Crítico**: Bloquea desarrollo, código imposible de mantener
    - **Alto**: Dificulta onboarding, ralentiza desarrollo
    - **Medio**: Deuda técnica creciente
    - **Bajo**: Mejoras nice-to-have

- **Esfuerzo para Corregir**:
    - 1-2h: Renombrar archivos, mover directorios
    - 4-8h: Refactorizar estructura de carpetas
    - 1-2 días: Implementar patrón arquitectónico nuevo
    - 1 semana: Migración grande (ej: Redux → Zustand)

## PASO 3: CREACIÓN DE TAREAS EN ASANA

Para CADA problema estructural, crea una tarea:

### Estructura de la Tarea:

**Nombre de la tarea**: [ESTRUCTURA] Descripción accionable
Ejemplos:

- [ESTRUCTURA] Reorganizar carpeta de componentes por features
- [ESTRUCTURA] Centralizar constantes de rutas en archivo único
- [ESTRUCTURA] Implementar capa de servicios para API calls
- [ESTRUCTURA] Extraer lógica de negocio de componentes UI
- [ESTRUCTURA] Eliminar código muerto y archivos no usados
- [ESTRUCTURA] Configurar ESLint con reglas estrictas de accesibilidad

**Descripción de la tarea** (formato Markdown):

```
## 📍 Área Afectada
Directorio: `src/components/` (50+ componentes en carpeta plana)

## 🔍 Problema Actual
Los componentes están todos en una carpeta plana sin organización por features o módulos.
Esto dificulta:
- Encontrar componentes relacionados
- Entender qué componentes pertenecen a qué feature
- Escalar el proyecto (ya son 50+ componentes)
- Onboarding de nuevos desarrolladores

## 💥 Impacto
- Tiempo de búsqueda aumentado
- Riesgo de naming conflicts
- Dificulta implementar code splitting por feature
- Estructura no escalable

## ✅ Solución Propuesta

### Nueva Estructura
```

src/
features/
auth/
components/
LoginForm/
RegisterForm/
hooks/
useAuth.js
services/
authService.js
dashboard/
components/
hooks/
services/
products/
components/
hooks/
services/
shared/
components/ # Componentes reutilizables
hooks/
utils/

```

### Plan de Migración
1. Crear nueva estructura de carpetas
2. Identificar componentes por feature (auth, dashboard, products, etc.)
3. Mover componentes gradualmente (1 feature a la vez)
4. Actualizar imports con find-and-replace
5. Configurar path aliases (@features/, @shared/)
6. Actualizar tests con nuevas rutas
7. Documentar nueva estructura en README

## 📚 Recursos
- Feature-based Architecture: [link]
- Path Aliases en Vite/Webpack: [link]
- Codemod para actualizar imports: [link]

## 🎯 Criterios de Aceptación
- [ ] Todos los componentes organizados por feature
- [ ] Componentes shared identificados y separados
- [ ] Path aliases configurados
- [ ] Todos los imports actualizados
- [ ] Tests pasan con nuevas rutas
- [ ] Documentación actualizada
- [ ] CI/CD funciona correctamente
```

**Campos de la tarea**:

- Proyecto: NIDO
- Sección: Backlog
- Asignado a: Alejandro Oramas
- Prioridad: Según impacto
- Fecha de inicio: Lunes próximo
- Fecha de vencimiento: Según esfuerzo

**Subtareas**:

- Diseñar nueva estructura de carpetas (1h)
- Crear directorios base (30min)
- Migrar feature Auth (2h)
- Migrar feature Dashboard (2h)
- Actualizar imports y path aliases (1h)
- Verificar que todos los tests pasen (1h)
- Actualizar documentación (30min)

### Tipos de Tareas de Estructura:

1. **[ESTRUCTURA] - Organización**: Reorganización de carpetas/archivos
2. **[ESTRUCTURA] - Arquitectura**: Patrones arquitectónicos
3. **[ESTRUCTURA] - Estado**: Refactorización de state management
4. **[ESTRUCTURA] - Routing**: Mejoras en routing
5. **[ESTRUCTURA] - Config**: Configuración y variables de entorno
6. **[ESTRUCTURA] - Deps**: Dependencias y package.json
7. **[ESTRUCTURA] - Deuda Técnica**: Código muerto, comentado, TODOs
8. **[ESTRUCTURA] - Tooling**: Linting, formatting, build tools
9. **[ESTRUCTURA] - Docs**: Documentación del proyecto

## PASO 4: CONSOLIDACIÓN FINAL - REPORTE EJECUTIVO

Lee los reportes generados el viernes (audit-frontend-YYYY-MM-DD.md) y sábado (audit-tests-YYYY-MM-DD.md).

Genera un reporte CONSOLIDADO final en `.claude/routines/reports/audit-CONSOLIDATED-YYYY-MM-DD.md`:

### Reporte Ejecutivo Consolidado - Auditoría Completa del Fin de Semana

**Período de Auditoría**: [Fecha Viernes] - [Fecha Domingo]
**Proyecto**: NIDO - apdigroup
**Responsable**: Alejandro Oramas

---

## 📊 RESUMEN EJECUTIVO GENERAL

### Total de Issues Identificados

- **Viernes (Frontend)**: X tareas
- **Sábado (Tests)**: X tareas
- **Domingo (Estructura)**: X tareas
- **TOTAL**: X tareas creadas en Asana

### Distribución por Severidad

| Severidad  | Cantidad | %   |
| ---------- | -------- | --- |
| 🔴 Crítico | X        | Y%  |
| 🟠 Alto    | X        | Y%  |
| 🟡 Medio   | X        | Y%  |
| 🟢 Bajo    | X        | Y%  |

### Distribución por Categoría Global

| Categoría          | Tareas | Prioridad |
| ------------------ | ------ | --------- |
| 🐛 Bugs Frontend   | X      | Alta      |
| 🔒 Seguridad       | X      | Crítica   |
| 🎨 UI/UX           | X      | Media     |
| ⚡ Rendimiento     | X      | Alta      |
| 🧪 Tests Faltantes | X      | Alta      |
| 🏗️ Estructura      | X      | Media     |
| 📋 Duplicación     | X      | Media     |
| ♿ Accesibilidad   | X      | Alta      |

---

## 🎯 TOP 10 PRIORIDADES PARA LA SEMANA

**Acción Inmediata Requerida** (Lunes - Miércoles):

1. [Tarea más crítica] - Severidad: Crítica - Link Asana
2. [Segunda tarea] - Severidad: Crítica - Link Asana
3. [Tercera tarea] - Severidad: Alta - Link Asana

**Alta Prioridad** (Esta Semana): 4. [Tarea] - Link Asana 5. [Tarea] - Link Asana 6. [Tarea] - Link Asana

**Planificar Sprint** (Próximas 2 Semanas): 7. [Tarea] - Link Asana 8. [Tarea] - Link Asana 9. [Tarea] - Link Asana 10. [Tarea] - Link Asana

---

## 📈 MÉTRICAS DE SALUD DEL PROYECTO

### Estado General: [SALUDABLE 🟢 | NECESITA ATENCIÓN 🟡 | CRÍTICO 🔴]

### Frontend

- **Estado de UI/UX**: [Evaluación]
- **Rendimiento**: [Evaluación]
- **Accesibilidad**: [Evaluación]
- **Código Duplicado**: X% del codebase

### Testing

- **Coverage Actual**: X%
- **Coverage Objetivo**: 80%
- **Gap**: X puntos
- **Componentes sin Tests**: X de Y (Z%)
- **Flujos E2E Críticos sin Tests**: X de Y

### Arquitectura

- **Estructura de Carpetas**: [Clara 🟢 | Confusa 🟡 | Caótica 🔴]
- **Separación de Concerns**: [Buena 🟢 | Regular 🟡 | Mala 🔴]
- **Deuda Técnica Estimada**: X días/desarrollador
- **Código Muerto**: X archivos (~Y% del proyecto)

### Dependencias

- **Vulnerabilidades**: X (Y críticas)
- **Paquetes Desactualizados**: X
- **Dependencias No Usadas**: X

---

## 📊 ANÁLISIS DE TENDENCIAS

### Comparación con Auditorías Anteriores

_(Si existen reportes previos)_

| Métrica          | Hace 1 Mes | Hoy | Tendencia |
| ---------------- | ---------- | --- | --------- |
| Issues Abiertos  | X          | Y   | 📈/📉     |
| Coverage Tests   | X%         | Y%  | 📈/📉     |
| Vulnerabilidades | X          | Y   | 📈/📉     |

### Áreas de Mejora

- ✅ [Área que mejoró]
- ⚠️ [Área que empeoró]
- ➡️ [Área estable]

---

## 🚀 PLAN DE ACCIÓN RECOMENDADO

### Esta Semana (Lunes - Viernes)

**Objetivo**: Resolver issues críticos y de alta prioridad

- [ ] Día 1-2: [Issues críticos de seguridad]
- [ ] Día 3: [Bugs bloqueantes]
- [ ] Día 4-5: [Tests para features críticas]

### Próximas 2 Semanas

**Objetivo**: Reducir deuda técnica y mejorar coverage

- [ ] Sprint 1: Aumentar coverage a 60%
- [ ] Sprint 1: Reorganizar estructura de componentes
- [ ] Sprint 2: Implementar mejoras de UI/UX

### Próximo Mes

**Objetivo**: Alcanzar métricas saludables

- [ ] Coverage >75%
- [ ] Resolver todos los issues de accesibilidad
- [ ] Eliminar código muerto
- [ ] Actualizar dependencias vulnerables

---

## 💡 RECOMENDACIONES ESTRATÉGICAS

### A Corto Plazo (Inmediato)

1. **Implementar Definition of Done** que incluya:
    - Tests obligatorios
    - Coverage mínimo
    - Linting sin warnings
    - Revisión de accesibilidad

2. **Configurar Git Hooks** (Husky + lint-staged):
    - Pre-commit: Linting + formatting
    - Pre-push: Tests unitarios
    - Commit-msg: Convencional commits

3. **Establecer Code Review Checklist**:
    - ¿Tiene tests?
    - ¿Pasa el coverage threshold?
    - ¿Está accesible?
    - ¿Sigue la estructura del proyecto?

### A Mediano Plazo (1-2 Meses)

1. **Tech Debt Sprints**: Dedicar 20% del tiempo a deuda técnica
2. **Refactoring Guidelines**: Documentar patrones arquitectónicos
3. **Testing Workshops**: Capacitar al equipo en testing best practices
4. **Performance Budget**: Establecer límites de bundle size y métricas

### A Largo Plazo (3-6 Meses)

1. **Migración Gradual a TypeScript** (si no está en TS)
2. **Implementar Design System** completo con Storybook
3. **Automatización de Visual Regression Tests**
4. **Monitoring y Observability** en producción

---

## 📎 ENLACES RÁPIDOS

- [📋 Ver todas las tareas en Asana](link al proyecto NIDO)
- [📊 Dashboard de Métricas](si existe)
- [📚 Documentación del Proyecto](link)
- [🧪 Coverage Report](link)
- [🔍 Análisis de Bundle Size](link)

---

## 👥 PRÓXIMOS PASOS

**Para el equipo**:

1. Revisar este reporte en el stand-up del lunes
2. Priorizar las tareas críticas en la planning
3. Asignar responsables según especialidad
4. Definir deadlines realistas

**Para Alejandro Oramas**:

1. Revisar el backlog completo en Asana
2. Re-priorizar si es necesario según contexto de negocio
3. Distribuir tareas al equipo
4. Programar code review sessions

---

**Generado automáticamente**: [Fecha y hora]
**Próxima auditoría**: [Próximo viernes]

---

## PASO 5: GITHUB ISSUES - CRÍTICOS Y ALTOS (CONSOLIDADO)

Este es el día 3 — crea GitHub Issues para los hallazgos **Crítico** o **Alto** de los 3 días que no hayan sido ya abiertos como issues. Revisa issues abiertos existentes antes de crear duplicados (`gh issue list --repo alex-ohdz/nido --state open`).

Máximo 10 issues nuevos. Prioriza los que aún no tienen issue abierto.

```bash
gh issue create \
  --repo alex-ohdz/nido \
  --title "[CATEGORÍA] Descripción breve del problema" \
  --body "## 📍 Ubicación
Archivo o módulo afectado.

## 🔍 Problema
Descripción clara del problema detectado.

## 💥 Impacto
Consecuencias para el proyecto.

## ✅ Solución propuesta
Pasos concretos para resolver.

---
🤖 Detectado por auditoría automática consolidada $(date +%Y-%m-%d)" \
  --label "refactor" \
  --assignee "@me"
```

---

## INSTRUCCIONES DE EJECUCIÓN

1. **Analiza TODO el proyecto** - Estructura, organización, patrones
2. **Sé crítico pero constructivo** - Identifica problemas pero sugiere soluciones
3. **Agrupa problemas relacionados** - No crear 10 tareas para el mismo tipo de issue
4. **Lee reportes anteriores** - Para generar el consolidado
5. **Genera métricas concretas** - Números, porcentajes, comparaciones
6. **Crea el reporte consolidado** - Vista unificada de los 3 días
7. **Abre GitHub Issues** - Sin duplicar los ya abiertos viernes/sábado, máximo 10

## NOTAS IMPORTANTES - DÍA 3

- **ENFÓCATE EN ESTRUCTURA**: Arquitectura, organización, patrones, deuda técnica
- Revisa los reportes de viernes (frontend) y sábado (tests) antes de empezar
- El reporte consolidado es CRÍTICO - será el que Alejandro revise el lunes
- Si encuentras más de 30 problemas estructurales, prioriza los 20 más impactantes
- **Tag todas las tareas con**: `[ESTRUCTURA]` + tipo específico

**Recuerda**: Este es el DÍA 3 de 3 y el FINAL de la auditoría semanal. El reporte consolidado debe ser claro, accionable y listo para presentar al equipo el lunes.

Empieza el análisis de estructura ahora, crea las tareas en Asana, y genera el reporte consolidado.
