// spec.md §8 · v2 uyumlanan model: diferansiyel test (K8) ve uyum davranışı (K6, K7).

const TOL = 1e-4;

describe('v2 · Diferansiyel test (Python oracle ↔ tarayıcı onnxruntime-web)', () => {
  it('K8 · 5 referans girdide |p_uygulama − p_python| < 1e-4', () => {
    // Beklenen değerler doğrudan Python'un yazdığı dosyadan okunur (sayfadaki kopyadan değil).
    cy.readFile('../tests/parite.json').then((oracle) => {
      expect(oracle.tolerance).to.eq(TOL);
      cy.visit('/?parite');
      cy.get('[data-cy=parite-ozet]', { timeout: 20000 }).should('contain.text', '5/5');
      cy.get('[data-cy=p]').should('have.length', oracle.cases.length).each(($el, i) => {
        const app = Number($el.text());
        const python = oracle.cases[i].p;
        expect($el.attr('data-name')).to.eq(oracle.cases[i].name);
        expect(Math.abs(app - python), `${oracle.cases[i].name}: ${app} vs ${python}`).to.be.lessThan(TOL);
      });
    });
  });

  it('model sürüm sözleşmesi: uygulamadaki model, eğitilen modelle aynı (sha256)', () => {
    cy.readFile('../model/config.json').then((config) => {
      cy.request('/model/config.json').its('body.model_sha256').should('eq', config.model_sha256);
    });
  });
});

describe('v2 · Uyum davranışı', () => {
  it('K7 · kararlı deneyimli oyuncu: p < eşik, uyum kapalı, 60 sn sayaç v1 gibi', () => {
    cy.startGame({ level: 2 });
    cy.get('[data-cy=p]', { timeout: 15000 }).should(($p) => expect(Number($p.text())).to.be.within(0, 0.5));
    cy.get('[data-cy=uyum]').should('have.text', 'kapalı');
    cy.get('[data-cy=derin-anlatim]').should('not.exist');
    cy.get('[data-testid=timer]').should('be.visible');
    cy.get('[data-testid=option-a]').click();
    cy.get('[data-testid=outcome-what]').should('be.visible');
  });

  it('K6 · tereddüt eden ve A/B arasında gidip gelen oyuncuya Primer kendiliğinden uyumlanır', () => {
    cy.startGame({ level: 1 });
    cy.get('[data-cy=p]', { timeout: 15000 }).should(($p) => expect(Number($p.text())).to.be.lessThan(0.5));
    cy.get('[data-cy=derin-anlatim]').should('not.exist');
    cy.get('[data-cy=uyum-soru]').should('not.exist');
    for (let i = 0; i < 6; i += 1) {
      cy.get(i % 2 ? '[data-testid=option-b]' : '[data-testid=option-a]').trigger('pointerover');
    }
    cy.get('[data-cy=uyum]', { timeout: 30000 }).should('have.text', 'açık');
    cy.get('[data-cy=p]').should(($p) => expect(Number($p.text())).to.be.at.least(0.5));
    cy.get('[data-cy=derin-anlatim]').should('be.visible').and('contain.text', 'Geri alma');
    cy.get('[data-cy=uyum-soru]').should('be.visible').and('contain.text', '?');
    // Uyum cevabı söylemez (spec §3 tutor kuralları)
    cy.get('[data-cy=uyum-soru]').invoke('text').should('not.match', /A'yı seç|B'yi seç|doğru cevap/i);
    // Seçim yapılınca uyum kartı kalkar, akış v1'deki gibi devam eder
    cy.get('[data-testid=option-a]').click();
    cy.get('[data-cy=derin-anlatim]').should('not.exist');
    cy.get('[data-testid=continue-button]').should('not.be.disabled');
  });
});
