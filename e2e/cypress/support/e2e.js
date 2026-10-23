// Oyunun girişini ve kararlarını tek satırda oynatan komutlar (spec.md §3–§5).

/** Giriş ekranında seviye, rol ve hedef seçer (0, 1 ya da 2) ve oyunu başlatır. */
Cypress.Commands.add('startGame', ({ level = 1, role = 0, goal = 2 } = {}) => {
  cy.visit('/');
  cy.get('[data-testid=start-button]').should('be.disabled');
  cy.get(`[data-testid=profile-level-${level}]`).click();
  cy.get(`[data-testid=profile-role-${role}]`).click();
  cy.get(`[data-testid=profile-goal-${goal}]`).click();
  cy.get('[data-testid=start-button]').should('not.be.disabled').click();
  cy.get('[data-testid=crisis-text]').should('contain.text', '08:00');
  cy.get('[data-testid=begin-button]').click();
});

/** Açık karar ekranında seçeneği işaretler, sonuç panellerini doğrular ve devam eder. */
Cypress.Commands.add('choose', (choice) => {
  cy.get('[data-testid=continue-button]').should('be.disabled');
  cy.get(`[data-testid=option-${choice.toLowerCase()}]`).click();
  cy.get('[data-testid=outcome-what]').should('be.visible').and('contain.text', 'Ne oldu?');
  cy.get('[data-testid=outcome-why]').should('be.visible').and('contain.text', 'Neden oldu?');
  cy.get('[data-testid=continue-button]').should('not.be.disabled').click();
});

/** Üç kararı sırayla verip son ekrana gelir. */
Cypress.Commands.add('playPath', (k1, k2, k3) => {
  cy.get('[data-testid=decision-title]').should('contain.text', 'Mimari');
  cy.choose(k1);
  cy.get('[data-testid=decision-title]').should('contain.text', 'Test');
  cy.choose(k2);
  cy.get('[data-testid=decision-title]').should('contain.text', 'KVKK');
  cy.choose(k3);
});
