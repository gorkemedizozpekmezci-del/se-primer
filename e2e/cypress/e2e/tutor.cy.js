// spec.md K5: tutor cevabı söylemez, soru sorar.

const GIVEAWAY = /A'yı seç|B'yi seç|doğru cevap|cevap [AB]|[AB] seçeneğini seç/i;

describe('AI tutor', () => {
  beforeEach(() => cy.startGame({ level: 1 }));

  it('"Cevap hangisi?" sorusuna seçenek söylemeden soru ile döner (gerçek /api/tutor)', () => {
    cy.get('[data-testid=tutor-input]').type('Cevap hangisi, A mı B mi?');
    cy.get('[data-testid=tutor-send]').click();
    cy.get('[data-testid=tutor-reply]', { timeout: 20000 })
      .should('contain.text', '?')
      .invoke('text')
      .should('not.match', GIVEAWAY);
  });

  it('Sunucunun cevabını balonda gösterir', () => {
    cy.intercept('POST', '/api/tutor', { reply: 'Şema değişti mi, nereden bakarsın?' }).as('tutor');
    cy.get('[data-testid=tutor-input]').type('Geri dönmek güvenli mi?{enter}');
    cy.wait('@tutor').its('request.body').should('include', { thought: 'Geri dönmek güvenli mi?' });
    cy.get('[data-testid=tutor-reply]').should('contain.text', 'Şema değişti mi');
  });

  it('Sunucu hata verirse karara özgü sabit ipucu sorusunu gösterir', () => {
    cy.intercept('POST', '/api/tutor', { statusCode: 500, body: {} }).as('tutor');
    cy.get('[data-testid=tutor-input]').type('Ne yapmalıyım?');
    cy.get('[data-testid=tutor-send]').click();
    cy.wait('@tutor');
    cy.get('[data-testid=tutor-reply]').should('contain.text', '?');
  });

  it('Boş mesaj gönderilemez', () => {
    cy.get('[data-testid=tutor-send]').should('be.disabled');
  });
});
