const { defineConfig } = require('cypress');

module.exports = defineConfig({
    e2e: {
        // URL base de la app React (npm start)
        baseUrl: 'http://localhost:3000',

        // Carpeta de specs E2E
        specPattern: 'cypress/integration/**/*.spec.{js,jsx,ts,tsx}',

        // Carpeta de soporte
        supportFile: 'cypress/support/e2e.js',

        // Vídeo y capturas útiles para CI/CD
        video: true,
        screenshotOnRunFailure: true,

        // Timeouts razonables para Kanban con datos reales
        defaultCommandTimeout: 8000,
        requestTimeout: 10000,
        responseTimeout: 15000,

        // Variables de entorno disponibles en los tests
        env: {
            API_URL: 'http://localhost:3010',
            POSITION_ID: 1,
        },

        setupNodeEvents(on, config) {
            // Aquí se pueden agregar tasks personalizados (ej. db seed/reset)
            // on('task', { ... });
            return config;
        },
    },
});
