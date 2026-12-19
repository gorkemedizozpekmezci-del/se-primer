// v2 demo videosu (60–90 sn): AYNI sahnede (Karar 1 · Mimari) modelin iki farklı karar verdiği iki oyuncu.
//   npm run demo:v2   → cypress/videos/demo-v2.cy.js.mp4

const altyazi = (metin) =>
  cy.document().then((doc) => {
    let el = doc.getElementById('demo-altyazi');
    if (!el) {
      el = doc.createElement('div');
      el.id = 'demo-altyazi';
      el.style.cssText = 'position:fixed;left:8px;right:8px;top:8px;z-index:9999;padding:10px 12px;border-radius:10px;background:rgba(88,214,241,.95);color:#050d25;font:600 14px/1.35 system-ui;box-shadow:0 4px 16px rgba(0,0,0,.4)';
      doc.body.appendChild(el);
    }
    el.textContent = metin;
  });

const uyumGoster = () => cy.get('[data-cy=uyum-panel]').scrollIntoView({ offset: { top: -70, left: 0 } });

describe('SE Primer v2 · aynı sahne, iki oyuncu, iki model kararı', () => {
  it('Oyuncu 1 · kararlı: model araya girmez', () => {
    cy.startGame({ level: 2, role: 0, goal: 0 });
    altyazi('Oyuncu 1 · "Deneyimliyim". Karar 1 (mimari). Model her saniye p = P(zayıf karar) hesaplıyor.');
    uyumGoster();
    cy.wait(3500);
    cy.get('[data-cy=p]').should(($p) => expect(Number($p.text())).to.be.lessThan(0.5));
    altyazi('Oyuncu hızlı ve kararlı: p eşiğin (0,5) altında → uyum KAPALI, ekran v1 gibi kalıyor.');
    cy.wait(6000);
    cy.get('[data-testid=option-a]').click();
    altyazi('Seçim yapıldı. Primer araya girmedi; süre sayacı da v1 kuralıyla çalıştı.');
    cy.get('[data-testid=outcome-what]').scrollIntoView();
    cy.wait(4500);
  });

  it('Oyuncu 2 · kararsız: model zorlanmayı sezer, Primer uyumlanır', () => {
    cy.startGame({ level: 1, role: 0, goal: 0 });
    altyazi('Oyuncu 2 · "Biraz deneyimim var". AYNI sahne. Başta p düşük, uyum kapalı.');
    uyumGoster();
    cy.wait(3500);
    altyazi('Oyuncu A ile B arasında gidip geliyor ve bekliyor: tereddüt süresi ve gidip gelme sayısı artıyor…');
    for (let i = 0; i < 6; i += 1) {
      cy.get(i % 2 ? '[data-testid=option-b]' : '[data-testid=option-a]').trigger('pointerover');
      cy.wait(900);
    }
    uyumGoster();
    cy.get('[data-cy=uyum]', { timeout: 30000 }).should('have.text', 'açık');
    altyazi('p eşiği geçti → uyum AÇIK. Primer anlatımı derinleştiriyor (cevabı söylemeden).');
    cy.wait(4500);
    cy.get('[data-cy=derin-anlatim]').scrollIntoView({ offset: { top: -70, left: 0 } });
    cy.wait(8000);
    altyazi('Tutor da istenmeden açıldı ve yönlendirici bir soru sordu.');
    cy.get('[data-cy=uyum-soru]').scrollIntoView({ offset: { top: -120, left: 0 } });
    cy.wait(6000);
    cy.get('[data-testid=option-a]').click();
    altyazi('Oyuncu düşünüp seçti. Model tarayıcıda (onnxruntime-web) çalışıyor; Hugging Face\'teki sabit commit\'ten indi.');
    cy.get('[data-testid=outcome-what]').scrollIntoView();
    cy.wait(4500);
  });

  it('Kanıt · Python oracle ile tarayıcı aynı cevabı veriyor', () => {
    cy.visit('/?parite');
    cy.get('[data-cy=parite-ozet]', { timeout: 20000 }).should('contain.text', '5/5');
    altyazi('Diferansiyel test: aynı 5 girdi, Python (onnxruntime) ↔ tarayıcı. Her farkın 1e-4\'ten küçük olması gerekiyor.');
    cy.wait(11000);
  });
});
