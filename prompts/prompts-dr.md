# Prompts – Ejercicio 12: QA Automation con Cypress

**Autor:** Daniel Ramírez (DR)
**Fecha:** 2026-02-24
**Proyecto:** AI4Devs-qa-202510 – LTI Talent Tracking System

---

## Prompt utilizado para generar `cypress/integration/position.spec.js`

### ROL:
Ingeniero de Software Senior & Experto en QA Automation (Cypress).

### OBJETIVO:
Generar un conjunto de pruebas E2E robustas en el archivo `cypress/integration/position.spec.js`, basándose en las especificaciones funcionales de las capturas y la arquitectura técnica descrita en el `README.md` del proyecto.

### REQUERIMIENTOS FUNCIONALES:
* **Análisis de Contexto:** Leer y comprender el `README.md` para identificar variables de entorno, scripts de inicio y la estructura de carpetas del frontend.
* **Validación de UI (Carga):** Verificar que el título de la posición y las columnas de las fases de contratación se rendericen según los datos esperados.
* **Prueba de Reglas de Negocio:** Validar que cada candidato aparezca inicialmente en la columna que corresponde a su fase actual en la base de datos.
* **Interacción Drag and Drop:** Simular el arrastre de una tarjeta de candidato entre columnas.
* **Validación de Integración (API):** Interceptar la petición `PUT /candidate/:id` para confirmar que el backend recibe el cambio de fase correctamente.

### REQUERIMIENTOS TÉCNICOS:
* **Tecnología:** Cypress (JavaScript/TypeScript).
* **Comandos:** Uso de `cy.intercept()` para el manejo de red y `cy.get()` con selectores semánticos o de prueba.
* **Instalación:** Asegurar que `npm install cypress --save-dev` sea parte del flujo si no existe la dependencia.
* **Ejecución:** Preparar el código para ser lanzado con `npx cypress open`.
* **Clean Code:** Uso de Page Object Model (opcional) o comandos personalizados para mantener el código legible y mantenible.

### INSTRUCCIONES DE SALIDA (Chain of Thought):
1. **Fase de Ingesta:** El LLM debe solicitar o simular la lectura del `README.md` para entender cómo levantar el proyecto y qué endpoints utiliza.
2. **Setup de Prueba:** Configurar el bloque `describe` para la interfaz "position".
3. **Escenario 1 (Carga):** Implementar las aserciones de visibilidad de componentes (título, columnas, tarjetas).
4. **Escenario 2 (Movimiento):** Programar la lógica de Drag and Drop, asegurando que el elemento cambie de contenedor en el DOM.
5. **Validación de Efectos Secundarios:** Añadir un listener de red para validar que la base de datos se actualizaría mediante el endpoint PUT.
6. **Resultado:** Devolver el código completo del archivo `.spec.js`.

---

## Archivos generados por este prompt

| Archivo | Descripción |
|---|---|
| `frontend/cypress/integration/position.spec.js` | Suite principal con 6 escenarios E2E |
| `frontend/cypress.config.js` | Configuración de Cypress (baseUrl, timeouts, env) |
| `frontend/cypress/support/e2e.js` | Soporte global (manejo de errores de ResizeObserver) |
| `frontend/cypress/support/commands.js` | Comandos personalizados: `dragTo`, `getColumnByName`, `getCandidateCard`, `getByTestId` |
| `frontend/cypress/fixtures/interviewFlow.json` | Mock del flujo de entrevista (seed data) |
| `frontend/cypress/fixtures/candidates.json` | Mock de candidatos para Position 1 |

---

## Escenarios de prueba implementados

| # | Nombre | Objetivo |
|---|---|---|
| 1 | Carga de la interfaz | Título, columnas, botón de navegación, número de tarjetas |
| 2 | Reglas de negocio | Candidatos en su fase inicial correcta según el seed |
| 3 | Drag & Drop | Mover tarjeta de candidato entre columnas del Kanban |
| 4 | Validación de API | Interceptar `PUT /candidates/:id` y verificar payload |
| 5 | Contrato del API | Body del PUT contiene `applicationId` y `currentInterviewStep` como number |
| 6 | Resiliencia a errores | App no crashea ante un 500 del backend |

---

## Cómo ejecutar

```bash
# Instalar dependencias (incluye Cypress)
cd frontend
npm install

# Abrir Cypress en modo interactivo (GUI)
npm run cy:open

# Ejecutar en modo headless (CI/CD)
npm run cy:run
```
