// Guarda cada pedido de orçamento numa folha Google e avisa a Marta por email (Apps Script).
window.registarPedido = function (tipo, dados) {
  try {
    var chave = tipo + JSON.stringify(dados);
    if (window.__ultimoPedido === chave) return;
    window.__ultimoPedido = chave;
    dados.tipo = tipo;
    dados.lingua = (document.documentElement.lang || "").indexOf("en") === 0 ? "en" : "pt";
    fetch("https://script.google.com/macros/s/AKfycbzRykb5ASMqtDPtPJvJjN-HGvwxWS6GWo1DefYr8ZHrM4fNacDGe1VmkQVu6Wdl9tEN/exec", {
      method: "POST", mode: "no-cors", keepalive: true,
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(dados)
    }).catch(function () {});
  } catch (e) {}
};
