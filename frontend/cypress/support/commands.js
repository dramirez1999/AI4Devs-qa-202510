// cypress/support/commands.js
// Comandos personalizados de Cypress para el proyecto LTI QA.
// ────────────────────────────────────────────────────────────────────────────

/**
 * cy.dragTo(targetSelector)
 * Simulación de Drag and Drop compatible con react-beautiful-dnd.
 *
 * Uso:
 *   cy.get('.source-card').dragTo('.target-column .card-body');
 *
 * react-beautiful-dnd es sensible a la secuencia de eventos del puntero.
 * Este comando dispara mousedown → mousemove (activación) → mousemove (destino) → mouseup.
 */
Cypress.Commands.add('dragTo', { prevSubject: 'element' }, (subject, targetSelector) => {
    const DRAG_ACTIVATION_THRESHOLD = 5; // px necesarios para activar el drag

    cy.wrap(subject).then(($source) => {
        const sourceRect = $source[0].getBoundingClientRect();
        const sourceX = sourceRect.left + sourceRect.width / 2;
        const sourceY = sourceRect.top + sourceRect.height / 2;

        cy.get(targetSelector).then(($target) => {
            const targetRect = $target[0].getBoundingClientRect();
            const targetX = targetRect.left + targetRect.width / 2;
            const targetY = targetRect.top + targetRect.height / 2;

            // Secuencia de eventos
            cy.wrap($source)
                .trigger('mousedown', { clientX: sourceX, clientY: sourceY, which: 1, force: true })
                .trigger('mousemove', {
                    clientX: sourceX + DRAG_ACTIVATION_THRESHOLD,
                    clientY: sourceY,
                    force: true,
                });

            cy.get(targetSelector)
                .trigger('mousemove', { clientX: targetX, clientY: targetY, force: true })
                .trigger('mouseup', { clientX: targetX, clientY: targetY, force: true });
        });
    });
});

/**
 * cy.getByTestId(testId)
 * Acceso semántico a elementos con atributo data-testid.
 *
 * Uso:
 *   cy.getByTestId('candidate-card-1').should('be.visible');
 */
Cypress.Commands.add('getByTestId', (testId) => {
    return cy.get(`[data-testid="${testId}"]`);
});

/**
 * cy.getColumnByName(columnName)
 * Accede al contenedor `.card` de una columna de fase por su nombre de encabezado.
 *
 * Uso:
 *   cy.getColumnByName('Technical Interview').find('.card-title').should('contain', 'John Doe');
 */
Cypress.Commands.add('getColumnByName', (columnName) => {
    return cy.contains('.card-header', columnName).parents('.card.mb-4');
});

/**
 * cy.getCandidateCard(candidateName)
 * Obtiene la tarjeta (.card.mb-2) de un candidato dado su nombre completo.
 *
 * Uso:
 *   cy.getCandidateCard('Carlos García').should('be.visible');
 */
Cypress.Commands.add('getCandidateCard', (candidateName) => {
    return cy.contains('.card-title', candidateName).parents('.card.mb-2');
});
