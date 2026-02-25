// cypress/support/e2e.js
// Archivo de soporte central de Cypress E2E.
// Se ejecuta automáticamente antes de cada archivo de spec.

// ─── Importar comandos personalizados ─────────────────────────
import './commands';

// ─── Configuración global ─────────────────────────────────────
// Suprimir errores de React relacionados con "ResizeObserver loop limit exceeded"
// que aparecen en react-beautiful-dnd y no son errores reales de test.
Cypress.on('uncaught:exception', (err) => {
    if (
        err.message.includes('ResizeObserver loop') ||
        err.message.includes('ResizeObserver loop limit exceeded')
    ) {
        return false; // previene que Cypress falle el test por este error
    }
    // Para cualquier otro error sin catchear, dejar que Cypress lo maneje
});
