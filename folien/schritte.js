// Klickschritte innerhalb einer Folie. Die Praesentation (index.html) steuert per postMessage.
(function () {
  var aktuell = 0;
  function elemente() { return Array.prototype.slice.call(document.querySelectorAll('[data-schritt]')); }
  function anzahl() {
    return elemente().reduce(function (m, el) { return Math.max(m, parseInt(el.getAttribute('data-schritt'), 10) || 0); }, 0);
  }
  function tippen(el) {
    if (el.dataset.getippt === '1') return;
    var text = el.dataset.text || el.textContent;
    el.dataset.text = text;
    el.dataset.getippt = '1';
    el.textContent = '';
    var i = 0, warte = parseInt(el.dataset.warte || '450', 10);
    var punkte = el.parentNode.querySelector('.tippt');
    if (punkte) punkte.style.display = 'inline-flex';
    setTimeout(function schreib() {
      if (punkte) punkte.style.display = 'none';
      if (el.dataset.getippt !== '1') return;
      i++;
      el.textContent = text.slice(0, i);
      if (i < text.length) setTimeout(schreib, 22);
    }, warte);
  }
  function setze(n, sofort) {
    aktuell = n;
    document.body.classList.toggle('statisch', !!sofort);
    elemente().forEach(function (el) {
      var an = (parseInt(el.getAttribute('data-schritt'), 10) || 0) <= n;
      el.classList.toggle('an', an);
      if (el.dataset.tippen !== undefined) {
        if (an && !sofort) tippen(el);
        else if (an && sofort) { el.dataset.getippt = '1'; el.textContent = el.dataset.text || el.textContent; }
        else if (!an && el.dataset.text) { el.dataset.getippt = ''; el.textContent = el.dataset.text; }
      }
    });
    document.querySelectorAll('[data-ab]').forEach(function (el) {
      el.classList.toggle('an', (parseInt(el.getAttribute('data-ab'), 10) || 0) <= n);
    });
    if (sofort) { void document.body.offsetHeight; setTimeout(function () { document.body.classList.remove('statisch'); }, 30); }
    document.dispatchEvent(new CustomEvent('schritt', { detail: n }));
  }
  // <body data-automatisch>: Die Folie spielt ihre Schritte selbst ab, sobald sie aktiv wird.
  // Der Praesentation meldet sie dann 0 Schritte, ein Klick geht direkt zur naechsten Folie.
  var auto = document.body.hasAttribute('data-automatisch'), uhr = null;
  function abspielen() {
    clearTimeout(uhr); setze(0, true);
    var n = 0, max = anzahl();
    (function naechster() {
      if (n >= max) return;
      n++; setze(n);
      var text = 0;
      elemente().forEach(function (el) { if (+el.getAttribute('data-schritt') === n && el.dataset.tippen !== undefined) text += (el.dataset.text || el.textContent).length * 22 + (parseInt(el.dataset.warte || '450', 10)); });
      uhr = setTimeout(naechster, 1300 + text);
    })();
  }
  window.addEventListener('message', function (e) {
    var d = e.data || {};
    if (auto && d.typ === 'aktiv') { if (d.an) uhr = setTimeout(abspielen, 500); else { clearTimeout(uhr); setze(0, true); } return; }
    if (auto && d.typ === 'schritt') return;
    if (d.typ === 'schritt') setze(d.n, d.sofort);
    if (d.typ === 'aktiv') document.querySelectorAll('video').forEach(function (v) { if (d.an) { v.currentTime = 0; v.play().catch(function(){}); } else v.pause(); });
  });
  // Klicks und Tasten an die Praesentation weiterreichen
  document.addEventListener('click', function () { parent.postMessage({ typ: 'taste', key: 'klick' }, '*'); });
  document.addEventListener('keydown', function (e) { parent.postMessage({ typ: 'taste', key: e.key }, '*'); e.preventDefault(); });
  function melde() { setze(0, true); parent.postMessage({ typ: 'bereit', schritte: auto ? 0 : anzahl(), name: location.pathname.split('/').pop() }, '*'); }
  if (document.readyState === 'complete') melde(); else window.addEventListener('load', melde);
  // Eigenstaendig geoeffnet (zum Testen): Pfeiltasten schalten direkt
  if (window.parent === window) {
    if (auto) window.addEventListener('load', function () { uhr = setTimeout(abspielen, 500); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === ' ') setze(Math.min(aktuell + 1, anzahl()));
      if (e.key === 'ArrowLeft') setze(Math.max(aktuell - 1, 0), true);
    });
  }
  window.folieSchritt = function (n, sofort) { setze(n, sofort); };
  window.folieAnzahl = anzahl;
})();
