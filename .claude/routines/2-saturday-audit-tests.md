---
name: Auditoría Tests - Día 2 de 3
description: Análisis exhaustivo de cobertura de tests, calidad de tests y estrategia de testing
enabled: true
schedule: '0 16 * * 6' # Sábado a las 4 PM
---

# Auditoría de Tests y Cobertura - Día 2 de 3

**PARTE 2 DE 3** - Este es el análisis de TESTING del fin de semana. Enfócate EXCLUSIVAMENTE en tests, cobertura y calidad de testing.

Ejecuta un análisis profundo de la estrategia de testing y crea tareas detalladas en Asana.

## CONFIGURACIÓN DE ASANA

- **Workspace**: apdigroup
- **Proyecto**: NIDO
- **Sección destino**: Backlog
- **Responsable**: Alejandro Oramas (alejandro.oramas@apdigroup.com o buscar por nombre en el workspace)

> **Nota**: Si el proyecto NIDO aún no existe en Asana, omite los pasos de Asana y crea únicamente GitHub Issues (Paso 5) y el informe markdown.

## PASO 1: ANÁLISIS EXHAUSTIVO DE TESTS

Analiza TODA la cobertura de tests del proyecto:

### A. INVENTARIO DE TESTS EXISTENTES

Primero, identifica qué tests YA existen:

- **Unit Tests**: Archivos .test.js, .spec.js, **tests**/
- **Integration Tests**: Tests de flujos completos
- **E2E Tests**: Tests end-to-end (Cypress, Playwright, Puppeteer)
- **Visual Regression Tests**: Storybook, Chromatic, Percy
- **Performance Tests**: Lighthouse, Web Vitals

Documenta:

- Total de archivos de test
- Total de test cases
- Herramientas usadas (Jest, Vitest, Testing Library, etc.)
- Configuración actual de coverage

### B. COMPONENTES SIN TESTS

Identifica TODOS los componentes React sin ningún test:

- **Componentes Críticos sin Tests**:
    - Páginas principales (Home, Dashboard, Profile, etc.)
    - Componentes de autenticación (Login, Register, ResetPassword)
    - Formularios complejos
    - Componentes con lógica de negocio
    - Componentes que manejan pagos o datos sensibles
    - Wizards o multi-step forms
    - Tablas con ordenamiento/filtrado
    - Modals con validaciones

- **Componentes UI sin Tests**:
    - Buttons, Cards, Badges (si tienen lógica)
    - Inputs personalizados
    - Dropdowns, Selects, Autocomplete
    - Date/Time Pickers
    - File Uploaders
    - Navigation components (Navbar, Sidebar, Breadcrumbs)

- **Layouts sin Tests**:
    - Layout principal
    - Layouts específicos (DashboardLayout, AuthLayout)
    - Error boundaries
    - Suspense boundaries

### C. HOOKS PERSONALIZADOS SIN TESTS

- **Custom Hooks Críticos**:
    - useAuth, useUser
    - useForm, useValidation
    - useFetch, useApi, useQuery mutations
    - useLocalStorage, useSessionStorage
    - useDebounce, useThrottle
    - useIntersectionObserver, useMediaQuery
    - usePermissions, useRoles

Lista cada hook personalizado y si tiene tests que cubran:

- ✅ Happy path (caso de éxito)
- ✅ Error handling
- ✅ Edge cases (valores null, undefined, vacíos)
- ✅ Cleanup (unmount, dependency changes)

### D. UTILIDADES Y HELPERS SIN TESTS

- **Funciones Pure**:
    - Formatters (dates, currency, numbers)
    - Validators (email, phone, credit card)
    - Parsers (URL params, JSON, CSV)
    - Transformers (API response mappers)
    - Calculators (totals, discounts, taxes)
    - Sorters y Filters

- **Constantes y Configs**:
    - Regex patterns sin validar
    - Configuraciones complejas
    - Feature flags logic
    - Route definitions con guards

### E. CALIDAD DE TESTS EXISTENTES

Para los tests que SÍ existen, evalúa su calidad:

- **Tests Débiles o Inútiles**:
    - Tests que solo verifican "renders without crashing"
    - Snapshots sin valor semántico (snapshot de HTML completo)
    - Tests que mockean todo y no prueban nada real
    - Assertions con toBeInTheDocument() sin validar comportamiento
    - Tests que dependen de implementación interna
    - Tests que pasan aunque el feature esté roto

