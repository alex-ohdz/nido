---
name: Auditoría Frontend - Día 1 de 3
description: Análisis de código frontend, UI/UX, rendimiento y componentes React
enabled: true
schedule: '0 16 * * 5' # Viernes a las 4 PM
---

# Auditoría Frontend y UI/UX - Día 1 de 3

**PARTE 1 DE 3** - Este es el análisis de FRONTEND del fin de semana. Enfócate EXCLUSIVAMENTE en código de interfaz de usuario.

Ejecuta un análisis profundo del código frontend y crea tareas detalladas en Asana.

## CONFIGURACIÓN DE ASANA

- **Workspace**: apdigroup
- **Proyecto**: NIDO
- **Sección destino**: Backlog
- **Responsable**: Alejandro Oramas (alejandro.oramas@apdigroup.com o buscar por nombre en el workspace)

> **Nota**: Si el proyecto NIDO aún no existe en Asana, omite los pasos de Asana y crea únicamente GitHub Issues (Paso 5) y el informe markdown.

## PASO 1: ANÁLISIS FRONTEND EXHAUSTIVO

Analiza TODOS los archivos de frontend del repositorio (componentes, páginas, hooks, estilos):

### A. COMPONENTES REACT - BUGS Y ERRORES

- **State Management Issues**:
    - useState con objetos mutados directamente
    - useEffect sin array de dependencias o con dependencias incorrectas
    - useEffect con cleanup faltante (listeners, intervals, timeouts, subscriptions)
    - Race conditions en useEffect con async/await
    - Hooks llamados condicionalmente o dentro de loops
    - Context usado sin Provider
    - Stale closures en callbacks

- **Props y TypeScript**:
    - PropTypes faltantes o incompletos
    - Interfaces TypeScript incompletas o con any
    - Props sin validación
    - Destructuring de props inexistentes
    - Children sin validación de tipo
    - DefaultProps sin definir para props opcionales críticos

- **Event Handlers**:
    - Eventos sin preventDefault cuando es necesario
    - Event handlers sin debounce/throttle cuando procesan input frecuente
    - Callbacks creados en cada render (sin useCallback)
    - Memory leaks por listeners no removidos

- **Rendering Issues**:
    - Listas sin key prop o usando index como key
    - Re-renders innecesarios (componentes sin memo cuando deberían tenerlo)
    - Conditional rendering que podría causar null/undefined errors
    - Fragments innecesarios o faltantes
    - Operador && que puede renderizar 0 en lugar de null

### B. UI/UX Y EXPERIENCIA DE USUARIO

- **Estados Interactivos**:
    - Botones sin estado :hover, :active, :focus
    - Elementos clickeables sin cursor: pointer
    - Botones sin estado disabled durante operaciones async
    - Links sin indicador visual de estado visitado
    - Transiciones/animaciones faltantes en cambios de estado

- **Feedback Visual**:
    - Acciones sin loading spinners o skeletons
    - Formularios sin validación en tiempo real
    - Operaciones async sin indicadores de progreso
    - Éxito/error de operaciones sin toast/notification
    - Confirmaciones faltantes para acciones destructivas
    - Empty states mal diseñados o inexistentes

- **Formularios**:
    - Inputs sin labels asociados
    - Errores de validación no descriptivos
    - Mensajes de error genéricos ("Error occurred")
    - Formularios sin autofocus en primer campo
    - Campos sin placeholder o con placeholders poco claros
    - Submit sin validación previa del lado del cliente
    - Falta de indicación de campos requeridos vs opcionales

- **Responsive Design**:
    - Breakpoints rotos (overflow horizontal)
    - Texto truncado o superpuesto en mobile
    - Botones demasiado pequeños para touch (< 44x44px)
    - Imágenes sin object-fit correcto
    - Grid/Flex con wrapping incorrecto
    - Fixed positioning que rompe scroll en mobile
    - Viewport meta tag faltante o incorrecto

- **Accesibilidad (a11y)**:
    - Imágenes sin alt text descriptivo
    - Botones con iconos sin aria-label
    - Modales sin trap de focus
    - Skip links faltantes
    - Contraste de colores insuficiente (< 4.5:1)
    - Orden de tab ilógico o roto
    - ARIA attributes incorrectos o faltantes
    - Formularios no navegables solo con teclado
    - Headings sin jerarquía lógica (h1, h2, h3)

- **Consistencia Visual**:
    - Espaciados inconsistentes (margins, paddings)
    - Tamaños de fuente sin sistema coherente
    - Colores hardcodeados en lugar de usar design tokens
    - Botones con estilos diferentes para misma función
    - Iconos de diferentes sets mezclados
    - Border radius inconsistente

