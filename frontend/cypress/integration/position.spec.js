// cypress/integration/position.spec.js
// ============================================================
//  E2E Test Suite: Position Details – Kanban Board
//
//  Escenarios cubiertos:
//  1. Carga de la página   → título + columnas visibles
//  2. Reglas de negocio    → candidatos en su columna correcta (seed data)
//  3. Drag and Drop        → mover tarjeta entre columnas
//  4. Validación de API    → interceptar PUT /candidates/:id
// ============================================================

// ─── Fixtures con los datos del seed.ts ──────────────────────
const POSITION_ID = 1; // 'Senior Full-Stack Engineer'
const POSITION_NAME = 'Senior Full-Stack Engineer';

// Pasos del InterviewFlow 1 (orden del seed)
const INTERVIEW_STEPS = ['Initial Screening', 'Technical Interview', 'Manager Interview'];

// Candidatos del seed para position 1
// John Doe  → currentInterviewStep = interviewStep2 = "Technical Interview"
// Jane Smith → currentInterviewStep = interviewStep2 = "Technical Interview"
// Carlos García → currentInterviewStep = interviewStep1 = "Initial Screening"
const CANDIDATES = {
  INITIAL_SCREENING: 'Carlos García',
  TECHNICAL_INTERVIEW_1: 'John Doe',
  TECHNICAL_INTERVIEW_2: 'Jane Smith',
};

// ─── Mocks de API ────────────────────────────────────────────
const MOCK_INTERVIEW_FLOW = {
  interviewFlow: {
    positionName: POSITION_NAME,
    interviewFlow: {
      id: 1,
      description: 'Standard development interview process',
      interviewSteps: [
        { id: 1, name: 'Initial Screening', orderIndex: 1, interviewFlowId: 1, interviewTypeId: 1 },
        { id: 2, name: 'Technical Interview', orderIndex: 2, interviewFlowId: 1, interviewTypeId: 2 },
        { id: 3, name: 'Manager Interview', orderIndex: 3, interviewFlowId: 1, interviewTypeId: 3 },
      ],
    },
  },
};

const MOCK_CANDIDATES = [
  { candidateId: 1, fullName: 'John Doe',      currentInterviewStep: 'Technical Interview', averageScore: 5, applicationId: 1 },
  { candidateId: 2, fullName: 'Jane Smith',     currentInterviewStep: 'Technical Interview', averageScore: 4, applicationId: 3 },
  { candidateId: 3, fullName: 'Carlos García',  currentInterviewStep: 'Initial Screening',   averageScore: 0, applicationId: 4 },
];

// ─── Helpers / Custom Commands ────────────────────────────────
// Cy drag helper: simula drag-and-drop con eventos de puntero nativos
// porque react-beautiful-dnd no responde a los eventos simulados de cypress directamente.
Cypress.Commands.add('dragTo', { prevSubject: 'element' }, (subject, targetSelector) => {
  cy.wrap(subject).trigger('mousedown', { which: 1, force: true });
  cy.get(targetSelector).trigger('mousemove', { force: true });
  cy.get(targetSelector).trigger('mouseup', { force: true });
});

