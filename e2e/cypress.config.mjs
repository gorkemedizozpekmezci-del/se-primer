// Düz JS: proje TypeScript 7 kullanıyor, Cypress'in ts-node yükleyicisi onunla çalışmıyor.
import { defineConfig } from 'cypress';

export default defineConfig({
  e2e: {
    baseUrl: 'http://localhost:3000',
    specPattern: 'cypress/e2e/**/*.cy.js',
    supportFile: 'cypress/support/e2e.js',
    viewportWidth: 390,
    viewportHeight: 844,
    defaultCommandTimeout: 8000,
  },
  video: true,
  videoCompression: 32,
  screenshotOnRunFailure: true,
});
