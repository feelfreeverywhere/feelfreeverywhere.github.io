// Memory Lane: lê as memórias aprovadas (app Web do Apps Script, só as marcadas "Publicar") e mostra-as.
(function () {
  var API = "https://script.google.com/macros/s/AKfycbzRykb5ASMqtDPtPJvJjN-HGvwxWS6GWo1DefYr8ZHrM4fNacDGe1VmkQVu6Wdl9tEN/exec";
  var en = (document.documentElement.lang || "").indexOf("en") === 0;
  var L = en ? { tips: "Tips for the next travellers", all: "All", none: "The first memories will appear here soon.", prev: "Previous", next: "Next", go: "Go to memory " }
             : { tips: "Dicas para quem vai a seguir", all: "Todos", none: "As primeiras memórias vão aparecer aqui em breve.", prev: "Anterior", next: "Seguinte", go: "Ir para a memória " };

  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt) e.textContent = txt;
    return e;
  }
  function cap(s) { s = s.trim(); return s.charAt(0).toUpperCase() + s.slice(1); }
  function card(m, comDicas) {
    var c = el("article", "ml-card");
    if (m.foto) {
      var img = el("img", "ml-foto");
      img.src = m.foto;
      img.alt = m.destino;
      img.loading = "lazy";
      img.referrerPolicy = "no-referrer";
      img.onerror = function () { img.remove(); };
      c.appendChild(img);
    }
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

  // Foto (opcional, 1 por memória): em cima do cartão, mesma altura em todos, cortada ao centro.
  var st = document.createElement("style");
  st.textContent = ".ml-foto{display:block;width:calc(100% + 52px);margin:-26px -26px 18px;height:220px;object-fit:cover;object-position:center;border-radius:16px 16px 0 0}";
  st.textContent += ".ml-car-wrap{position:relative;margin-bottom:clamp(40px,7vw,80px)}.ml-car-wrap .ml-car{margin-bottom:0!important}"
    + ".ml-car{display:flex!important;gap:22px;overflow-x:auto;scroll-snap-type:x mandatory;scroll-behavior:smooth;padding:6px 2px 14px;scrollbar-width:none}"
    + ".ml-car::-webkit-scrollbar{display:none}"
    + ".ml-car>.ml-card{flex:0 0 calc((100% - 44px)/3);scroll-snap-align:start}"
    + "#ml-list.ml-car>.ml-card{flex-basis:calc((100% - 22px)/2)}"
    + "@media(max-width:900px){.ml-car>.ml-card{flex-basis:calc((100% - 22px)/2)}}"
    + "@media(max-width:640px){.ml-car>.ml-card,#ml-list.ml-car>.ml-card{flex-basis:86%}.ml-car-btn{display:none}}"
    + ".ml-car-btn{position:absolute;top:45%;transform:translateY(-50%);width:44px;height:44px;border-radius:50%;border:0;background:var(--petrol);color:#fff;font-size:26px;line-height:44px;cursor:pointer;box-shadow:0 8px 18px -8px rgba(0,0,0,.45);z-index:2}"
    + ".ml-prev{left:-16px}.ml-next{right:-16px}.ml-car-btn[disabled]{opacity:.25;cursor:default}"
    + ".ml-dots{display:flex;justify-content:center;gap:8px;margin:6px 0 0}"
    + ".ml-dots button{width:10px;height:10px;border-radius:999px;border:0;padding:0;background:var(--cream-deep,#e6dccb);cursor:pointer;transition:width .2s}"
    + ".ml-dots button[aria-current=true]{background:var(--orange);width:26px}"
    + ".ml-car-wrap.sem .ml-car-btn,.ml-car-wrap.sem .ml-dots{display:none}";
  document.head.appendChild(st);

  // Carrossel: as memórias passam para o lado (setas, pontos e deslizar no telemóvel).
  function carrossel(box) {
    box.classList.add("ml-car");
    var wrap = el("div", "ml-car-wrap");
    box.parentNode.insertBefore(wrap, box);
    wrap.appendChild(box);
    var prev = el("button", "ml-car-btn ml-prev", "‹"), next = el("button", "ml-car-btn ml-next", "›"), dots = el("div", "ml-dots");
    prev.type = next.type = "button";
    prev.setAttribute("aria-label", L.prev);
    next.setAttribute("aria-label", L.next);
    wrap.appendChild(prev); wrap.appendChild(next); wrap.appendChild(dots);
    function passo() { var c = box.firstElementChild; return c ? c.getBoundingClientRect().width + 22 : box.clientWidth; }
    function posicoes() { return Math.max(1, box.children.length - Math.max(1, Math.round((box.clientWidth + 22) / passo())) + 1); }
    function ir(i) { box.scrollTo({ left: i * passo() }); }
    function marcar() {
      var n = posicoes(), i = Math.min(n - 1, Math.round(box.scrollLeft / passo()));
      [].forEach.call(dots.children, function (d, k) { d.setAttribute("aria-current", String(k === i)); });
      prev.disabled = i <= 0;
      next.disabled = i >= n - 1;
    }
    function atualizar() {
      var n = posicoes();
      wrap.classList.toggle("sem", n < 2);
      dots.textContent = "";
      for (var k = 0; k < n; k++) {
        var d = el("button");
        d.type = "button";
        d.setAttribute("aria-label", L.go + (k + 1));
        d.addEventListener("click", ir.bind(null, k));
        dots.appendChild(d);
      }
      box.scrollLeft = 0;
      marcar();
    }
    prev.addEventListener("click", function () { box.scrollBy({ left: -passo() }); });
    next.addEventListener("click", function () { box.scrollBy({ left: passo() }); });
    box.addEventListener("scroll", function () { window.requestAnimationFrame(marcar); });
    window.addEventListener("resize", atualizar);
    return atualizar;
  }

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
      mems.push({ nome: String(r.nome).trim(), destino: cap(String(r.destino || "")), quando: String(r.quando || "").trim(), memoria: String(r.memoria).trim(), dicas: String(r.dicas || "").trim(), foto: /^https:\/\//.test(String(r.foto || "")) ? String(r.foto) : "" });
    });

    if (home) {
      if (!mems.length) return;
      trocar();
      var g = document.getElementById("ml-home-cards");
      mems.slice(0, 6).forEach(function (m) { g.appendChild(card(m, false)); });
      home.hidden = false;
      carrossel(g)();
      var nav = document.getElementById("nav-ml");
      if (nav) nav.hidden = false;
    }

    if (lista) {
      if (!mems.length) { lista.appendChild(el("p", "ml-empty", L.none)); return; }
      var filtros = document.getElementById("ml-filtros");
      var atualizarCar = carrossel(lista);
      var destinos = [];
      mems.forEach(function (m) { if (destinos.indexOf(m.destino) < 0) destinos.push(m.destino); });
      destinos.sort();
      function mostrar(dest) {
        lista.textContent = "";
        mems.forEach(function (m) { if (!dest || m.destino === dest) lista.appendChild(card(m, true)); });
        [].forEach.call(filtros.children, function (b) { b.setAttribute("aria-pressed", String(b.dataset.dest === (dest || ""))); });
        atualizarCar();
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
