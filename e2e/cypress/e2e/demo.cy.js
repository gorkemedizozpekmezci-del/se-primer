// 60 saniyelik demo kaydı: bir oyunu insan hızında baştan sona oynar (cypress/videos/demo.cy.ts.mp4).

const pause = (ms = 2500) => cy.wait(ms);

describe('Demo (60 sn)', () => {
  it('Yeni başlayan oyuncu, tutor ile konuşur ve iyi sona ulaşır', () => {
    cy.visit('/');
    pause();
    cy.get('[data-testid=profile-level-0]').click();
    pause(1500);
    cy.get('[data-testid=profile-role-0]').click();
    pause(1500);
    cy.get('[data-testid=profile-goal-2]').click();
    pause(1500);
    cy.get('[data-testid=start-button]').click();
    pause(4000);
    cy.get('[data-testid=begin-button]').click();
    pause(3000);
    cy.contains('İpucu:').scrollIntoView();
    pause(3000);
    cy.get('[data-testid=tutor-input]').scrollIntoView().type('Geri dönersem veri kaybı olur mu?', { delay: 60 });
    cy.get('[data-testid=tutor-send]').click();
    cy.get('[data-testid=tutor-reply]', { timeout: 20000 }).should('contain.text', '?');
    pause(3500);
    cy.get('[data-testid=option-a]').scrollIntoView().click();
    cy.get('[data-testid=outcome-why]').scrollIntoView();
    pause(4000);
    cy.get('[data-testid=continue-button]').click();
    pause(2500);
    cy.get('[data-testid=option-a]').scrollIntoView().click();
    cy.get('[data-testid=outcome-what]').scrollIntoView();
    pause(3500);
    cy.get('[data-testid=continue-button]').click();
    pause(2500);
    cy.get('[data-testid=option-a]').scrollIntoView().click();
    cy.get('[data-testid=outcome-why]').scrollIntoView();
    pause(3500);
    cy.get('[data-testid=continue-button]').click();
    cy.get('[data-testid=ending-title]').should('contain.text', 'İyi son');
    pause(4000);
    cy.get('[data-testid=ending-timeline]').scrollIntoView();
    pause(6000);
    cy.contains('Bu oyundan çıkan ders').scrollIntoView();
    pause(5000);
  });
});
