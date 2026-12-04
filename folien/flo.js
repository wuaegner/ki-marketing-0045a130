// Ergänzt schritte.js (danach laden) für Florians Folien:
// 1. body[data-s] = aktueller Klick, damit Stile auf den Stand reagieren können.
// 2. <b data-zahl="418000" data-vor="" data-nach="+"> zählt hoch, sobald sein Klick erreicht ist.
// 3. Elemente mit data-bis="3" bekommen ab Klick 3 die Klasse .weg bzw. .alt (data-bis-art="alt").
(function () {
  var b = document.body;
  function format(n) { return Math.round(n).toLocaleString('de-DE'); }
  function setze(el, n) { el.textContent = (el.dataset.vor || '') + format(n) + (el.dataset.nach || ''); }
  function zaehle(el) {
    var ziel = +el.dataset.zahl, start = performance.now(), dauer = +(el.dataset.dauer || 1100);
    el._lauf = (el._lauf || 0) + 1; var lauf = el._lauf;
    (function tick(t) {
      if (el._lauf !== lauf) return;
      var p = Math.min(1, (t - start) / dauer), e = 1 - Math.pow(1 - p, 3);
      setze(el, ziel * e);
      if (p < 1) requestAnimationFrame(tick);
    })(start);
  }
  document.querySelectorAll('[data-zahl]').forEach(function (el) { setze(el, +el.dataset.zahl); });
  document.addEventListener('schritt', function (e) {
    var n = e.detail, sofort = b.classList.contains('statisch');
    b.dataset.s = n;
    document.querySelectorAll('[data-zahl]').forEach(function (el) {
      var halter = el.closest('[data-schritt]'), ab = halter ? +halter.getAttribute('data-schritt') : 0;
      var an = ab <= n;
      if (an && !el._an && !sofort && ab === n) zaehle(el); else if (an) { el._lauf = (el._lauf || 0) + 1; setze(el, +el.dataset.zahl); }
      el._an = an;
    });
    document.querySelectorAll('[data-bis]').forEach(function (el) {
      el.classList.toggle(el.dataset.bisArt || 'weg', n >= +el.dataset.bis);
    });
  });
})();
