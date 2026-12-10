(() => {
  const btn = document.querySelector(".nav-toggle");
  const nav = document.getElementById("site-nav");
  if (!btn || !nav) return;

  const setOpen = (open) => {
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    nav.classList.toggle("is-open", open);
  };

  btn.addEventListener("click", () => {
    setOpen(btn.getAttribute("aria-expanded") !== "true");
  });

  nav.addEventListener("click", (event) => {
    if (event.target.closest("a")) setOpen(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setOpen(false);
  });
})();

// Botao flutuante do WhatsApp: aparece so depois que a pessoa sai do topo,
// para nao cobrir os botoes da primeira tela.
(() => {
  const fab = document.querySelector(".wa-float");
  if (!fab) return;
  const update = () => fab.classList.toggle("is-visible", window.scrollY > 420);
  update();
  window.addEventListener("scroll", update, { passive: true });
})();
