/* Desplegables de toda la web: al bajar o subir con las flechas el resultado cambia al momento.
   El <select> sigue siendo el de siempre (valor y evento «change»); aquí solo se cambia la lista que se abre.
   En móviles y tabletas se deja la del sistema. */
(function () {
  if (window.matchMedia && matchMedia("(pointer: coarse)").matches) return;
  var cur = null, pn = null, typed = "", tm;
  function norm(t) { return String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim(); }
  function isSel(e) { return e && e.tagName === "SELECT" && !e.multiple && !e.disabled; }
  // al cambiar, muchas páginas se vuelven a dibujar: se recupera el desplegable por su id
  function live() { if (cur && !cur.isConnected) cur = cur.id ? document.getElementById(cur.id) : null; return cur; }
  function close() { if (pn) { pn.remove(); pn = null; } }
  function place() {
    if (!pn || !live()) return close();
    var r = cur.getBoundingClientRect(), W = window.innerWidth, H = window.innerHeight;
    if (r.bottom < 0 || r.top > H) return close();
    // pocas opciones y sitio a la derecha: en fila, a la altura del desplegable, sin tapar el resultado
    pn.classList.remove("fila");
    if (cur.options.length <= 8) { pn.classList.add("fila"); if (r.right + 8 + pn.offsetWidth + 12 > W) pn.classList.remove("fila"); }
    var w = pn.offsetWidth, h = pn.offsetHeight, side = r.right + 8 + w + 12 <= W; // al lado, para no tapar el resultado
    var x = side ? r.right + 8 : Math.max(8, Math.min(r.left, W - w - 8)), y = side ? (pn.classList.contains("fila") ? r.top + (r.height - h) / 2 : r.top) : r.bottom + 6;
    if (y + h > H - 8) y = side ? Math.max(8, H - 8 - h) : Math.max(8, r.top - h - 6);
    pn.style.left = Math.round(x) + "px"; pn.style.top = Math.round(y) + "px";
  }
  function draw() {
    if (!live()) return close();
    if (!pn) { pn = document.createElement("div"); pn.className = "dsp"; pn.setAttribute("role", "listbox"); document.body.appendChild(pn); }
    var top = pn.scrollTop; pn.textContent = "";
    [].forEach.call(cur.options, function (o, i) {
      var d = document.createElement("div"); d.setAttribute("role", "option"); d.textContent = o.textContent; d.setAttribute("data-i", i);
      d.setAttribute("aria-selected", String(i === cur.selectedIndex)); if (o.disabled) d.setAttribute("aria-disabled", "true");
      pn.appendChild(d);
    });
    place(); if (!pn) return;
    pn.scrollTop = top; var s = pn.children[cur.selectedIndex];
    if (s) { if (s.offsetTop < pn.scrollTop + 6) pn.scrollTop = s.offsetTop - 6; else if (s.offsetTop + s.offsetHeight > pn.scrollTop + pn.clientHeight - 6) pn.scrollTop = s.offsetTop + s.offsetHeight - pn.clientHeight + 6; }
  }
  function pick(i, step) {
    document.documentElement.classList.add("dsp-ya"); // sin animación de entrada en cada paso
    var n = cur.options.length; i = Math.max(0, Math.min(n - 1, i));
    while (cur.options[i] && cur.options[i].disabled && step) i += step;
    if (!cur.options[i] || cur.options[i].disabled || i === cur.selectedIndex) return;
    var y = window.pageYOffset; cur.selectedIndex = i;
    cur.dispatchEvent(new Event("input", { bubbles: true })); if (live()) cur.dispatchEvent(new Event("change", { bubbles: true }));
    if (live()) { cur.focus({ preventScroll: true }); if (window.pageYOffset !== y) window.scrollTo(0, y); }
    if (pn) draw();
  }
  document.addEventListener("mousedown", function (e) {
    if (pn && pn.contains(e.target)) {
      e.preventDefault(); var d = e.target.closest("[data-i]"); if (d && live() && e.button === 0) { var i = +d.getAttribute("data-i"); close(); pick(i); }
      return;
    }
    var s = isSel(e.target) ? e.target : null;
    if (!s || e.button !== 0) return close();
    e.preventDefault(); var was = pn && live() === s; close(); cur = s; s.focus({ preventScroll: true }); if (!was) draw();
  }, true);
  document.addEventListener("keydown", function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (!pn) { if (!isSel(e.target)) return; cur = e.target; }
    if (!live()) return close();
    var k = e.key, i = cur.selectedIndex, n = cur.options.length;
    if (k === "ArrowDown") pick(i + 1, 1); else if (k === "ArrowUp") pick(i - 1, -1);
    else if (k === "PageDown") pick(i + 6, 1); else if (k === "PageUp") pick(i - 6, -1);
    else if (pn && pn.classList.contains("fila") && k === "ArrowRight") pick(i + 1, 1); else if (pn && pn.classList.contains("fila") && k === "ArrowLeft") pick(i - 1, -1);
    else if (k === "Home") pick(0, 1); else if (k === "End") pick(n - 1, -1);
    else if (k === "Enter" || (k === " " && !typed)) { if (pn) close(); else draw(); }
    else if (k === "Escape" && pn) close();
    else if (k === "Tab") return close();
    else if (k.length === 1) {
      clearTimeout(tm); typed += norm(k) || " "; tm = setTimeout(function () { typed = ""; }, 700);
      for (var j = 0; j < n; j++) if (norm(cur.options[j].textContent).indexOf(typed) === 0) { pick(j); break; }
    } else return;
    e.preventDefault(); e.stopPropagation();
  }, true);
  window.addEventListener("scroll", function (e) { if (pn && e.target !== pn) place(); }, true);
  window.addEventListener("resize", place); window.addEventListener("hashchange", function () { close(); document.documentElement.classList.remove("dsp-ya"); }); window.addEventListener("blur", close);
})();
/* Menú lateral con las flechas: al bajar o subir se abre el apartado siguiente o el anterior.
   Vale tras pulsar un apartado o con el ratón encima del menú; en el resto de la página las flechas siguen desplazándola. */
(function () {
  var nav = document.querySelector('header.site nav[aria-label="Principal"]'), over = false, last = 0; if (!nav) return;
  function links() { return [].slice.call(nav.querySelectorAll(".menu a[href]")).filter(function (a) { return a.offsetParent; }); }
  nav.addEventListener("mouseenter", function () { over = true; }); nav.addEventListener("mouseleave", function () { over = false; });
  nav.addEventListener("click", function (e) { var a = e.target.closest("a"); if (a) a.focus({ preventScroll: true }); }); // Safari no da el foco al pulsar
  document.addEventListener("keydown", function (e) {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || (e.key !== "ArrowDown" && e.key !== "ArrowUp")) return;
    var f = document.activeElement, dentro = nav.contains(f);
    if (!dentro && !(over && (!f || f === document.body))) return;
    e.preventDefault(); if (e.repeat && Date.now() - last < 220) return; last = Date.now();
    var L = links(), i = L.indexOf(dentro ? f : null); if (i < 0) i = L.findIndex(function (a) { return a.getAttribute("aria-current") === "page"; });
    var a = L[e.key === "ArrowDown" ? Math.min(L.length - 1, i + 1) : Math.max(0, i - 1)]; if (!a || L.indexOf(a) === i) return;
    a.click(); a.focus({ preventScroll: true }); a.scrollIntoView({ block: "nearest" });
    setTimeout(function () { if (document.activeElement === document.body) a.focus({ preventScroll: true }); }, 60); // si la página quita el foco al dibujarse
  });
})();
