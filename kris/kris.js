// Ergänzt Florians ../folien/schritte.js (wird danach geladen) um das, was Kris' Folien zusätzlich brauchen:
// den aktuellen Schritt als body[data-s], das Befehlsfenster der Use Cases und Ton/Video je Stufe.
(function () {
  var b = document.body, uhr, nur = 0;

  // Use Case: Jede Stufe ist eine eigene Folie. Ohne Zusatz zeigt die Datei den Befehl mit dem Ablauf,
  // mit #stufe=2, 3 oder 4 genau diese Stufe (Ergebnis, Rohmaterial, Motorhaube), ohne Klickschritte.
  if (b.classList.contains('uc')) {
    nur = +(location.hash.match(/stufe=(\d)/) || [])[1] || 0;
    Array.prototype.slice.call(document.querySelectorAll('.stufe')).forEach(function (s) {
      if (+s.dataset.schritt !== nur) s.remove(); else { s.removeAttribute('data-schritt'); s.classList.add('an'); }
    });
    // <div class="aus"> = Ausgangsmaterial: eigene Folie mit #stufe=1. Die Befehlsfolie zeigt dann nur das Befehlsfeld, ohne Ablaufliste.
    var aus = b.querySelector('.aus');
    if (aus && nur !== 1) aus.remove();
    // <div class="ab"> = Ablauf auf einer Folie (Befehl, Ausgangsmaterial, Skill läuft). Gesteuert über body[data-s], siehe „Ablauf-Folie“ in kris.css.
    var abl = b.querySelector('.ab');
    if (abl && nur) abl.remove();
    if (nur) b.dataset.s = nur;
    else if (abl) b.dataset.s = 0;
    else {
      // Befehlsfeld und Ablaufliste entstehen aus data-cmd, data-arg, data-log und data-neu am <body>.
      // Ablaufzeile: "Text@w:OpenAI,a:Agenten" hängt Schilder an (w Werkzeug, a Agent, m Mensch, v Vorlage/Kontext).
      var logos = { openai: '../folien/logos/openai.svg', google: '../folien/logos/gemini-color.svg', elevenlabs: 'assets/logos/elevenlabs.svg',
                    seedance: 'assets/logos/bytedance.svg', kling: 'assets/logos/kling.svg', 'fal.ai': 'assets/logos/fal.svg' };
      var schild = function (s) {
        var art = s.charAt(0), name = s.slice(2), bild = logos[name.toLowerCase()];
        if (art === 'a') return '<span class="agent">' + name + '</span>';
        if (art === 'm') return '<span class="mensch">' + name + '</span>';
        return '<span class="logo' + (art === 'v' ? ' grau' : '') + '">' + (bild ? '<img src="' + bild + '" alt="">' : '') + name + '</span>';
      };
      var cmd = b.dataset.cmd, zeilen = aus ? [] : b.dataset.log.split('|').map(function (z) { return z.split('@'); });
      b.insertAdjacentHTML('afterbegin',
        '<div class="start"><div class="term">' +
        (b.dataset.neu ? '<p class="neu"><b>Neu</b></p>' : '') +
        '<div class="zeile"><span class="gt">›</span><span class="tipp"><b></b><span></span><i class="caret"></i></span><kbd>Enter ⏎</kbd></div>' +
        '<ol class="log">' + zeilen.map(function (z, i) {
          return '<li data-schritt="1" style="--i:' + i + '"' + (z[0].indexOf('Halt:') === 0 ? ' class="halt"' : '') + '><span></span>' +
            '<em>' + (z[1] ? z[1].split(',').map(schild).join('') : '') + '</em></li>';
        }).join('') + '</ol></div></div>');
      b.querySelector('.tipp b').textContent = cmd;
      b.querySelector('.tipp b + span').textContent = ' ' + b.dataset.arg;
      b.querySelectorAll('.log li > span').forEach(function (s, i) { s.textContent = zeilen[i][0]; });
      if (b.dataset.neu) b.querySelector('.neu').appendChild(document.createTextNode(b.dataset.neu));
    }
  }

  var medien = function () { return Array.prototype.slice.call(document.querySelectorAll('video,audio')); };
  // Ein Klick auf ein Video oder eine Tonspur bedient den Player und blättert nicht weiter.
  medien().forEach(function (m) { m.addEventListener('click', function (e) { e.stopPropagation(); }); });

  document.addEventListener('schritt', function (e) {
    var n = e.detail, vorwaerts = !b.classList.contains('statisch');
    if (nur) return;   // Stufen-Folie: Reiter und Medien hängen nicht an Klickschritten
    b.dataset.s = n;
    // Ablauf-Folie: Phasen als Klassen (ph-L, ph-W, …) aus data-ph am .ab ("L2 W2 B3 …" = Phase ab Schritt n).
    // Beim Weiterklicken erst alle laufenden Animationen beenden, damit die neue Phase vom Endstand startet.
    var ab = b.querySelector('.ab');
    if (ab) {
      if (vorwaerts && document.getAnimations) document.getAnimations().forEach(function (a) { if (a.animationName) try { a.finish(); } catch (x) {} });   // nur Keyframe-Animationen, keine Übergänge
      var ph = ab.dataset.ph || 'L2 W2 B3 P3 F4 K5';
      if (!/(^| )C/.test(ph)) ph = 'C=1 ' + ph;   // Befehl: ohne Angabe in Schritt 1
      ph.split(' ').forEach(function (p) {   // "L2" = ab Schritt 2, "C=3" = nur in Schritt 3
        var genau = p.charAt(1) === '=', z = +p.slice(genau ? 2 : 1);
        b.classList.toggle('ph-' + p.charAt(0), genau ? n === z : n >= z);
      });
    }
    clearTimeout(uhr);
    medien().forEach(function (m) { m.pause(); });
    // <video data-auto> startet, wenn seine Stufe per Klick erreicht wird (nicht beim Zurückblättern).
    var m = document.querySelector('[data-schritt="' + n + '"] [data-auto]');
    if (m && vorwaerts) uhr = setTimeout(function () { m.currentTime = 0; m.play().catch(function () {}); },
      400);
  });
  // schritte.js startet beim Aufruf der Folie jedes Video. Hier startet nur <video data-auto> auf einer Stufen-Folie, alles andere bleibt angehalten.
  window.addEventListener('message', function (e) {
    var d = e.data || {};
    if (d.typ !== 'aktiv') return;
    clearTimeout(uhr); medien().forEach(function (m) { m.pause(); });
    var m = nur && d.an && document.querySelector('[data-auto]');
    if (m) uhr = setTimeout(function () { m.currentTime = 0; m.play().catch(function () {}); }, 500);
  });
})();
