// spec.md K4: seviye anlatıyı değiştirir.

describe('Kişiselleştirme', () => {
  it('Yeni başladım: ipucu kendiliğinden açık, geri sayım yok', () => {
    cy.startGame({ level: 0 });
    cy.contains('İpucu:').should('be.visible');
    cy.get('[data-testid=timer]').should('not.exist');
    cy.get('[data-testid=tutor-hint]').should('contain.text', 'İpucunu gizle');
  });

  it('Biraz deneyimim var: ipucu kapalı ama istenebilir, süre yok', () => {
    cy.startGame({ level: 1 });
    cy.get('[data-testid=timer]').should('not.exist');
    cy.contains('İpucu:').should('not.exist');
    cy.get('[data-testid=tutor-hint]').click();
    cy.contains('İpucu:').should('be.visible');
  });

  it('Deneyimliyim: 60 sn geri sayım, süre dolunca B uygulanır', () => {
    cy.clock();
    cy.startGame({ level: 2 });
    cy.get('[data-testid=timer]').should('contain.text', '60');
    cy.contains('İpucu:').should('not.exist');
    for (let i = 0; i < 61; i += 1) cy.tick(1000);
    cy.contains('Süre doldu').should('be.visible');
    cy.get('[data-testid=outcome-what]').should('be.visible');
    cy.get('[data-testid=option-b]').should('have.class', 'border-2');
    cy.get('[data-testid=continue-button]').should('not.be.disabled');
  });

  it('Rol kriz metnini değiştirir', () => {
    cy.visit('/');
    cy.get('[data-testid=profile-level-1]').click();
    cy.get('[data-testid=profile-role-1]').click();
    cy.get('[data-testid=profile-goal-0]').click();
    cy.get('[data-testid=start-button]').click();
    cy.get('[data-testid=crisis-text]').invoke('text').as('devops', { type: 'static' });
    cy.visit('/');
    cy.get('[data-testid=profile-level-1]').click();
    cy.get('[data-testid=profile-role-0]').click();
    cy.get('[data-testid=profile-goal-0]').click();
    cy.get('[data-testid=start-button]').click();
    cy.get('@devops').then((devops) => {
      cy.get('[data-testid=crisis-text]').invoke('text').should('not.eq', devops);
    });
  });
});