- **Tests sin Edge Cases**:
    - Solo prueban happy path
    - No prueban estados de error
    - No prueban loading states
    - No prueban casos límite (listas vacías, strings largos, números negativos)
    - No prueban validaciones (inputs inválidos)
    - No prueban race conditions
    - No prueban cleanup de side effects

- **Tests Frágiles**:
    - Tests que fallan por cambios menores de CSS
    - Tests con waitFor sin timeout adecuado
    - Tests con sleeps/delays hardcodeados
    - Tests que dependen de orden de ejecución
    - Tests que dependen de datos de otros tests
    - Tests con selectores frágiles (por clase CSS en vez de role/testid)

- **Tests Lentos**:
    - Tests E2E que deberían ser unit tests
    - Tests con renders completos innecesarios
    - Tests sin mocks de APIs externas
    - Tests que cargan todo el bundle
    - Tests con beforeEach pesado

### F. COBERTURA DE CÓDIGO

Ejecuta herramientas de coverage si están configuradas (Jest coverage, Istanbul):

- **Archivos con 0% Coverage**:
    - Lista completa de archivos nunca ejecutados en tests
    - Prioriza por criticidad (auth > UI generic)

- **Archivos con Coverage Bajo (<50%)**:
    - Identifica qué líneas NO están cubiertas
    - Son error paths? Edge cases? Feature completa sin tests?

- **Funciones Específicas sin Ejecutar**:
    - Funciones exportadas nunca llamadas en tests
    - Branches if/else no cubiertos
    - Try-catch sin tests que generen el catch

- **Coverage por Tipo**:
    - Line coverage: X%
    - Branch coverage: X%
    - Function coverage: X%
    - Statement coverage: X%

### G. INTEGRACIÓN Y E2E

- **Flujos Críticos sin Tests E2E**:
    - Registro de usuario completo
    - Login y autenticación
    - Flujo de compra/checkout
    - Creación de entidades principales
    - Edición de perfil
    - Cambio de contraseña
    - Reset de password
    - Carga de archivos
    - Exportación de datos
    - Filtros y búsquedas complejas

- **Integraciones sin Tests**:
    - API calls no mockeadas en integration tests
    - Manejo de respuestas 401, 403, 500
    - Rate limiting
    - Refresh token flow
    - WebSockets/Real-time features
    - Third-party integrations (Stripe, Auth0, etc.)

### H. ACCESIBILIDAD EN TESTS

- **Tests a11y Faltantes**:
    - Tests con jest-axe para verificar WCAG
    - Tests de navegación por teclado (Tab, Enter, Escape)
    - Tests de screen reader (roles, aria-labels)
    - Tests de focus management en modals
    - Tests de formularios solo con teclado

### I. VISUAL REGRESSION

- **Componentes sin Visual Tests**:
    - Design system components sin Storybook
    - Estados interactivos sin captura (hover, focus, active, disabled)
    - Responsive breakpoints sin screenshots
    - Dark mode sin tests visuales
    - Componentes complejos sin visual regression

### J. PERFORMANCE TESTING

- **Métricas sin Monitoreo**:
    - Tiempo de carga inicial (FCP, LCP)
    - Time to Interactive (TTI)
    - Largest Contentful Paint
    - Cumulative Layout Shift
    - Bundle size por ruta
    - Memory leaks en long-running pages

## PASO 2: PRIORIZACIÓN DE TESTS

Clasifica cada falta de test con:

- **Severidad**:
    - **Crítico**: Autenticación, pagos, data loss, seguridad
    - **Alto**: Features principales, formularios complejos, cálculos
    - **Medio**: UI components con lógica, validaciones
    - **Bajo**: Componentes puramente presentacionales

- **Impacto de Bug Potencial**:
    - Usuario no puede completar tarea principal
    - Pérdida de datos
    - Exposición de información sensible
    - Mala experiencia pero funciona
    - Puramente estético

- **Esfuerzo para Crear Tests**:
    - 30min: Función pura, utilidad simple
    - 1-2h: Componente simple, hook básico
    - 3-4h: Componente complejo con mocks
    - 1 día: Flujo E2E completo
    - 2-3 días: Reestructurar código para ser testeable

## PASO 3: CREACIÓN DE TAREAS EN ASANA

Para CADA área sin tests o con tests deficientes, crea una tarea en Asana:

### Estructura de la Tarea:

**Nombre de la tarea**: [TESTS] Descripción específica
Ejemplos:

