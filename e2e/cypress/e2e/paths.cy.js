// spec.md K1, K2, K3: 2 × 2 × 2 = 8 yolun hepsi. Son yalnızca Karar 3'e bağlı,
// zaman çizelgesindeki saat Karar 1 ve 2'ye bağlı (spec.md §3 tablo).

const RESTORE = { AA: '08:25', AB: '08:20', BA: '08:40', BB: '08:55' };

describe('Tüm oyun yolları', () => {
  ['A', 'B'].forEach((k1) => {
    ['A', 'B'].forEach((k2) => {
      ['A', 'B'].forEach((k3) => {
        it(`K1=${k1} K2=${k2} K3=${k3} → ${k3 === 'A' ? 'İyi son' : 'Kötü son'}, ${RESTORE[k1 + k2]}`, () => {
          cy.startGame();
          cy.playPath(k1, k2, k3);

          if (k3 === 'A') {
            cy.get('[data-testid=ending-title]')
              .should('contain.text', 'İyi son')
              .and('contain.text', 'veri güvende');
          } else {
            cy.get('[data-testid=ending-title]')
              .should('contain.text', 'Kötü son')
              .and('contain.text', 'KVKK ihlali');
          }
          cy.get('[data-testid=ending-timeline]').should('contain.text', RESTORE[k1 + k2]);
        });
      });
    });
  });

  it('Yeniden oyna giriş ekranına döner', () => {
    cy.startGame();
    cy.playPath('A', 'A', 'A');
    cy.get('[data-testid=replay-button]').click();
    cy.get('[data-testid=start-button]').should('exist');
  });
});