### C. RENDIMIENTO FRONTEND

- **Optimización de Componentes**:
    - Componentes pesados sin React.memo
    - Cálculos costosos sin useMemo
    - Callbacks sin useCallback causando re-renders
    - Componentes que podrían ser "dumb" pero tienen lógica
    - Virtual scrolling faltante en listas largas (>50 items)

- **Carga de Recursos**:
    - Imágenes sin lazy loading
    - Imágenes sin srcset/sizes para responsive
    - Imágenes sin formato optimizado (usar WebP)
    - Imágenes sin compresión adecuada (> 200kb)
    - Fuentes web sin preload o font-display: swap
    - CSS/JS sin minificación en producción
    - Bundle size sin análisis (usar webpack-bundle-analyzer)

- **Code Splitting**:
    - Rutas sin React.lazy() y Suspense
    - Bibliotecas pesadas importadas completamente (moment.js, lodash completo)
    - Componentes modales/dropdowns sin lazy loading
    - Chunks sin optimización de tamaño

- **Estado y Data Fetching**:
    - Queries sin caché (usar React Query, SWR)
    - Re-fetching innecesario de mismos datos
    - Waterfalls de requests (cargar secuencialmente cuando podría ser paralelo)
    - Polling sin cleanup o con intervalos muy cortos
    - Data fetching en useEffect que podría ser server-side

- **Runtime Performance**:
    - Animaciones usando properties no GPU-aceleradas (left/top en lugar de transform)
    - Scroll listeners sin throttle
    - Resize listeners sin debounce
    - Operaciones costosas en render (loops, ordenamiento)
    - Console.logs olvidados en producción

### D. DUPLICACIÓN DE CÓDIGO UI

- **Componentes Repetidos**:
    - Botones con mismos estilos sin componente común
    - Cards/tarjetas sin componente reutilizable
    - Modales con estructura duplicada
    - Forms con lógica de validación repetida
    - Loading states duplicados en múltiples componentes
    - Error boundaries duplicados

- **Lógica Duplicada**:
    - Hooks personalizados que hacen lo mismo con nombres diferentes
    - Validaciones de formulario repetidas
    - Formateo de datos (fechas, moneda) sin utility functions
    - Manejo de errores duplicado
    - Transformaciones de API response repetidas

- **Estilos Duplicados**:
    - Clases CSS con mismas propiedades
    - Styled components con estilos duplicados
    - Media queries repetidas
    - Mixins SCSS/LESS sin usar
    - Utility classes que podrían usar Tailwind/design system

### E. ESTRUCTURA Y ARQUITECTURA FRONTEND

- **Organización de Archivos**:
    - Componentes sin separar presentational vs container
    - Archivos index.js que re-exportan todo desordenadamente
    - Tests no co-ubicados con componentes
    - Utils/helpers sin categorizar por dominio
    - Assets sin estructura clara (images, icons, fonts)
    - Componentes de >300 líneas que deberían dividirse

- **Separación de Responsabilidades**:
    - Componentes UI con lógica de negocio hardcodeada
    - API calls directos en componentes (sin custom hooks o servicios)
    - Manejo de estado global desde componentes locales
    - Lógica de routing mezclada con componentes de UI
    - Side effects no encapsulados en hooks

- **Patrones y Convenciones**:
    - Nomenclatura inconsistente (PascalCase vs camelCase)
    - Archivos sin convención de naming (index.jsx, Component.jsx, component.jsx mezclados)
    - Props spreading sin control (spread de props completo)
    - Mixtura de class components y functional components sin razón
    - Default exports vs named exports sin consistencia

- **Configuración y Setup**:
    - Variables de entorno sin validación
    - Config files duplicados o inconsistentes
    - Rutas hardcodeadas en lugar de constantes
    - Magic strings sin centralizar
    - Feature flags sin gestión centralizada

### F. MALAS PRÁCTICAS ESPECÍFICAS DE REACT

- **Anti-patterns**:
    - Props drilling > 3 niveles (debería usar Context o estado global)
    - Estado derivado que podría calcularse
    - useEffect para sincronizar state (debería derivarse)
    - Estado global para cosas locales
    - Render props anidados (callback hell JSX)
    - HOCs anidados sin composición clara
    - forceUpdate() usado (señal de mal diseño)

- **Developer Experience**:
    - PropTypes en producción sin strip en build
    - Warnings de React en consola ignorados
    - Strict Mode deshabilitado
    - Error boundaries faltantes en rutas principales
    - DevTools extensions sin configurar

