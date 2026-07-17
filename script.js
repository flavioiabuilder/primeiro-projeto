/**
 * Observatório de Dados — Analista de Dados
 * JavaScript puro, progressivo: o conteúdo funciona sem JS e respeita prefers-reduced-motion.
 */

(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouch = window.matchMedia("(hover: none)").matches;
  const isMobile = window.matchMedia("(max-width: 768px)").matches;

  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));

  const header = $(".site-header");
  const THEME_KEY = "observatorio-theme";
  const EMAIL = "flavioalves.ti@gmail.com";

  /* --------------------------------------------------------------------------
     Ano no rodapé
     -------------------------------------------------------------------------- */
  const yearEl = $("#ano-atual");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* --------------------------------------------------------------------------
     Menu responsivo
     -------------------------------------------------------------------------- */
  const menuToggle = $(".menu-toggle");
  const mainNav = $(".main-nav");

  function closeMenu() {
    if (!menuToggle || !mainNav) return;
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Abrir menu de navegação");
    mainNav.classList.remove("is-open");
  }
  function openMenu() {
    menuToggle.setAttribute("aria-expanded", "true");
    menuToggle.setAttribute("aria-label", "Fechar menu de navegação");
    mainNav.classList.add("is-open");
  }

  if (menuToggle && mainNav) {
    menuToggle.addEventListener("click", function () {
      menuToggle.getAttribute("aria-expanded") === "true" ? closeMenu() : openMenu();
    });
    $$(".nav-link").forEach((l) => l.addEventListener("click", closeMenu));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenu(); });
    document.addEventListener("click", (e) => {
      if (mainNav.classList.contains("is-open") && !mainNav.contains(e.target) && !menuToggle.contains(e.target)) closeMenu();
    });
  }

  /* --------------------------------------------------------------------------
     Rolagem suave
     -------------------------------------------------------------------------- */
  $$('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      const targetId = this.getAttribute("href");
      if (!targetId || targetId === "#") return;
      const target = document.querySelector(targetId);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
      history.pushState(null, "", targetId);
      target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
    });
  });

  /* --------------------------------------------------------------------------
     Seção ativa + barra de progresso de rolagem
     -------------------------------------------------------------------------- */
  const navLinks = $$(".nav-link");
  const sections = $$("main section[id]");
  const progressBar = $(".scroll-progress-bar");

  function onScroll() {
    const scrollPos = window.scrollY + (header ? header.offsetHeight : 0) + 56;
    let currentId = "";
    sections.forEach((s) => { if (s.offsetTop <= scrollPos) currentId = s.id; });
    navLinks.forEach((link) => {
      const active = link.getAttribute("href") === "#" + currentId;
      link.classList.toggle("is-active", active);
      active ? link.setAttribute("aria-current", "location") : link.removeAttribute("aria-current");
    });
    if (progressBar) {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      progressBar.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + "%";
    }
  }

  let ticking = false;
  window.addEventListener("scroll", function () {
    if (!ticking) { requestAnimationFrame(() => { onScroll(); ticking = false; }); ticking = true; }
  }, { passive: true });
  onScroll();

  /* --------------------------------------------------------------------------
     Copiar e-mail
     -------------------------------------------------------------------------- */
  const copyEmailBtn = $(".btn-copy-email");
  const emailLink = $("#email-link");
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener("click", async function () {
      const email = emailLink?.href?.replace(/^mailto:/i, "") || EMAIL;
      const done = () => {
        copyEmailBtn.textContent = "Copiado!";
        copyEmailBtn.classList.add("is-copied");
        copyEmailBtn.setAttribute("aria-label", "E-mail copiado");
        setTimeout(() => {
          copyEmailBtn.textContent = "Copiar";
          copyEmailBtn.classList.remove("is-copied");
          copyEmailBtn.setAttribute("aria-label", "Copiar endereço de e-mail");
        }, 2000);
      };
      try { await navigator.clipboard.writeText(email); done(); }
      catch {
        const ta = document.createElement("textarea");
        ta.value = email; ta.style.position = "absolute"; ta.style.left = "-9999px";
        document.body.appendChild(ta); ta.select();
        try { document.execCommand("copy"); } catch (_) {}
        document.body.removeChild(ta); done();
      }
    });
  }

  /* --------------------------------------------------------------------------
     Baixar currículo (PDF via impressão)
     -------------------------------------------------------------------------- */
  $$('[data-action="download-cv"]').forEach((btn) => {
    btn.addEventListener("click", () => window.print());
  });

  /* --------------------------------------------------------------------------
     Tema claro / escuro (escuro é o padrão)
     -------------------------------------------------------------------------- */
  const themeToggle = $(".theme-toggle");
  function applyTheme(theme) {
    if (theme === "light") document.documentElement.setAttribute("data-theme", "light");
    else document.documentElement.removeAttribute("data-theme");
  }
  const storedTheme = localStorage.getItem(THEME_KEY);
  if (storedTheme === "light") applyTheme("light");
  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      const isLight = document.documentElement.getAttribute("data-theme") === "light";
      const next = isLight ? "dark" : "light";
      applyTheme(next);
      localStorage.setItem(THEME_KEY, next);
    });
  }

  /* --------------------------------------------------------------------------
     Filtros do portfólio
     -------------------------------------------------------------------------- */
  const filterBtns = $$(".filter-btn");
  const projectCards = $$(".project-card");
  const portfolioEmpty = $("#portfolio-empty");

  function filterProjects(category) {
    let visible = 0;
    projectCards.forEach((card) => {
      const show = category === "todos" || card.getAttribute("data-category") === category;
      card.classList.toggle("is-hidden", !show);
      if (show) visible++;
    });
    if (portfolioEmpty) portfolioEmpty.classList.toggle("visually-hidden", visible !== 0);
  }
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", function () {
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });
      filterProjects(btn.getAttribute("data-filter"));
    });
  });

  /* --------------------------------------------------------------------------
     Método — fluxo interativo (padrão de abas)
     -------------------------------------------------------------------------- */
  const flowSteps = $$(".flow-step");
  const flowPanels = $$(".flow-panel");

  function selectStep(index) {
    flowSteps.forEach((step, i) => {
      const active = i === index;
      step.classList.toggle("is-active", active);
      step.setAttribute("aria-selected", String(active));
      step.tabIndex = active ? 0 : -1;
    });
    flowPanels.forEach((panel, i) => { panel.hidden = i !== index; });
  }
  flowSteps.forEach((step, i) => {
    step.addEventListener("click", () => selectStep(i));
    step.addEventListener("keydown", (e) => {
      let next = null;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (i + 1) % flowSteps.length;
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (i - 1 + flowSteps.length) % flowSteps.length;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = flowSteps.length - 1;
      if (next !== null) { e.preventDefault(); selectStep(next); flowSteps[next].focus(); }
    });
  });

  /* --------------------------------------------------------------------------
     Revelação por rolagem
     -------------------------------------------------------------------------- */
  const revealEls = $$(".reveal");
  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const obs = new IntersectionObserver((entries, o) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add("is-visible"); o.unobserve(entry.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -48px 0px" });
    revealEls.forEach((el) => obs.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* --------------------------------------------------------------------------
     Sparklines desenhados progressivamente
     -------------------------------------------------------------------------- */
  const sparkPaths = $$(".spark path");
  sparkPaths.forEach((p) => {
    try {
      const len = p.getTotalLength();
      p.style.strokeDasharray = len;
      p.style.strokeDashoffset = prefersReducedMotion ? 0 : len;
    } catch (_) {}
  });
  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const sObs = new IntersectionObserver((entries, o) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const p = entry.target;
          p.style.transition = "stroke-dashoffset 1.4s cubic-bezier(0.22, 1, 0.36, 1)";
          p.style.strokeDashoffset = "0";
          o.unobserve(p);
        }
      });
    }, { threshold: 0.5 });
    sparkPaths.forEach((p) => sObs.observe(p));
  }

  /* --------------------------------------------------------------------------
     Iluminação suave seguindo o cursor (desktop apenas)
     -------------------------------------------------------------------------- */
  if (!isTouch && !prefersReducedMotion) {
    $$(".glow").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", (e.clientX - r.left) + "px");
        card.style.setProperty("--my", (e.clientY - r.top) + "px");
      });
    });
  }

  /* --------------------------------------------------------------------------
     Rede de dados animada no hero (Canvas), reativa ao cursor
     -------------------------------------------------------------------------- */
  function initNetwork() {
    const canvas = $(".hero-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0, h = 0, dpr = 1, nodes = [], raf = null, running = false;
    const mouse = { x: null, y: null };
    const COUNT = isMobile ? 22 : 52;
    const LINK_DIST = isMobile ? 96 : 132;
    const styles = getComputedStyle(document.documentElement);
    const line = (styles.getPropertyValue("--accent-cyan") || "#38e1ff").trim();

    function hexToRgb(hex) {
      const m = hex.replace("#", "");
      const v = m.length === 3 ? m.split("").map((c) => c + c).join("") : m;
      const n = parseInt(v, 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const rgb = /^#/.test(line) ? hexToRgb(line) : [56, 225, 255];

    function resize() {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width; h = rect.height;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function seed() {
      nodes = [];
      for (let i = 0; i < COUNT; i++) {
        nodes.push({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.22, vy: (Math.random() - 0.5) * 0.22 });
      }
    }
    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (const n of nodes) {
        n.x += n.vx; n.y += n.vy;
        if (n.x < 0 || n.x > w) n.vx *= -1;
        if (n.y < 0 || n.y > h) n.vy *= -1;
        if (mouse.x != null) {
          const dx = mouse.x - n.x, dy = mouse.y - n.y, d = Math.hypot(dx, dy);
          if (d < 150 && d > 0.01) { n.x += (dx / d) * 0.4; n.y += (dy / d) * 0.4; }
        }
      }
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i], b = nodes[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < LINK_DIST) {
            const o = (1 - d / LINK_DIST) * 0.4;
            ctx.strokeStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${o})`;
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
      }
      for (const n of nodes) {
        let glow = 0;
        if (mouse.x != null) { const d = Math.hypot(mouse.x - n.x, mouse.y - n.y); if (d < 150) glow = 1 - d / 150; }
        ctx.fillStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${0.35 + glow * 0.5})`;
        ctx.beginPath(); ctx.arc(n.x, n.y, 1.5 + glow * 1.8, 0, Math.PI * 2); ctx.fill();
      }
    }
    function loop() { draw(); raf = requestAnimationFrame(loop); }
    function start() { if (!running && !prefersReducedMotion) { running = true; raf = requestAnimationFrame(loop); } }
    function stop() { running = false; if (raf) { cancelAnimationFrame(raf); raf = null; } }

    resize(); seed();

    if (prefersReducedMotion) {
      draw(); // frame estático, sem animação
    } else {
      const hero = $(".hero");
      const heroObs = new IntersectionObserver((entries) => {
        entries.forEach((e) => { e.isIntersecting ? start() : stop(); });
      }, { threshold: 0.05 });
      if (hero) heroObs.observe(hero);
      else start();

      document.addEventListener("visibilitychange", () => { document.hidden ? stop() : start(); });

      const heroEl = $(".hero");
      if (heroEl && !isTouch) {
        heroEl.addEventListener("pointermove", (e) => {
          const r = canvas.getBoundingClientRect();
          mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
        });
        heroEl.addEventListener("pointerleave", () => { mouse.x = null; mouse.y = null; });
      }
    }

    let resizeTimer = null;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => { resize(); seed(); if (prefersReducedMotion) draw(); }, 200);
    });
  }
  initNetwork();

})();
