// Aplica el tema antes de pintar la página (evita un destello claro). En archivo aparte por la política de seguridad.
(function () {
  var t = localStorage.getItem("tema") === "light" ? "light" : "dark";
  var a = localStorage.getItem("acento") === "pink" ? "pink" : "gold";
  document.documentElement.setAttribute("data-theme", t);
  document.documentElement.setAttribute("data-accent", a);
})();