### G. INTERNACIONALIZACIÓN (i18n)

- **Textos Hardcodeados**:
    - Strings en español/inglés sin sistema de traducciones
    - Fechas sin formatear con locale
    - Números/monedas sin formato localizado
    - Pluralizaciones hardcodeadas (inglés only)
    - Mensajes de error sin i18n

### H. SEGURIDAD FRONTEND

- **XSS y Injection**:
    - dangerouslySetInnerHTML con contenido no sanitizado
    - innerHTML con datos de usuario
    - href="javascript:" en links
    - eval() o new Function() con input de usuario
    - URLs sin validación antes de redirect

- **Datos Sensibles**:
    - Tokens o secrets en localStorage (usar httpOnly cookies)
    - API keys en código frontend
    - PII (Personally Identifiable Information) sin encriptar
    - Console.logs con datos sensibles

- **Validación**:
    - Solo validación client-side sin backend validation
    - File uploads sin validación de tipo/tamaño
    - CORS mal configurado permitiendo cualquier origin

## PASO 2: PRIORIZACIÓN

Clasifica cada hallazgo con:

- **Severidad**: Crítico, Alto, Medio, Bajo
- **Impacto**: Afecta a usuarios, Bloquea desarrollo, Deuda técnica
- **Esfuerzo estimado**: 1h, 2-4h, 1 día, 2-3 días, 1 semana+

## PASO 3: CREACIÓN DE TAREAS EN ASANA

Para CADA problema encontrado, crea una tarea en Asana con el siguiente formato:

### Estructura de la Tarea:

**Nombre de la tarea**: [CATEGORÍA] Descripción breve y accionable
Ejemplos:

- [BUG] Error al enviar formulario sin validación de email
- [SEGURIDAD] API keys expuestas en archivo de configuración
- [UI] Falta estado de loading en botón de guardado
- [DUPLICACIÓN] Lógica de validación repetida en 4 componentes
- [RENDIMIENTO] Imágenes sin optimizar ralentizan carga inicial
- [TESTS] Módulo de autenticación sin cobertura de tests

**Descripción de la tarea** (usar formato Markdown):

```
## 📍 Ubicación
Archivo: `src/components/UserForm.jsx` líneas 45-67

## 🔍 Problema Detectado
[Descripción clara y específica del problema]

## 💥 Impacto
[Explicar consecuencias: usuarios afectados, riesgos de seguridad, etc.]

## ✅ Solución Propuesta
[Pasos específicos para resolver el problema]

## 📚 Recursos/Referencias
[Links a documentación, ejemplos de código, o mejores prácticas]

## 🎯 Criterios de Aceptación
- [ ] Criterio 1
- [ ] Criterio 2
- [ ] Criterio 3
```

**Campos de la tarea**:

- Proyecto: NIDO
- Sección: Backlog
- Asignado a: Alejandro Oramas
- Prioridad: (según severidad: Alta para Crítico/Alto, Media para Medio, Baja para Bajo)
- Fecha de inicio: Próximo lunes (calcular fecha)
- Fecha de vencimiento: Según esfuerzo estimado (calcular a partir del lunes)

**Subtareas** (crear entre 2-5 según complejidad):
Ejemplos de subtareas bien estructuradas:

- Investigar soluciones y revisar documentación (30min)
- Implementar fix/mejora en [archivo específico] (2h)
- Escribir tests unitarios para validar el fix (1h)
- Actualizar documentación si aplica (30min)
- Code review y testing en staging (1h)

### Categorías de Tareas:

Usa estos prefijos en el nombre de cada tarea:

1. **[BUG]** - Errores que causan mal funcionamiento
2. **[SEGURIDAD]** - Vulnerabilidades o riesgos de seguridad
3. **[UI/UX]** - Mejoras de interfaz y experiencia de usuario
4. **[DUPLICACIÓN]** - Código repetido a refactorizar
5. **[RENDIMIENTO]** - Optimizaciones de velocidad/recursos
6. **[TESTS]** - Falta de cobertura de testing
7. **[DEUDA TÉCNICA]** - Refactorización y limpieza de código
8. **[ARQUITECTURA]** - Mejoras estructurales del proyecto
9. **[ACCESIBILIDAD]** - Problemas de a11y
10. **[DOCUMENTACIÓN]** - Falta de docs o comentarios

## PASO 4: INFORME EJECUTIVO - DÍA 1 FRONTEND

Después de crear todas las tareas, genera un informe markdown y guárdalo en `.claude/routines/reports/audit-frontend-YYYY-MM-DD.md` con:

### Resumen Ejecutivo - Frontend (Día 1 de 3)

