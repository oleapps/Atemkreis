/* Der Klangkreis der Startseite: ein Beispielmonat aus dem Klangtagebuch von Atemkreis,
   gezeichnet wie die Ansicht „Sternbild“ der App. Musik wird erst beim Antippen geladen. */
(function () {
  var box = document.getElementById("klangkreis");
  if (!box || !box.querySelector("canvas").getContext) return;
  var EN = document.documentElement.lang === "en";
  var cv = box.querySelector("canvas"), z = cv.getContext("2d");
  var titel = box.querySelector(".k-titel"), zeile = box.querySelector(".k-zeile"), knopf = box.querySelector("button");
  var RUHIG = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var LEN = 31, DAY = 10 / 7, FULL = LEN * DAY, ENDE = 52.8;
  // Tag, Minuten, Art (0 Atmen, 1 Intensiv, 2 Entspannen, 3 Meditation), Uhrzeit, Platz im Muster, Übung
  var N = EN
    ? ["4-7-8 Breathing", "Box Breathing", "Alternate Nostril Breathing", "Resonance Breathing", "Intensive Breathwork", "Connected Breathing", "Body Scan", "Progressive Muscle Relaxation", "A Place by the Sea", "A Forest Cabin", "Breath Meditation", "Silent Meditation"]
    : ["4-7-8 Atmung", "Boxatmung", "Wechselatmung", "Resonanzatmung", "Intensive Atemtechnik", "Verbundene Atmung", "Bodyscan", "Progressive Muskelentspannung", "Ein Ort am Meer", "Eine Hütte im Wald", "Atemmeditation", "Stille Meditation"];
  var T = [[1, 5, 0, "18:54", 4, 0], [2, 8, 0, "19:36", 2, 1], [3, 9, 1, "8:00", 6, 4], [5, 15, 3, "17:54", 3, 10], [6, 14, 2, "20:57", 3, 6], [7, 6, 0, "21:12", 1, 2],
    [8, 9, 1, "7:30", 7, 5], [10, 8, 0, "20:15", 2, 3], [11, 10, 3, "21:00", 1, 11], [12, 10, 2, "21:18", 2, 7], [14, 9, 1, "9:42", 5, 4], [15, 5, 0, "18:30", 4, 0],
    [16, 10, 3, "17:18", 3, 10], [18, 8, 0, "21:45", 0, 1], [19, 20, 2, "22:06", 2, 8], [20, 15, 3, "10:30", 6, 11], [21, 6, 0, "20:42", 2, 2], [24, 20, 2, "21:30", 1, 9],
    [25, 10, 3, "11:12", 4, 10], [27, 9, 1, "8:18", 6, 5], [29, 8, 0, "18:12", 4, 3], [31, 20, 3, "20:00", 2, 11]].map(function (d) {
    return { day: d[0], min: d[1], a: d[2], uhr: d[3], w: (d[0] - 0.5) / LEN * 2 * Math.PI, r: 66 + d[4] * 11.6, at: (d[0] - 0.5) * DAY, g: 4.6 + Math.min(20, d[1]) * 0.17, name: N[d[5]] };
  });
  var WOCHE = EN ? ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] : ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
  var W = EN
    ? { ruhe: "A December", satz: "Every exercise is a note. Every pause is part of the melody.", atme: "Breathe along if you like.", such: "Keep turning to the next note.", ende: "That was the December.", endsatz: "Turn the circle and find the days again.", an: "Listen", aus: "Stop", neu: "Once more", laedt: "One moment …", fehler: "The music can’t be played right now." }
    : { ruhe: "Ein Dezember", satz: "Jede Übung ist ein Ton. Jede Pause gehört zur Melodie.", atme: "Atme mit, wenn du magst.", such: "Dreh weiter zum nächsten Ton.", ende: "Das war der Dezember.", endsatz: "Dreh den Kreis und finde die Tage wieder.", an: "Anhören", aus: "Anhalten", neu: "Noch einmal", laedt: "Einen Moment …", fehler: "Die Musik lässt sich gerade nicht abspielen." };
  var FARBE = ["#7FA8C4", "#4FB3BC", "#AB9CC9", "#9BBFA0"], SCHEIN = ["150,196,232", "112,206,214", "190,172,232", "172,214,178"];
  var LICHT = [[84, 150, 216], [62, 178, 168], [206, 164, 92], [206, 122, 158], [136, 118, 214]];

  var kl = function (x) { return Math.min(1, Math.max(0, x)); }, weich = function (x) { x = kl(x); return x * x * (3 - 2 * x); };
  var ort = function (w, r) { return [r * Math.sin(w), -r * Math.cos(w)]; };
  var zufall = function (n) { return function () { n = n * 16807 % 2147483647; return n / 2147483647; }; };
  var sterne = (function () {
    var r = zufall(4711), l = [];
    while (l.length < 260) {
      var a = r() * 6.283, d = 194 + r() * 230, x = d * Math.cos(a), y = d * Math.sin(a), band = Math.exp(-Math.pow(x * 0.5 + y * 0.86, 2) / 9000);
      if (r() < 0.3 + 0.7 * band) l.push([x, y, 0.55 + Math.pow(r(), 4) * 1.4, 0.28 + r() * 0.6]);
    }
    return l;
  })();
  var hoefe = {};
  function hof(c) {
    if (hoefe[c]) return hoefe[c];
    var k = document.createElement("canvas"), q = k.getContext("2d"), g;
    k.width = k.height = 96; g = q.createRadialGradient(48, 48, 0, 48, 48, 48);
    g.addColorStop(0, "rgba(" + c + ",.85)"); g.addColorStop(0.16, "rgba(" + c + ",.42)"); g.addColorStop(0.45, "rgba(" + c + ",.12)"); g.addColorStop(1, "rgba(" + c + ",0)");
    q.fillStyle = g; q.fillRect(0, 0, 96, 96);
    return hoefe[c] = k;
  }
  function mische(d) {
    var i = Math.min(4, Math.max(0, Math.floor(d / 7))), u = d - i * 7, e = i === 4 ? 3 : 7, b = 0.95, j = i, x = 0;
    if (i > 0 && u < b) { j = i - 1; x = 0.5 - 0.5 * weich(u / b); } else if (i < 4 && u > e - b) { j = i + 1; x = 0.5 - 0.5 * weich((e - u) / b); }
    return LICHT[i].map(function (v, k) { return Math.round(v + (LICHT[j][k] - v) * x); }).join(",");
  }
  var atem = function (x) { var w = x % 10; return w < 4 ? (1 - Math.cos(Math.PI * w / 4)) / 2 : (1 + Math.cos(Math.PI * (w - 4) / 6)) / 2; };

  // Zustand: ruht, spielt (t ab Beginn der Musik) oder liegt unter dem Finger (hand)
  var t = -1, spielt = false, gehoert = false, hand = null, rest = 0, zuletzt = 0, nenn = null, B = 0, H = 0, P = 1, bild = 0;

  function groesse() {
    P = Math.min(2, window.devicePixelRatio || 1); B = cv.clientWidth; H = cv.clientHeight;
    cv.width = Math.round(B * P); cv.height = Math.round(H * P); zeichne();
  }
  function punkt(x, y, r, f, o) { z.globalAlpha = o; z.fillStyle = f; z.beginPath(); z.arc(x, y, r, 0, 7); z.fill(); }
  function zeichne() {
    var jetzt = performance.now() / 1000, an = t >= 0, frei = hand !== null;
    var grad = frei ? hand.g : (an && !RUHIG ? -360 * kl(t / FULL) : 0) + rest, w0 = grad * Math.PI / 180;
    var tag = frei ? -hand.g / 360 * LEN : an ? Math.min(t, FULL) / DAY : gehoert ? 0 : 11, hauch = an && t < FULL ? atem(t) : 0.35;
    var E = Math.min(B, H) / 412, farbe = mische(tag), i, p, q, x;
    z.setTransform(P, 0, 0, P, 0, 0); z.globalCompositeOperation = "source-over"; z.globalAlpha = 1; z.clearRect(0, 0, B, H);
    z.translate(B / 2, H / 2); z.scale(E, E);
    // Himmel: das Licht der Woche und die festen Sterne, beide drehen langsamer mit
    z.save(); z.rotate(w0 / 3); z.globalCompositeOperation = "lighter";
    for (i = 0; i < 5; i++) { p = ort(i * 1.2566 + 0.4, 128 + 14 * Math.sin(i * 2.1)); q = (112 + 10 * (i % 3)) * (1 + 0.05 * hauch); z.globalAlpha = 0.42 + 0.16 * hauch; z.drawImage(hof(farbe), p[0] - q, p[1] - q, 2 * q, 2 * q); }
    z.globalCompositeOperation = "destination-in"; z.globalAlpha = 1; p = z.createRadialGradient(0, 0, 176, 0, 0, 206); p.addColorStop(0, "#000"); p.addColorStop(1, "transparent"); z.fillStyle = p; z.fillRect(-900, -900, 1800, 1800);
    z.globalCompositeOperation = "source-over"; z.fillStyle = "#E9F1FA";
    for (i = 0; i < sterne.length; i++) { p = sterne[i]; z.globalAlpha = p[3]; z.beginPath(); z.arc(p[0], p[1], p[2], 0, 7); z.fill(); }
    z.restore();
    punkt(0, 0, 187, "#0E1825", 0.5);
    // Ring: am Ende eines Monats schließt er sich
    var luecke = frei ? 34 : an ? 34 * (1 - kl((t - FULL) / 2.4)) : gehoert ? 0 : 34, h = luecke / 2 * Math.PI / 180;
    z.lineCap = "round"; z.lineWidth = 11;
    [["#7FA8C4", 1], ["rgb(" + farbe + ")", 0.34]].forEach(function (f) { z.globalAlpha = f[1]; z.strokeStyle = f[0]; z.beginPath(); z.arc(0, 0, 172, -Math.PI / 2 + h, 1.5 * Math.PI - h - 0.0001); z.stroke(); });
    // Die Linie von Ton zu Ton, erst blass, dann kräftig, sobald sie erklungen ist
    for (i = 1; i < T.length; i++) {
      p = T[i - 1]; q = T[i]; z.beginPath();
      for (var k = 0, n = Math.max(4, Math.ceil((q.w - p.w) * 30)); k <= n; k++) { x = k / n; var o = ort(p.w + (q.w - p.w) * x + w0, p.r + (q.r - p.r) * x * x * (3 - 2 * x)); if (k) z.lineTo(o[0], o[1]); else z.moveTo(o[0], o[1]); }
      z.strokeStyle = "#6F9BB8"; z.globalAlpha = 0.34; z.lineWidth = 1.5; z.stroke();
      x = frei || !an ? 1 : kl((t - q.at) / 0.15);
      if (x > 0) { z.globalAlpha = 0.72 * x; z.lineWidth = 2.5; z.stroke(); }
    }
    for (i = 1; i <= LEN; i++) if (!T.some(function (d) { return d.day === i; })) { p = ort((i - 0.5) / LEN * 2 * Math.PI + w0, 152); punkt(p[0], p[1], 1.5, "#5E89A8", 1); }
    // Die Töne
    var klingt = null;
    T.forEach(function (d) {
      var v = frei ? (hand.ton === d ? jetzt - hand.seit : -1) : an ? t - d.at : -1, da = !an || frei || v >= 0, o = ort(d.w + w0, d.r);
      var neu = v >= 0 ? Math.exp(-v * 0.75) * kl(v / 0.2) : 0, r = d.g * (1 + (v >= 0 ? 0.75 * Math.exp(-v * 1.6) : 0));
      punkt(o[0], o[1], r, FARBE[d.a], da ? 1 : 0.42);
      z.globalCompositeOperation = "lighter";
      var R = d.g * (3.9 + 4.6 * neu); z.globalAlpha = da ? 0.55 + 0.45 * neu : 0.12; z.drawImage(hof(SCHEIN[d.a]), o[0] - R, o[1] - R, 2 * R, 2 * R);
      R = d.g * 1.05; z.globalAlpha = da ? 0.75 : 0.12; z.drawImage(hof("255,253,244"), o[0] - R, o[1] - R, 2 * R, 2 * R);
      if (!RUHIG && v >= 0 && v < 2.9) for (var k = 0; k < 4; k++) {
        var s = function (a) { return ((d.day + 1) * a + (k + 1) * a * 0.618) % 1; }, u = v - 0.7 * k / 3; if (u < 0 || u > 2.2) continue;
        var f = ort(d.w + w0 + (s(0.7919) - 0.5) * (0.3 + 0.09 * u), Math.max(50, Math.min(163, d.r + (s(0.1237) - 0.35) * 34 + 8 * u))), hell = weich(u / 0.35) * Math.pow(1 - u / 2.2, 1.2) * (0.6 + 0.4 * s(0.383));
        z.globalAlpha = hell; z.drawImage(hof("255,240,208"), f[0] - 7, f[1] - 7, 14, 14); punkt(f[0], f[1], 1.05, "#FFF8E6", hell);
      }
      z.globalCompositeOperation = "source-over";
      if (v >= 0 && v < 2.4) klingt = [o, v / 2.4, FARBE[d.a]];
    });
    if (klingt) { x = klingt[1]; z.globalAlpha = 0.55 * (1 - x); z.strokeStyle = klingt[2]; z.lineWidth = 3; z.beginPath(); z.arc(klingt[0][0], klingt[0][1], 8 + 34 * (1 - (1 - x) * (1 - x)), 0, 7); z.stroke(); }
    // Der Innenkreis atmet mit der Musik; in Ruhe trägt er das Zeichen zum Abspielen
    x = 34 + (an && t < FULL ? 12 * atem(t) : 0);
    punkt(0, 0, x, "#0E1825", 1); punkt(0, 0, x, "#4C7896", 1); punkt(0, 0, x, "rgb(" + farbe + ")", 0.35);
    if (!an && !frei) { z.globalAlpha = 0.95; z.fillStyle = "#F2F7FB"; z.strokeStyle = "#F2F7FB"; z.lineJoin = "round"; z.lineWidth = 3; z.beginPath(); z.moveTo(-7, -11); z.lineTo(12, 0); z.lineTo(-7, 11); z.closePath(); z.fill(); z.stroke(); }
    z.globalAlpha = 1;
  }
  function schreibe(el, s) { if (el.textContent !== s) el.textContent = s; }
  function worte() {
    var d = hand ? hand.ton : nenn && performance.now() < nenn.bis ? nenn.ton : null, a = W.ruhe, b = W.satz;
    if (d) {
      var wt = WOCHE[new Date(2026, 11, d.day).getDay()];
      a = EN ? wt + ", " + d.day + " December" : wt + ", " + d.day + ". Dezember";
      b = d.name + "\n" + d.uhr + (EN ? ", " + d.min + " minutes" : " Uhr, " + d.min + " Minuten");
    } else if (hand) b = W.such;
    else if (gehoert && !spielt || t > FULL + 1) { a = W.ende; b = W.endsatz; }
    else if (spielt) b = W.atme;
    schreibe(titel, a); schreibe(zeile, b); schreibe(knopf, spielt || hand ? W.aus : gehoert ? W.neu : W.an);
  }
  function male() { cancelAnimationFrame(bild); bild = requestAnimationFrame(schritt); }
  function schritt() {
    var j = performance.now() / 1000, dt = Math.min(0.1, j - (zuletzt || j)); zuletzt = j;
    if (spielt) { t = Math.max(0, ctx.currentTime - start - (ctx.outputLatency || 0)); rest = Math.abs(rest) < 0.05 ? 0 : rest * Math.exp(-dt * 5); if (t > ENDE) { gehoert = true; ruhe(); return; } }
    zeichne(); worte();
    if (spielt || hand && j - hand.seit < 3) male();
  }

  // Ton
  var ctx = null, puffer = null, laden = null, quelle = null, start = 0, auftrag = 0;
  function lade() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state !== "running") ctx.resume();
    if (!laden) laden = fetch(box.getAttribute("data-ton")).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function (b) { return new Promise(function (ja, nein) { ctx.decodeAudioData(b, ja, nein); }); }).then(function (b) { return puffer = b; });
    laden.catch(function () { laden = null; });
    return laden;
  }
  function still() {
    if (!quelle) return;
    var q = quelle, c = ctx.currentTime; quelle = null;
    q.g.gain.cancelScheduledValues(c); q.g.gain.setValueAtTime(q.g.gain.value, c); q.g.gain.linearRampToValueAtTime(0, c + 0.18); q.q.stop(c + 0.25);
  }
  function kling(von, kurz) {
    still();
    var q = ctx.createBufferSource(), g = ctx.createGain(), n = ctx.currentTime + 0.04; von = Math.max(0, von);
    q.buffer = puffer; q.connect(g); g.connect(ctx.destination); g.gain.setValueAtTime(von > 0 ? 0 : 0.85, n); if (von > 0) g.gain.linearRampToValueAtTime(0.85, n + 0.05);
    if (kurz) { g.gain.setValueAtTime(0.85, n + 1.5); g.gain.linearRampToValueAtTime(0, n + 2.3); }
    q.start(n, von); quelle = { q: q, g: g }; start = n - von;
  }
  function spiele(ab) {
    var nr = ++auftrag; if (!puffer) schreibe(knopf, W.laedt);
    lade().then(function () {
      if (nr !== auftrag) return;
      var g = hand ? hand.g : 0; kling(ab); hand = null; spielt = true; t = ab; rest = !RUHIG && ab > 0 ? g + 360 * kl(ab / FULL) : 0; zuletzt = 0; male();
    }, function () { if (nr === auftrag) { ruhe(); schreibe(zeile, W.fehler); } });
  }
  function ruhe() { auftrag++; still(); spielt = false; hand = null; nenn = null; rest = 0; t = -1; cancelAnimationFrame(bild); zeichne(); worte(); }
  function umschalten() { if (spielt || hand) ruhe(); else spiele(0); }
  knopf.addEventListener("click", umschalten);

  // Der Finger: tippen spielt und hält an, ziehen dreht. Solange nichts spielt, rollt senkrechtes Wischen die Seite
  // (touch-action); spielt die Musik, gehört der Rand des Kreises ganz dem Drehen, Mitte und Ecken weiter dem Rollen.
  cv.addEventListener("touchstart", function (e) {
    var r = cv.getBoundingClientRect(), p = e.touches[0], a = Math.hypot(p.clientX - r.left - r.width / 2, p.clientY - r.top - r.height / 2) / Math.min(r.width, r.height) * 412;
    if ((spielt || hand) && e.touches.length === 1 && a > 80 && a < 192) { dreht = true; e.preventDefault(); } else dreht = false;
  }, { passive: false });
  var f = null, dreht = false;
  function winkel(e) { var r = cv.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI; }
  cv.addEventListener("pointerdown", function (e) { if (f || e.button) return; f = { id: e.pointerId, w: winkel(e), x: e.clientX, y: e.clientY, zieht: false }; });
  cv.addEventListener("pointermove", function (e) {
    if (!f || f.id !== e.pointerId) return;
    var w = winkel(e);
    if (!f.zieht) {
      if (Math.hypot(e.clientX - f.x, e.clientY - f.y) < 7) return;
      if (e.pointerType === "touch" && !dreht && Math.abs(e.clientY - f.y) > Math.abs(e.clientX - f.x)) { f = null; return; } // Das ist ein Rollen
      try { cv.setPointerCapture(e.pointerId); } catch (x) { /* der Zeiger ist schon weg */ }
      f.zieht = true; f.w = w; auftrag++; still(); lade();
      hand = { g: t >= 0 ? Math.max(-359.9, -360 * kl(t / FULL)) : 0, ton: null, seit: -9 }; spielt = false; t = -1; rest = 0;
    }
    hand.g = Math.min(0, Math.max(-359.9, hand.g + ((w - f.w + 540) % 360) - 180)); f.w = w;
    var d = naechster(), neu = Math.abs(d.day - 0.5 + hand.g / 360 * LEN) < 0.5 ? d : null;
    if (neu !== hand.ton) { hand.ton = neu; if (neu) { hand.seit = performance.now() / 1000; if (puffer) kling(neu.at - 0.05, true); } }
    male();
  });
  function naechster() { var tag = -hand.g / 360 * LEN + 0.5; return T.reduce(function (a, d) { return Math.abs(d.day - tag) < Math.abs(a.day - tag) ? d : a; }); }
  function los(e) {
    if (!f || f.id !== e.pointerId) return;
    var zog = f.zieht; f = null;
    if (zog && e.type === "pointercancel") { ruhe(); return; }
    if (!zog) { if (e.type === "pointerup") umschalten(); return; }
    var d = hand.ton || naechster(); nenn = { ton: d, bis: performance.now() + 3400 }; spiele(Math.max(0, d.at - 0.05));
  }
  cv.addEventListener("pointerup", los); cv.addEventListener("pointercancel", los);
  document.addEventListener("visibilitychange", function () { if (document.hidden && (spielt || hand)) ruhe(); });
  window.addEventListener("resize", groesse);
  box.classList.add("da"); groesse(); worte();
})();