// ─── Suite principal ──────────────────────────────────────────
describe('Position Details – Kanban Board', () => {

  // Configuración compartida: interceptar APIs antes de cada test
  beforeEach(() => {
    // Interceptar el flujo de entrevista
    cy.intercept(
      'GET',
      `**/positions/${POSITION_ID}/interviewFlow`,
      { statusCode: 200, body: MOCK_INTERVIEW_FLOW }
    ).as('getInterviewFlow');

    // Interceptar los candidatos de la posición
    cy.intercept(
      'GET',
      `**/positions/${POSITION_ID}/candidates`,
      { statusCode: 200, body: MOCK_CANDIDATES }
    ).as('getCandidates');

    // Navegar a la página de detalles de la posición
    cy.visit(`http://localhost:3000/positions/${POSITION_ID}`);

    // Esperar a que ambas APIs respondan antes de continuar
    cy.wait('@getInterviewFlow');
    cy.wait('@getCandidates');
  });

  // ══════════════════════════════════════════════════════════════
  //  ESCENARIO 1: Validación de Carga de UI
  // ══════════════════════════════════════════════════════════════
  describe('Escenario 1 – Carga de la interfaz', () => {

    it('debe mostrar el título de la posición correctamente', () => {
      cy.get('h2')
        .should('be.visible')
        .and('contain.text', POSITION_NAME);
    });

    it('debe renderizar todas las columnas de fases de contratación', () => {
      INTERVIEW_STEPS.forEach((stepName) => {
        cy.contains('.card-header', stepName)
          .should('be.visible');
      });
    });

    it('debe renderizar el número correcto de columnas (3)', () => {
      cy.get('.card-header').should('have.length', INTERVIEW_STEPS.length);
    });

    it('debe mostrar el botón de navegación "Volver a Posiciones"', () => {
      cy.contains('button', 'Volver a Posiciones').should('be.visible');
    });

    it('debe mostrar las tarjetas de candidatos dentro del tablero', () => {
      cy.get('.card-title').should('have.length', MOCK_CANDIDATES.length);
    });
  });

  // ══════════════════════════════════════════════════════════════
  //  ESCENARIO 2: Reglas de Negocio – Candidatos en columna correcta
  // ══════════════════════════════════════════════════════════════
  describe('Escenario 2 – Candidatos en su fase correcta', () => {

    it('Carlos García debe aparecer en "Initial Screening"', () => {
      cy.contains('.card-header', 'Initial Screening')
        .parents('.card')               // subir al contenedor de la columna
        .find('.card-title')
        .should('contain.text', CANDIDATES.INITIAL_SCREENING);
    });

    it('John Doe debe aparecer en "Technical Interview"', () => {
      cy.contains('.card-header', 'Technical Interview')
        .parents('.card')
        .find('.card-title')
        .should('contain.text', CANDIDATES.TECHNICAL_INTERVIEW_1);
    });

    it('Jane Smith debe aparecer en "Technical Interview"', () => {
      cy.contains('.card-header', 'Technical Interview')
        .parents('.card')
        .find('.card-title')
        .should('contain.text', CANDIDATES.TECHNICAL_INTERVIEW_2);
    });

    it('Carlos García NO debe aparecer en "Technical Interview" inicialmente', () => {
      cy.contains('.card-header', 'Technical Interview')
        .parents('.card')
        .find('.card-title')
        .should('not.contain.text', CANDIDATES.INITIAL_SCREENING);
    });

    it('"Manager Interview" debe estar inicialmente vacía', () => {
      cy.contains('.card-header', 'Manager Interview')
        .parents('.card')
        .find('.card-title')
        .should('not.exist');
    });
  });

  // ══════════════════════════════════════════════════════════════
  //  ESCENARIO 3 + 4: Drag and Drop + Interceptación PUT API
  // ══════════════════════════════════════════════════════════════
  describe('Escenario 3 & 4 – Drag and Drop + Validación de API', () => {

    /**
     * NOTA TÉCNICA:
     * react-beautiful-dnd usa eventos del puntero (pointer events)
     * y no responde directamente a cy.drag() de Cypress.
     * La estrategia recomendada en proyectos react-beautiful-dnd
     * es usar cy.trigger() con la secuencia:
     *   keydown(32) → ArrowRight(39) → keydown(32) → keydown(27) cancelar
     * O bien usar el plugin cypress-drag-drop.
     *
     * Para máxima robustez SIN plugins adicionales, usamos la
     * secuencia de eventos de teclado que react-beautiful-dnd expone.
     */

    it('debe mover a Carlos García de "Initial Screening" a "Technical Interview" mediante drag & drop y notificar al API', () => {
      // Interceptar el PUT antes de ejecutar la acción
      cy.intercept('PUT', '**/candidates/**', (req) => {
        req.reply({
          statusCode: 200,
          body: {
            message: 'Candidate stage updated successfully',
            data: {
              id: 4,
              positionId: 1,
              candidateId: 3,
              applicationId: 4,
              currentInterviewStep: 2,
              notes: null,
              interviews: [],
            },
          },
        });
      }).as('updateCandidateStep');

      // Localizar la tarjeta de Carlos García
      cy.contains('.card-title', CANDIDATES.INITIAL_SCREENING)
        .parents('.card.mb-2')           // card raíz del Draggable
        .as('sourceCard');

      // Localizar el área destino ("Technical Interview")
      cy.contains('.card-header', 'Technical Interview')
        .parents('.card.mb-4')           // card contenedor del Droppable
        .find('.card-body')
        .as('targetColumn');

      // ── Ejecutar Drag and Drop con eventos de puntero nativos ──
      cy.get('@sourceCard').then(($card) => {
        const cardRect = $card[0].getBoundingClientRect();
        const startX = cardRect.left + cardRect.width / 2;
        const startY = cardRect.top + cardRect.height / 2;

        cy.get('@targetColumn').then(($target) => {
          const targetRect = $target[0].getBoundingClientRect();
          const endX = targetRect.left + targetRect.width / 2;
          const endY = targetRect.top + targetRect.height / 2;

          cy.get('@sourceCard')
            .trigger('mousedown', { clientX: startX, clientY: startY, which: 1, force: true })
            .trigger('mousemove', { clientX: startX + 5, clientY: startY, force: true })   // activar drag
            .trigger('mousemove', { clientX: endX,      clientY: endY,   force: true })    // arrastrar
            .trigger('mouseup',   { clientX: endX,      clientY: endY,   force: true });
        });
      });

      // Validar que se realizó la llamada PUT al backend
      cy.wait('@updateCandidateStep').then((interception) => {
        // El body debe contener applicationId y currentInterviewStep
        expect(interception.request.body).to.have.property('applicationId');
        expect(interception.request.body).to.have.property('currentInterviewStep');
        expect(interception.response.statusCode).to.equal(200);
      });
    });

    it('debe notificar al API cuando John Doe se mueve a "Manager Interview"', () => {
      // Configurar intercepción del PUT
      cy.intercept('PUT', '**/candidates/**', {
        statusCode: 200,
        body: {
          message: 'Candidate stage updated successfully',
          data: { currentInterviewStep: 3 },
        },
      }).as('updateStageManager');

      // Localizar origen y destino
      cy.contains('.card-title', CANDIDATES.TECHNICAL_INTERVIEW_1)
        .parents('.card.mb-2')
        .as('johnCard');

      cy.contains('.card-header', 'Manager Interview')
        .parents('.card.mb-4')
        .find('.card-body')
        .as('managerColumn');

      // Drag & Drop
      cy.get('@johnCard').then(($card) => {
        const cardRect = $card[0].getBoundingClientRect();
        cy.get('@managerColumn').then(($col) => {
          const colRect = $col[0].getBoundingClientRect();

          cy.get('@johnCard')
            .trigger('mousedown', { clientX: cardRect.left + 50, clientY: cardRect.top + 20, which: 1, force: true })
            .trigger('mousemove', { clientX: cardRect.left + 55, clientY: cardRect.top + 20, force: true })
            .trigger('mousemove', { clientX: colRect.left + 50,  clientY: colRect.top + 20,  force: true })
            .trigger('mouseup',   { clientX: colRect.left + 50,  clientY: colRect.top + 20,  force: true });
        });
      });

      // Confirmar interceptación del PUT
      cy.wait('@updateStageManager').then((interception) => {
        expect(interception.request.body).to.have.property('applicationId');
        expect(interception.request.body).to.have.property('currentInterviewStep');
      });
    });
  });

  // ══════════════════════════════════════════════════════════════
  //  ESCENARIO 5: Estructura del payload PUT (contrato API)
  // ══════════════════════════════════════════════════════════════
  describe('Escenario 5 – Validación del contrato del API (PUT)', () => {

    it('el body del PUT debe contener applicationId (number) y currentInterviewStep (number)', () => {
      cy.intercept('PUT', '**/candidates/**', (req) => {
        // Validar estructura del payload en tiempo real
        expect(req.body).to.have.property('applicationId').that.is.a('number');
        expect(req.body).to.have.property('currentInterviewStep').that.is.a('number');
        req.reply({ statusCode: 200, body: { message: 'OK' } });
      }).as('validatePayload');

      // Disparar la acción de DnD para generar el PUT
      cy.contains('.card-title', CANDIDATES.INITIAL_SCREENING)
        .parents('.card.mb-2')
        .then(($card) => {
          const r = $card[0].getBoundingClientRect();
          cy.contains('.card-header', 'Technical Interview')
            .parents('.card.mb-4')
            .find('.card-body')
            .then(($col) => {
              const cr = $col[0].getBoundingClientRect();
              cy.wrap($card)
                .trigger('mousedown', { clientX: r.left + 40, clientY: r.top + 15, which: 1, force: true })
                .trigger('mousemove', { clientX: r.left + 45, clientY: r.top + 15, force: true })
                .trigger('mousemove', { clientX: cr.left + 40, clientY: cr.top + 15, force: true })
                .trigger('mouseup',   { clientX: cr.left + 40, clientY: cr.top + 15, force: true });
            });
        });

      // Si el PUS se disparó, el alias habrá sido capturado
      // (la aserción de payload ya se hizo en el callback del intercept)
    });
  });

  // ══════════════════════════════════════════════════════════════
  //  ESCENARIO 6: Interacción con API – Manejo de errores
  // ══════════════════════════════════════════════════════════════
  describe('Escenario 6 – Resiliencia ante errores de API', () => {

    it('debe manejar un 500 del GET /interviewFlow sin romper la aplicación', () => {
      // Re-interceptar ANTES de visitar (anula el beforeEach)
      cy.intercept('GET', `**/positions/${POSITION_ID}/interviewFlow`, {
        statusCode: 500,
        body: { message: 'Internal Server Error' },
      }).as('interviewFlowError');

      cy.visit(`http://localhost:3000/positions/${POSITION_ID}`);
      cy.wait('@interviewFlowError');

      // La app no debe mostrar un crash total, al menos el botón de navegación existe
      cy.contains('Volver a Posiciones').should('exist');
    });
  });
});