- [TESTS] Agregar tests unitarios a componente LoginForm
- [TESTS] Completar cobertura de hook useAuth (edge cases)
- [TESTS] Tests E2E para flujo de checkout completo
- [TESTS] Mejorar calidad de tests en UserProfile (solo snapshot actual)
- [TESTS] Agregar tests de accesibilidad a componentes del design system

**Descripción de la tarea** (usar formato Markdown):

```
## 📍 Componente/Módulo
Archivo: `src/components/LoginForm.jsx`
Tipo: Componente React con lógica de autenticación

## 🔍 Estado Actual
- ❌ Sin ningún test unitario
- ❌ Sin tests de integración con API
- ❌ Sin tests de validación de formulario
- ❌ Sin tests de manejo de errores

## 💥 Riesgo
Sin tests, cambios futuros pueden romper autenticación sin detectarlo hasta producción.
Este es un componente CRÍTICO que requiere cobertura completa.

## ✅ Tests a Crear

### Unit Tests (Jest + Testing Library)
1. **Rendering básico**
   - Renderiza todos los campos (email, password)
   - Muestra botón de submit
   - Labels asociados correctamente

2. **Validación**
   - Email inválido muestra error
   - Password corto muestra error
   - Ambos campos requeridos

3. **Interacción**
   - Submit con datos válidos llama onSubmit
   - Submit disabled durante loading
   - Enter key ejecuta submit

4. **Estados**
   - Muestra loading spinner durante auth
   - Muestra error de autenticación
   - Deshabilita campos durante loading

5. **Edge Cases**
   - Múltiples submits rápidos (debounce)
   - Network error handling
   - Session timeout

### Integration Tests
- Mock API call exitoso → redirección
- Mock API call fallido → mensaje de error
- Token guardado en localStorage

## 📚 Recursos
- Testing Library React: https://testing-library.com/react
- Jest Mock Functions: https://jestjs.io/docs/mock-functions
- Testing Best Practices: https://kentcdodds.com/blog/common-mistakes-with-react-testing-library

## 🎯 Criterios de Aceptación
- [ ] Coverage del componente ≥ 80%
- [ ] Todos los user flows cubiertos
- [ ] Edge cases principales testeados
- [ ] Tests corren en < 2 segundos
- [ ] Tests pasan en CI/CD
```

**Campos de la tarea**:

- Proyecto: NIDO
- Sección: Backlog
- Asignado a: Alejandro Oramas
- Prioridad: (según severidad: Alta para Crítico, Media para Alto, Baja para Medio/Bajo)
- Fecha de inicio: Próximo lunes (calcular fecha)
- Fecha de vencimiento: Según esfuerzo estimado

**Subtareas** (ejemplo para tests):

- Configurar archivo de test y imports (15min)
- Escribir tests de rendering y validación (1h)
- Escribir tests de interacción (1h)
- Escribir tests de edge cases (1h)
- Verificar coverage > 80% (30min)
- Code review y ajustes (30min)

### Tipos de Tareas de Testing:

1. **[TESTS] - Unit**: Tests unitarios de componentes/funciones
2. **[TESTS] - Integration**: Tests de integración con APIs/state
3. **[TESTS] - E2E**: Tests end-to-end de flujos completos
4. **[TESTS] - A11y**: Tests de accesibilidad
5. **[TESTS] - Visual**: Visual regression tests
6. **[TESTS] - Performance**: Tests de performance/load
7. **[TESTS] - Quality**: Mejorar tests existentes deficientes

## PASO 4: INFORME EJECUTIVO - DÍA 2 TESTS

Después de crear todas las tareas, genera un informe markdown y guárdalo en `.claude/routines/reports/audit-tests-YYYY-MM-DD.md` con:

### Resumen Ejecutivo - Tests (Día 2 de 3)

**Fecha de Auditoría**: [Fecha]
**Área Analizada**: Tests, Cobertura y Estrategia de Testing
**Total de Issues Encontrados**: X

#### Cobertura Actual

- **Line Coverage**: X%
- **Branch Coverage**: X%
- **Function Coverage**: X%
- **Statement Coverage**: X%

#### Distribución por Tipo de Tests Faltantes

- 🧪 Unit Tests: X tareas (Y componentes sin tests)
- 🔗 Integration Tests: X tareas
- 🎭 E2E Tests: X tareas (flujos críticos)
- ♿ A11y Tests: X tareas
- 👁️ Visual Regression: X tareas
- ⚡ Performance Tests: X tareas
- 📊 Tests de Baja Calidad: X tareas

