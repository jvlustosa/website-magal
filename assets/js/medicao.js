/* Medição do site danielmagal.com.br (mesma base do magalconcursos.com.br).
 *
 * Os IDs das ferramentas ficam em _config.yml (bloco "medicao"). Campo vazio = desligada.
 * Nada grava cookie antes do aceite (o GA4 roda em Consent Mode v2: sem aceite, só sinais
 * anônimos). Documentação completa em docs/medicao.md.
 *
 * Eventos enviados (GA4 / Meta / marcador no Clarity):
 *   generate_lead   clique em qualquer botão ou link do WhatsApp   publico, cta_location, origem (Meta: Lead)
 *   cta_click       outros botões e links internos                 cta_type, cta_location
 *   outbound_click  saída para Substack, Instagram, magalconcursos destino, cta_location
 *   section_view    seção 35% visível pela primeira vez            section
 *   scroll_depth    25 / 50 / 75 / 90 % da página                  percent
 */
(function () {
  var C = window.MEDICAO || {};
  var UTM = [
    "utm_source",
    "utm_medium",
    "utm_campaign",
    "utm_content",
    "utm_term",
    "fbclid",
    "gclid",
  ];

  function store(k, v) {
    try {
      if (v === undefined) return localStorage.getItem(k);
      if (v === null) return localStorage.removeItem(k);
      localStorage.setItem(k, v);
    } catch (e) {
      return null;
    }
  }

  /* ---------- origem do visitante: UTM ou site de onde veio (primeiro e último toque) ---------- */
  var qs = new URLSearchParams(location.search),
    atual = {};
  UTM.forEach(function (k) {
    if (qs.get(k)) atual[k] = qs.get(k);
  });
  if (!atual.utm_source && document.referrer) {
    try {
      var ref = new URL(document.referrer).hostname.replace(/^www\./, "");
      if (ref && ref !== location.hostname.replace(/^www\./, ""))
        atual.ref = ref;
    } catch (e) {}
  }
  if (Object.keys(atual).length) {
    atual.landing = new Date().toISOString().slice(0, 10);
    atual.pagina = location.pathname;
    if (!store("dm_first_touch"))
      store("dm_first_touch", JSON.stringify(atual));
    store("dm_last_touch", JSON.stringify(atual));
  }
  function toque(k) {
    try {
      return JSON.parse(store(k) || "{}");
    } catch (e) {
      return {};
    }
  }
  // texto curto da origem, ex.: "instagram/bio" ou "google"
  function origemTexto() {
    var o = toque("dm_last_touch");
    if (o.utm_source)
      return o.utm_source + (o.utm_medium ? "/" + o.utm_medium : "");
    if (o.gclid) return "google-ads";
    if (o.fbclid) return "meta";
    return o.ref || "";
  }
  // Coloca a origem no fim da mensagem pronta do WhatsApp, para o Daniel saber de onde veio cada conversa.
  function waComOrigem(a) {
    var orig = origemTexto();
    if (!orig) return;
    try {
      var u = new URL(a.href),
        t = u.searchParams.get("text") || "";
      if (t.indexOf("(origem:") > -1) return;
      // encodeURIComponent (espaço vira %20): o WhatsApp não lê o "+" como espaço em todo aparelho
      a.href =
        u.origin +
        u.pathname +
        "?text=" +
        encodeURIComponent(t + " (origem: " + orig + ")");
    } catch (e) {}
  }

  /* ---------- Google Analytics 4 (Consent Mode v2) ---------- */
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () {
    dataLayer.push(arguments);
  };
  gtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "denied",
    wait_for_update: 500,
  });
  if (C.ga4) {
    var s = document.createElement("script");
    // aceita o ID G-XXXX (GA4) ou o ID da "tag do Google" (GTM-XXXX)
    var tagGoogle = C.ga4.indexOf("GTM-") === 0;
    s.async = true;
    s.src =
      "https://www.googletagmanager.com/" +
      (tagGoogle ? "gtm.js" : "gtag/js") +
      "?id=" +
      C.ga4;
    document.head.appendChild(s);
    gtag("js", new Date());
    if (!tagGoogle) gtag("config", C.ga4);
  }
  if (C.gtm) {
    dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    var g = document.createElement("script");
    g.async = true;
    g.src = "https://www.googletagmanager.com/gtm.js?id=" + C.gtm;
    document.head.appendChild(g);
  }

  /* ---------- ferramentas que só carregam após o aceite ---------- */
  var ligado = false;
  function ligarMarketing() {
    if (ligado) return;
    ligado = true;
    gtag("consent", "update", {
      analytics_storage: "granted",
      ad_storage: "granted",
      ad_user_data: "granted",
      ad_personalization: "granted",
    });
    if (C.metaPixel) {
      !(function (f, b, e, v, n, t, s) {
        if (f.fbq) return;
        n = f.fbq = function () {
          n.callMethod
            ? n.callMethod.apply(n, arguments)
            : n.queue.push(arguments);
        };
        if (!f._fbq) f._fbq = n;
        n.push = n;
        n.loaded = !0;
        n.version = "2.0";
        n.queue = [];
        t = b.createElement(e);
        t.async = !0;
        t.src = v;
        s = b.getElementsByTagName(e)[0];
        s.parentNode.insertBefore(t, s);
      })(
        window,
        document,
        "script",
        "https://connect.facebook.net/en_US/fbevents.js",
      );
      fbq("init", C.metaPixel);
      fbq("track", "PageView");
    }
    if (C.clarity) {
      (function (c, l, a, r, i, t, y) {
        c[a] =
          c[a] ||
          function () {
            (c[a].q = c[a].q || []).push(arguments);
          };
        t = l.createElement(r);
        t.async = 1;
        t.src = "https://www.clarity.ms/tag/" + i;
        y = l.getElementsByTagName(r)[0];
        y.parentNode.insertBefore(t, y);
      })(window, document, "clarity", "script", C.clarity);
      var o = toque("dm_last_touch"),
        p = toque("dm_first_touch");
      if (o.utm_source) clarity("set", "utm_source", o.utm_source);
      if (o.utm_medium) clarity("set", "utm_medium", o.utm_medium);
      if (o.utm_campaign) clarity("set", "utm_campaign", o.utm_campaign);
      if (o.ref) clarity("set", "referrer", o.ref);
      if (p.utm_source || p.ref)
        clarity("set", "primeira_origem", p.utm_source || p.ref);
    }
  }

  /* ---------- envio de eventos ---------- */
  function evento(nome, params, meta) {
    params = params || {};
    if (C.ga4) gtag("event", nome, params);
    if (C.gtm) dataLayer.push(Object.assign({ event: nome }, params));
    if (meta && window.fbq) fbq("track", meta[0], meta[1] || {});
    if (window.clarity) clarity("event", nome);
  }

  /* ---------- aviso de cookies (LGPD) ---------- */
  var algumaFerramenta = C.ga4 || C.gtm || C.metaPixel || C.clarity;
  var escolha = store("dm_consent");
  if (escolha === "sim") ligarMarketing();
  var aviso = document.getElementById("cookies");
  if (aviso && algumaFerramenta && !escolha) {
    aviso.hidden = false;
    aviso.addEventListener("click", function (e) {
      var v = e.target.getAttribute("data-consent");
      if (!v) return;
      store("dm_consent", v);
      aviso.hidden = true;
      if (v === "sim") ligarMarketing();
    });
  }
  document.querySelectorAll("[data-rever-cookies]").forEach(function (b) {
    b.addEventListener("click", function () {
      store("dm_consent", null);
      location.reload();
    });
  });

  /* ---------- cliques ---------- */
  function secaoDe(el) {
    var s = el.closest("[data-secao]");
    if (s) return s.getAttribute("data-secao");
    if (el.closest(".site-header, header")) return "cabecalho";
    if (el.closest(".site-footer, footer")) return "rodape";
    if (el.closest("article")) return "texto";
    return "pagina";
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest("a");
    if (!a) return;
    var href = a.getAttribute("href") || "",
      local = secaoDe(a);
    if (href.indexOf("wa.me") > -1 || href.indexOf("whatsapp.com") > -1) {
      var publico = a.getAttribute("data-publico") || "geral";
      evento(
        "generate_lead",
        {
          lead_channel: "whatsapp",
          publico: publico,
          cta_location: local,
          cta_text: (a.textContent || "").trim().slice(0, 60),
          origem: origemTexto() || "direto",
        },
        ["Lead", { content_name: "WhatsApp " + publico }],
      );
      if (window.clarity) {
        clarity("set", "lead", publico);
        clarity("upgrade", "lead-whatsapp");
      }
      waComOrigem(a);
      return;
    }
    var host = "";
    try {
      host = new URL(a.href, location.href).hostname;
    } catch (err) {}
    if (host && host !== location.hostname) {
      evento("outbound_click", {
        destino: host.replace(/^www\./, ""),
        cta_location: local,
      });
    } else if (a.classList.contains("btn") || a.closest("nav")) {
      evento("cta_click", {
        cta_type: href.replace(/^#/, "") || "link",
        cta_location: local,
      });
    }
  });

  /* ---------- o que a pessoa leu ---------- */
  if ("IntersectionObserver" in window) {
    var vistos = {};
    var io = new IntersectionObserver(
      function (entradas) {
        entradas.forEach(function (en) {
          if (!en.isIntersecting) return;
          var nome = en.target.getAttribute("data-secao");
          if (vistos[nome]) return;
          vistos[nome] = 1;
          evento("section_view", { section: nome });
          io.unobserve(en.target);
        });
      },
      { threshold: 0.35 },
    );
    document.querySelectorAll("[data-secao]").forEach(function (s) {
      io.observe(s);
    });
  }

  var marcos = [25, 50, 75, 90],
    feitos = {};
  window.addEventListener(
    "scroll",
    function () {
      var h = document.documentElement,
        pct = ((h.scrollTop + innerHeight) / h.scrollHeight) * 100;
      marcos.forEach(function (m) {
        if (pct >= m && !feitos[m]) {
          feitos[m] = 1;
          evento("scroll_depth", { percent: m });
        }
      });
    },
    { passive: true },
  );
})();