**Fecha de Auditoría**: [Fecha]
**Área Analizada**: Frontend, UI/UX, Rendimiento y Componentes React
**Total de Issues Encontrados**: X

#### Distribución por Categoría Frontend

- 🐛 Bugs en Componentes: X tareas
- 🎨 UI/UX: X tareas
- ⚡ Rendimiento: X tareas
- 📋 Duplicación de Código UI: X tareas
- 🏗️ Estructura Frontend: X tareas
- ♿ Accesibilidad: X tareas
- 🌐 i18n: X tareas
- 🔒 Seguridad Frontend: X tareas

#### Distribución por Severidad

- 🔴 Crítico: X (requieren atención inmediata)
- 🟠 Alto: X (resolver esta semana)
- 🟡 Medio: X (planificar en sprint)
- 🟢 Bajo: X (backlog general)

#### Top 5 Prioridades de la Semana

1. [Tarea más crítica con link a Asana]
2. [Segunda tarea crítica]
3. ...

#### Métricas de Salud del Código

- Archivos analizados: X
- Archivos con problemas: X (Y%)
- Cobertura de tests estimada: Z%
- Líneas de código duplicado: X
- Deuda técnica estimada: X días/desarrollador

#### Tendencias vs. Semana Anterior

- Issues nuevos: +X
- Issues resueltos: X
- Deuda técnica: [aumentó/disminuyó] en X%

#### Recomendaciones Estratégicas

[3-5 recomendaciones de alto nivel para mejorar la calidad del código]

#### Enlaces Útiles

- [Ver todas las tareas en Asana](link al proyecto)
- [Dashboard de métricas](si existe)

---

## PASO 5: GITHUB ISSUES - CRÍTICOS Y ALTOS

Tras generar el informe, crea un GitHub Issue por cada hallazgo de severidad **Crítico** o **Alto**. Solo el issue principal — sin subtareas. Máximo 10 issues por ejecución (los de mayor impacto).

Usa este comando por cada issue:

```bash
gh issue create \
  --repo alex-ohdz/nido \
  --title "[CATEGORÍA] Descripción breve del problema" \
  --body "## 📍 Ubicación
Archivo: \`src/...\` línea X

## 🔍 Problema
Descripción clara del problema detectado.

## 💥 Impacto
Consecuencias para usuarios o sistema.

## ✅ Solución propuesta
Pasos concretos para resolver.

---
🤖 Detectado por auditoría automática frontend $(date +%Y-%m-%d)" \
  --label "bug" \
  --assignee "@me"
```

**Labels según categoría:**
| Prefijo tarea | Label GitHub |
|---|---|
| [BUG] | `bug` |
| [SEGURIDAD] | `security` |
| [RENDIMIENTO] | `performance` |
| [UI/UX] | `enhancement` |
| [ACCESIBILIDAD] | `accessibility` |
| [DEUDA TÉCNICA] | `technical-debt` |
| [ARQUITECTURA] | `refactor` |
| [TESTS] | `testing` |

---

## INSTRUCCIONES DE EJECUCIÓN

1. **Escanea TODO el repositorio** - No te limites a archivos recientes
2. **Sé específico** - Incluye números de línea, nombres de archivos exactos
3. **Sé exhaustivo** - Es mejor sobre-reportar que perder problemas críticos
4. **Agrupa similares** - Si encuentras el mismo problema en 5 lugares, crea 1 tarea con subtareas para cada ubicación
5. **Usa los tools de Asana** - Primero obtén el workspace, proyecto y usuario correcto, luego crea las tareas
6. **Verifica creación** - Confirma que todas las tareas se crearon exitosamente
7. **Genera el informe** - Siempre incluye el resumen ejecutivo al final
8. **Abre GitHub Issues** - Solo críticos/altos, máximo 10, sin subtareas

## NOTAS IMPORTANTES - DÍA 1

- **ENFÓCATE SOLO EN FRONTEND**: src/app, src/features, src/components, src/hooks, src/lib, src/utils, public
- Si encuentras más de 40 problemas frontend, prioriza los 30 más críticos para crear tareas
- Agrupa problemas muy similares en una sola tarea con múltiples subtareas
- Para bugs que afectan UX directamente, marca con prioridad ALTA en Asana
- Considera móvil first - problemas en mobile tienen mayor prioridad
- **Tag todas las tareas con**: `[FRONTEND]` + categoría específica

**Recuerda**: Este es el DÍA 1 de 3. Mañana sábado se analizarán TESTS y el domingo la ESTRUCTURA general.

Empieza el análisis de frontend ahora y crea las tareas en Asana.