#### Archivos Completamente sin Tests

- Total: X archivos (Y% del proyecto)
- Críticos: X archivos (auth, payments, core features)
- High Priority: X archivos (main features)
- Medium/Low: X archivos

#### Top 10 Prioridades de Testing

1. [Componente/Módulo más crítico sin tests - link a Asana]
2. [Segundo más crítico]
3. ...

#### Métricas de Calidad de Tests Existentes

- Tests totales: X
- Tests útiles: X (Y%)
- Tests débiles/inútiles: X
- Tests frágiles: X
- Tiempo promedio de ejecución: X segundos

#### Comparación con Estándares

- Coverage objetivo: 80%
- Coverage actual: X%
- Gap: X puntos porcentuales
- Tests críticos faltantes: X

#### Plan de Acción Sugerido

**Sprint Actual (Crítico)**:

1. Tests para autenticación
2. Tests para flujo de pagos
3. Tests para features con bugs recurrentes

**Próximo Sprint (Alto)**:

1. Tests para componentes principales
2. Integration tests de APIs críticas
3. Tests E2E de happy paths

**Backlog (Medio/Bajo)**:

1. Tests de componentes UI genéricos
2. Visual regression tests
3. Mejorar tests existentes

#### Recomendaciones Estratégicas

1. Implementar pre-commit hook que rechace PRs sin tests
2. Configurar coverage threshold mínimo en CI (60% inicial)
3. Agregar tests a Definition of Done
4. Crear templates de tests para componentes comunes
5. Capacitación en Testing Best Practices para el equipo

#### Enlaces Útiles

- [Ver todas las tareas de tests en Asana](link al proyecto)
- [Coverage Report](link si existe)
- [Test Documentation](link a docs internas)

---

**Nota**: Este es el reporte del DÍA 2 de 3. Ayer se analizó Frontend. Mañana domingo se analizará Estructura y Arquitectura.

## PASO 5: GITHUB ISSUES - CRÍTICOS Y ALTOS

Tras generar el informe, crea un GitHub Issue por cada hallazgo de severidad **Crítico** o **Alto**. Solo el issue principal — sin subtareas. Máximo 10 issues por ejecución (los de mayor impacto).

```bash
gh issue create \
  --repo alex-ohdz/nido \
  --title "[TESTS] Descripción breve del problema" \
  --body "## 📍 Ubicación
Archivo: \`src/...\` (o módulo sin cobertura)

## 🔍 Problema
Descripción clara del gap de testing detectado.

## 💥 Impacto
Riesgo de regresión o módulo crítico sin cobertura.

## ✅ Solución propuesta
Qué tests crear y dónde.

---
🤖 Detectado por auditoría automática tests $(date +%Y-%m-%d)" \
  --label "testing" \
  --assignee "@me"
```

---

## INSTRUCCIONES DE EJECUCIÓN

1. **Analiza coverage actual** - Ejecuta pnpm test -- --coverage si existe; si el proyecto aún no tiene testing configurado (Jest/Vitest/Playwright), el primer hallazgo CRÍTICO es configurar la infraestructura de testing
2. **Inventarío completo** - Lista TODOS los archivos .jsx/.tsx y verifica cuáles tienen .test/.spec
3. **Sé exhaustivo** - No omitas componentes pequeños si tienen lógica
4. **Prioriza criticidad** - Auth > Payments > Core Features > UI Components
5. **Agrupa inteligentemente** - Componentes similares pueden agruparse en una tarea
6. **Usa los tools de Asana** - Crea tareas con subtareas detalladas
7. **Sé realista con estimaciones** - Tests complejos toman tiempo
8. **Abre GitHub Issues** - Solo críticos/altos, máximo 10, sin subtareas

## NOTAS IMPORTANTES - DÍA 2

- **ENFÓCATE SOLO EN TESTING**: Análisis de tests, coverage, calidad de tests
- Si encuentras más de 40 elementos sin tests, prioriza los 25 más críticos
- Agrupa componentes similares (ej: "Agregar tests a todos los form inputs básicos")
- Tests críticos (auth, payments, data loss) son PRIORIDAD ALTA automáticamente
- **Tag todas las tareas con**: `[TESTS]` + tipo específico

**Recuerda**: Este es el DÍA 2 de 3. Ayer se analizó Frontend. Mañana domingo se analizará Estructura y Arquitectura.

Empieza el análisis de tests ahora y crea las tareas en Asana.
