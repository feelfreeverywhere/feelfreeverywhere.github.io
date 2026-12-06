// Memory Lane: lê as memórias aprovadas (app Web do Apps Script, só as marcadas "Publicar") e mostra-as.
(function () {
  var API = "https://script.google.com/macros/s/AKfycbzRykb5ASMqtDPtPJvJjN-HGvwxWS6GWo1DefYr8ZHrM4fNacDGe1VmkQVu6Wdl9tEN/exec";
  var en = (document.documentElement.lang || "").indexOf("en") === 0;
  var L = en ? { tips: "Tips for the next travellers", all: "All", none: "The first memories will appear here soon." }
             : { tips: "Dicas para quem vai a seguir", all: "Todos", none: "As primeiras memórias vão aparecer aqui em breve." };

  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt) e.textContent = txt;
    return e;
  }
  function cap(s) { s = s.trim(); return s.charAt(0).toUpperCase() + s.slice(1); }
  function card(m, comDicas) {
    var c = el("article", "ml-card");
    c.appendChild(el("p", "ml-quote", "“" + m.memoria + "”"));
    var who = el("p", "ml-who");
    who.appendChild(el("b", "", m.nome));
    who.appendChild(document.createTextNode(" · " + m.destino + (m.quando ? " · " + m.quando : "")));
    c.appendChild(who);
    if (comDicas && m.dicas) {
      var d = el("details", "ml-tips");
      d.appendChild(el("summary", "", L.tips));
      d.appendChild(el("p", "", m.dicas));
      c.appendChild(d);
    }
    return c;
  }

  var home = document.getElementById("ml-home");
  var lista = document.getElementById("ml-list");
  if (!home && !lista) return;

  // A partir de terça, 8 de dezembro de 2026, a Memory Lane substitui o Destino da semana na página inicial,
  // mas só quando já houver memórias aprovadas (até lá o Destino da semana continua visível).
  var TROCA = new Date("2026-12-08T00:00:00Z").getTime();
  var agora = window.__mlAgora || Date.now();
  function trocar() {
    if (agora < TROCA) return;
    var semana = document.getElementById("destino-da-semana");
    if (!semana) return;
    semana.hidden = true;
    semana.parentNode.insertBefore(home, semana);
    var navW = document.getElementById("nav-week");
    if (navW) navW.hidden = true;
  }

  fetch(API).then(function (r) { return r.json(); }).then(function (lista0) {
    var mems = [];
    (lista0 || []).forEach(function (r) {
      if (!r.nome || !r.memoria) return;
      mems.push({ nome: String(r.nome).trim(), destino: cap(String(r.destino || "")), quando: String(r.quando || "").trim(), memoria: String(r.memoria).trim(), dicas: String(r.dicas || "").trim() });
    });

    if (home) {
      if (!mems.length) return;
      trocar();
      var g = document.getElementById("ml-home-cards");
      mems.slice(0, 3).forEach(function (m) { g.appendChild(card(m, false)); });
      home.hidden = false;
      var nav = document.getElementById("nav-ml");
      if (nav) nav.hidden = false;
    }

    if (lista) {
      if (!mems.length) { lista.appendChild(el("p", "ml-empty", L.none)); return; }
      var filtros = document.getElementById("ml-filtros");
      var destinos = [];
      mems.forEach(function (m) { if (destinos.indexOf(m.destino) < 0) destinos.push(m.destino); });
      destinos.sort();
      function mostrar(dest) {
        lista.textContent = "";
        mems.forEach(function (m) { if (!dest || m.destino === dest) lista.appendChild(card(m, true)); });
        [].forEach.call(filtros.children, function (b) { b.setAttribute("aria-pressed", String(b.dataset.dest === (dest || ""))); });
      }
      if (destinos.length > 1) {
        [""].concat(destinos).forEach(function (d) {
          var b = el("button", "ml-chip", d || L.all);
          b.type = "button";
          b.dataset.dest = d;
          b.addEventListener("click", function () { mostrar(d); });
          filtros.appendChild(b);
        });
      }
      mostrar("");
    }
  }).catch(function () {
    if (lista) lista.appendChild(el("p", "ml-empty", L.none));
  });
})();
