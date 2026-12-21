(() => {
  // Prefetch cache for zero-flash SPA-like tab navigation
  const pageCache = new Map();
  let toastTimer = null;
  let researchShowcaseApi = null;
  let outsidePointerArmed = false;

  function showToast(message) {
    let toast = document.getElementById("toast-banner");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "toast-banner";
      toast.className = "toast-banner";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      toast.innerHTML =
        '<svg class="toast-check" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>' +
        '<span class="toast-text"></span>';
      document.body.appendChild(toast);
    }
    toast.querySelector(".toast-text").textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2000);
  }

  function ensureGlobalModals() {
    if (!document.getElementById("lightbox")) {
      const lb = document.createElement("div");
      lb.id = "lightbox";
      lb.className = "lightbox";
      lb.setAttribute("role", "dialog");
      lb.setAttribute("aria-modal", "true");
      lb.setAttribute("aria-label", "Image preview");
      lb.innerHTML =
        '<div class="lightbox-inner">' +
        '<button id="lightbox-close" class="lightbox-close" type="button" aria-label="Close preview">&times;</button>' +
        '<img id="lightbox-img" src="" alt="" />' +
        '<p id="lightbox-caption" class="lightbox-caption"></p>' +
        "</div>";
      document.body.appendChild(lb);
    }
    if (!document.getElementById("video-modal")) {
      const vm = document.createElement("div");
      vm.id = "video-modal";
      vm.className = "lightbox";
      vm.setAttribute("role", "dialog");
      vm.setAttribute("aria-modal", "true");
      vm.setAttribute("aria-label", "Supplementary video viewer");
      vm.innerHTML =
        '<div class="lightbox-inner video-modal-inner">' +
        '<button id="video-close" class="lightbox-close" type="button" aria-label="Close video">&times;</button>' +
        '<video id="video-player" class="video-player" controls playsinline preload="metadata"></video>' +
        '<div class="video-toolbar">' +
        '<div class="video-controls-group">' +
        '<span class="video-ctrl-label">Speed</span>' +
        '<button class="video-ctrl-btn" type="button" data-video-speed="0.5">0.5&times;</button>' +
        '<button class="video-ctrl-btn active" type="button" data-video-speed="1">1&times;</button>' +
        '<button class="video-ctrl-btn" type="button" data-video-speed="1.5">1.5&times;</button>' +
        '<button class="video-ctrl-btn" type="button" data-video-speed="2">2&times;</button>' +
        '<button id="video-loop-btn" class="video-ctrl-btn" type="button" aria-pressed="false">Loop</button>' +
        "</div>" +
        '<a id="video-download" class="action-chip" href="#" download>Download MP4</a>' +
        "</div>" +
        '<p id="video-caption" class="lightbox-caption"></p>' +
        "</div>";
      document.body.appendChild(vm);
    }
  }

  // Sliding active tab indicator
  function updateNavIndicator(instant = false) {
    const nav = document.querySelector(".nav-links");
    if (!nav) return;
    const active = nav.querySelector("a.active");
    if (!active) return;

    let ind = nav.querySelector(".nav-indicator");
    if (!ind) {
      ind = document.createElement("span");
      ind.className = "nav-indicator";
      ind.setAttribute("aria-hidden", "true");
      nav.prepend(ind);
      nav.classList.add("has-indicator");
    }

    const prevTransition = ind.style.transition;
    if (instant) ind.style.transition = "none";
    ind.style.width = `${active.offsetWidth}px`;
    ind.style.transform = `translateX(${active.offsetLeft}px)`;
    ind.style.opacity = "1";
    if (instant) {
      void ind.offsetWidth;
      ind.style.transition = prevTransition || "";
    }
  }

  // Top spectrum scroll progress bar
  function updateScrollProgress() {
    const docEl = document.documentElement;
    const maxScroll = Math.max(1, docEl.scrollHeight - window.innerHeight);
    const ratio = window.scrollY <= 4 ? 0.14 : Math.min(1, 0.14 + 0.86 * (window.scrollY / maxScroll));
    docEl.style.setProperty("--scroll-progress", ratio.toFixed(4));
  }

  // Global modal listeners (bind once)
  function initGlobalModals() {
    ensureGlobalModals();
    const lightbox = document.getElementById("lightbox");
    const lbClose = document.getElementById("lightbox-close");
    if (lightbox && !lightbox.dataset.bound) {
      lightbox.dataset.bound = "1";
      if (lbClose) lbClose.addEventListener("click", () => lightbox.classList.remove("open"));
      lightbox.addEventListener("click", (e) => {
        if (e.target === lightbox) lightbox.classList.remove("open");
      });
    }

    const videoModal = document.getElementById("video-modal");
    const videoPlayer = document.getElementById("video-player");
    const videoClose = document.getElementById("video-close");
    const loopBtn = document.getElementById("video-loop-btn");
    if (videoModal && videoPlayer && !videoModal.dataset.bound) {
      videoModal.dataset.bound = "1";
      const closeVideo = () => {
        videoPlayer.pause();
        videoModal.classList.remove("open");
      };
      const setSpeed = (rate) => {
        videoPlayer.playbackRate = rate;
        videoModal.querySelectorAll("[data-video-speed]").forEach((b) => {
          b.classList.toggle("active", Number(b.dataset.videoSpeed) === rate);
        });
      };
      videoModal.querySelectorAll("[data-video-speed]").forEach((b) => {
        b.addEventListener("click", () => setSpeed(Number(b.dataset.videoSpeed)));
      });
      if (loopBtn) {
        loopBtn.addEventListener("click", () => {
          videoPlayer.loop = !videoPlayer.loop;
          loopBtn.classList.toggle("active", videoPlayer.loop);
          loopBtn.setAttribute("aria-pressed", String(videoPlayer.loop));
        });
      }
      if (videoClose) videoClose.addEventListener("click", closeVideo);
      videoModal.addEventListener("click", (e) => {
        if (e.target === videoModal) closeVideo();
      });
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          if (lightbox && lightbox.classList.contains("open")) {
            lightbox.classList.remove("open");
            return;
          }
          if (videoModal.classList.contains("open")) {
            closeVideo();
            return;
          }
          if (researchShowcaseApi && researchShowcaseApi.isOpen()) {
            researchShowcaseApi.close({ updateHash: true, scroll: false });
          }
        }
      });
    }
  }

  // Staggered scroll reveal for cards & list items inside <main>
  let revealObserver = null;
  function initScrollReveal(root) {
    if (revealObserver) revealObserver.disconnect();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const targets = root.querySelectorAll(
      ".card, .pub-card, .project-card, .award-card, .research-vision, .research-switch-grid, .stats-strip"
    );
    if (reduced || !("IntersectionObserver" in window)) return;

    const vh = window.innerHeight || 900;
    let belowIdx = 0;
    revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.06, rootMargin: "0px 0px -24px 0px" }
    );

    targets.forEach((el) => {
      const rect = el.getBoundingClientRect();
      // Keep above-the-fold elements immediately visible (only animate items below initial fold)
      if (rect.top > vh * 0.92) {
        el.classList.add("reveal-item");
        el.style.transitionDelay = `${Math.min(belowIdx * 45, 180)}ms`;
        belowIdx += 1;
        revealObserver.observe(el);
      }
    });
  }

  // Bind all per-page interactive widgets inside <main>
  function initPageInteractions() {
    const main = document.querySelector("main.container");
    if (!main) return;

    // 1. Show all news interactive arrow toggle
    const newsToggle = main.querySelector("#news-toggle");
    if (newsToggle) {
      let expanded = false;
      const labelEl = newsToggle.querySelector(".news-expand-label");
      newsToggle.addEventListener("click", () => {
        expanded = !expanded;
        main.querySelectorAll(".news-item.extra-news").forEach((el) => {
          el.classList.toggle("is-hidden", !expanded);
        });
        newsToggle.classList.toggle("expanded", expanded);
        newsToggle.setAttribute("aria-expanded", String(expanded));
        if (labelEl) {
          labelEl.textContent = expanded ? "Show less" : "Show all news";
        }
        updateScrollProgress();
      });
    }

    // 2. Research Topics & Expertise 2-tab toggle (none active = show both)
    researchShowcaseApi = null;
    const researchBtns = main.querySelectorAll(".research-switch-btn[data-research-filter]");
    const researchSecs = main.querySelectorAll("[data-research-section]");
    let ensureTopicsVisible = () => {};
    if (researchBtns.length && researchSecs.length) {
      let activeRes = null;
      const applyResearchFilter = () => {
        researchBtns.forEach((btn) => {
          const on = btn.dataset.researchFilter === activeRes;
          btn.classList.toggle("active", on);
          btn.setAttribute("aria-pressed", String(on));
        });
        researchSecs.forEach((sec) => {
          const key = sec.dataset.researchSection;
          sec.classList.toggle("hidden-section", Boolean(activeRes && activeRes !== key));
        });
        updateScrollProgress();
      };
      ensureTopicsVisible = () => {
        if (activeRes === "expertise") {
          activeRes = null;
          applyResearchFilter();
        }
      };
      researchBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          const next = btn.dataset.researchFilter;
          activeRes = activeRes === next ? null : next;
          applyResearchFilter();
        });
      });
      applyResearchFilter();
    }

    // 2b. Research 2x2 Card Grid <-> Split Detail Showcase
    const gridView = main.querySelector("#research-grid-view");
    const detailView = main.querySelector("#research-detail-view");
    const showcaseWrap = main.querySelector(".research-showcase-wrap");
    if (gridView && detailView) {
      const panels = detailView.querySelectorAll(".showcase-panel[data-topic-panel]");
      const pillBtns = detailView.querySelectorAll(".showcase-pill-btn[data-open-topic]");

      const scrollShowcaseIntoView = (behavior = "smooth", force = false) => {
        if (!showcaseWrap) return;
        const headerEl = document.querySelector(".site-header");
        const headerOffset = (headerEl ? headerEl.offsetHeight : 68) + 16;
        const rect = showcaseWrap.getBoundingClientRect();
        if (force || rect.top < headerOffset - 8 || rect.top > window.innerHeight * 0.52) {
          const top = Math.max(0, rect.top + window.scrollY - headerOffset);
          window.scrollTo({ top, behavior });
        }
      };

      const openTopic = (topicId, opts = {}) => {
        const {
          updateHash = true,
          pushHash = false,
          scroll = true,
          forceScroll = false,
          scrollBehavior = "smooth",
        } = opts;
        const targetPanel = detailView.querySelector(`.showcase-panel[data-topic-panel="${topicId}"]`);
        if (!targetPanel) return false;

        ensureTopicsVisible();
        const wasOpen = !detailView.classList.contains("is-hidden");
        gridView.classList.add("is-hidden");
        detailView.classList.remove("is-hidden");

        panels.forEach((p) => {
          const match = p.dataset.topicPanel === topicId;
          p.classList.toggle("is-hidden", !match);
          if (match) {
            p.style.animation = "none";
            void p.offsetWidth;
            p.style.animation = "";
          }
        });

        pillBtns.forEach((b) => {
          const active = b.dataset.openTopic === topicId;
          b.classList.toggle("active", active);
          b.setAttribute("aria-selected", String(active));
        });

        if (updateHash) {
          const nextHash = `#${topicId}`;
          if (window.location.hash !== nextHash) {
            try {
              if (pushHash && !wasOpen) {
                history.pushState({ href: window.location.pathname + window.location.search + nextHash }, "", nextHash);
              } else {
                history.replaceState(history.state, "", nextHash);
              }
            } catch {}
          }
        }

        if (scroll) scrollShowcaseIntoView(scrollBehavior, forceScroll);
        updateScrollProgress();
        return true;
      };

      const closeTopic = (opts = {}) => {
        const { updateHash = true, scroll = false } = opts;
        if (detailView.classList.contains("is-hidden")) return;

        detailView.classList.add("is-hidden");
        gridView.classList.remove("is-hidden");
        gridView.style.animation = "none";
        void gridView.offsetWidth;
        gridView.style.animation = "";

        if (updateHash && /^#focus-[1-4]$/.test(window.location.hash)) {
          try {
            history.replaceState(history.state, "", window.location.pathname + window.location.search);
          } catch {}
        }

        if (scroll) scrollShowcaseIntoView("smooth", true);
        updateScrollProgress();
      };

      main.querySelectorAll(".project-card[data-open-topic]").forEach((card) => {
        const id = card.dataset.openTopic;
        card.addEventListener("click", () => openTopic(id, { updateHash: true, pushHash: true, scroll: true }));
        card.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openTopic(id, { updateHash: true, pushHash: true, scroll: true });
          }
        });
      });

      pillBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          openTopic(btn.dataset.openTopic, { updateHash: true, pushHash: false, scroll: false });
        });
      });

      detailView.querySelectorAll("[data-close-topic]").forEach((btn) => {
        const isBottom = btn.classList.contains("showcase-bottom-back");
        btn.addEventListener("click", () => closeTopic({ updateHash: true, scroll: isBottom }));
      });

      researchShowcaseApi = {
        isOpen: () => !detailView.classList.contains("is-hidden"),
        open: openTopic,
        close: closeTopic,
      };

      if (/^#focus-[1-4]$/.test(window.location.hash)) {
        const initId = window.location.hash.slice(1);
        openTopic(initId, {
          updateHash: false,
          scroll: true,
          forceScroll: true,
          scrollBehavior: "instant",
        });
        requestAnimationFrame(() => scrollShowcaseIntoView("instant", true));
      }
    }

    // 3. Achievements 5-stat toggle filters (none active = show all)
    const statBtns = main.querySelectorAll(".stat-btn[data-filter]");
    const sections = main.querySelectorAll("[data-category]");
    const journalCards = main.querySelectorAll('[data-category="journals"] .pub-card');
    if (statBtns.length && sections.length) {
      let activeFilter = null;
      const applyFilter = () => {
        statBtns.forEach((b) => {
          const isOn = b.dataset.filter === activeFilter;
          b.classList.toggle("active", isOn);
          b.setAttribute("aria-pressed", String(isOn));
        });
        sections.forEach((sec) => {
          const cat = sec.dataset.category;
          const show =
            !activeFilter ||
            cat === activeFilter ||
            ((activeFilter === "first-author" || activeFilter === "front-cover") && cat === "journals");
          sec.classList.toggle("hidden-section", !show);
        });
        journalCards.forEach((card) => {
          let showCard = true;
          if (activeFilter === "first-author") {
            showCard = card.dataset.firstAuthor === "true";
          } else if (activeFilter === "front-cover") {
            showCard = card.dataset.frontCover === "true";
          }
          card.classList.toggle("hidden-section", !showCard);
        });
        main.querySelectorAll('[data-category="journals"] .year-group').forEach((grp) => {
          const hasVisible = grp.querySelector(".pub-card:not(.hidden-section)") !== null;
          grp.classList.toggle("hidden-section", !hasVisible);
        });
        updateScrollProgress();
      };
      statBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          const next = btn.dataset.filter;
          activeFilter = activeFilter === next ? null : next;
          applyFilter();
        });
      });
      applyFilter();
    }

    // 4. BibTeX toggle & copy with toast
    main.querySelectorAll("[data-bib-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-bib-toggle");
        const box = document.getElementById(id);
        if (box) box.classList.toggle("open");
      });
    });

    main.querySelectorAll("[data-copy-target]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const id = btn.getAttribute("data-copy-target");
        const el = document.getElementById(id);
        if (!el) return;
        try {
          await navigator.clipboard.writeText(el.textContent.trim());
          const orig = btn.textContent;
          btn.textContent = "Copied!";
          showToast("BibTeX copied to clipboard");
          setTimeout(() => { btn.textContent = orig; }, 1400);
        } catch {
          btn.textContent = "Select & Copy";
        }
      });
    });

    // 5. Copy email button on Contact page with toast
    main.querySelectorAll("[data-copy-text]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const text = btn.getAttribute("data-copy-text");
        try {
          await navigator.clipboard.writeText(text);
          const orig = btn.textContent;
          btn.textContent = "Copied!";
          showToast(`Copied ${text}`);
          setTimeout(() => { btn.textContent = orig; }, 1400);
        } catch {
          btn.textContent = text;
        }
      });
    });

    // 6. Image Lightbox triggers
    const lightbox = document.getElementById("lightbox");
    const lbImg = document.getElementById("lightbox-img");
    const lbCap = document.getElementById("lightbox-caption");
    if (lightbox && lbImg && lbCap) {
      main.querySelectorAll("[data-lightbox]").forEach((trigger) => {
        trigger.addEventListener("click", () => {
          const img = trigger.querySelector("img");
          if (!img) return;
          lbImg.src = img.src;
          lbImg.alt = img.alt;
          lbCap.textContent = trigger.getAttribute("data-caption") || img.alt;
          lightbox.classList.add("open");
        });
      });
    }

    // 7. Interactive Video Lightbox triggers
    const videoModal = document.getElementById("video-modal");
    const videoPlayer = document.getElementById("video-player");
    const videoCap = document.getElementById("video-caption");
    const videoDownload = document.getElementById("video-download");
    if (videoModal && videoPlayer) {
      main.querySelectorAll("[data-video-src]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const src = btn.getAttribute("data-video-src");
          const cap = btn.getAttribute("data-video-caption") || "";
          if (!src) return;
          if (videoPlayer.getAttribute("src") !== src) {
            videoPlayer.setAttribute("src", src);
          }
          if (videoCap) videoCap.textContent = cap;
          if (videoDownload) videoDownload.setAttribute("href", src);
          videoPlayer.currentTime = 0;
          videoPlayer.playbackRate = 1;
          videoModal.querySelectorAll("[data-video-speed]").forEach((b) => {
            b.classList.toggle("active", Number(b.dataset.videoSpeed) === 1);
          });
          videoModal.classList.add("open");
          videoPlayer.play().catch(() => {});
        });
      });
    }

    initScrollReveal(main);
    updateScrollProgress();
  }

  // Zero-flash SPA router for internal HTML pages (works over http/https; gracefully falls back on file://)
  function isInternalHtmlLink(a) {
    if (!a || !a.href) return false;
    if (a.target === "_blank" || a.hasAttribute("download")) return false;
    const raw = a.getAttribute("href") || "";
    if (!raw || raw.startsWith("#") || raw.startsWith("mailto:") || raw.startsWith("tel:")) return false;
    try {
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin) return false;
      const p = url.pathname.toLowerCase();
      if (p.endsWith(".pdf") || p.endsWith(".mp4") || p.endsWith(".jpg") || p.endsWith(".png")) return false;
      return p === "/" || p.endsWith(".html");
    } catch {
      return false;
    }
  }

  function normalizePageKey(urlObj) {
    const p = urlObj.pathname;
    if (p === "/" || p.endsWith("/")) return `${urlObj.origin}/index.html`;
    return `${urlObj.origin}${p}`;
  }

  async function fetchPageHtml(key) {
    if (pageCache.has(key)) return pageCache.get(key);
    const resp = await fetch(key, { credentials: "same-origin" });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const html = await resp.text();
    pageCache.set(key, html);
    return html;
  }

  function syncActiveNav(urlObj) {
    let targetFile = urlObj.pathname.split("/").pop() || "index.html";
    if (targetFile === "") targetFile = "index.html";
    document.querySelectorAll(".nav-links a").forEach((link) => {
      const hrefFile = (link.getAttribute("href") || "").split("#")[0].split("?")[0] || "index.html";
      link.classList.toggle("active", hrefFile === targetFile);
    });
    updateNavIndicator(false);
  }

  let isNavigating = false;
  async function navigateTo(href, pushHistory = true) {
    if (window.location.protocol === "file:") {
      window.location.href = href;
      return;
    }
    const urlObj = new URL(href, window.location.href);
    const currentKey = normalizePageKey(new URL(window.location.href));
    const nextKey = normalizePageKey(urlObj);

    if (currentKey === nextKey) {
      if (researchShowcaseApi) {
        if (/^#focus-[1-4]$/.test(urlObj.hash)) {
          researchShowcaseApi.open(urlObj.hash.slice(1), {
            updateHash: pushHistory,
            pushHash: pushHistory,
            scroll: true,
          });
          return;
        }
        if (!urlObj.hash && researchShowcaseApi.isOpen()) {
          researchShowcaseApi.close({ updateHash: pushHistory, scroll: false });
          window.scrollTo({ top: 0, behavior: "smooth" });
          return;
        }
      }
      if (urlObj.hash) {
        const target = document.querySelector(urlObj.hash);
        if (target) target.scrollIntoView({ behavior: "smooth" });
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      return;
    }

    if (isNavigating) return;
    isNavigating = true;
    const currentMain = document.querySelector("main.container");

    try {
      const [html] = await Promise.all([
        fetchPageHtml(nextKey),
        new Promise((resolve) => {
          if (currentMain) currentMain.classList.add("spa-exit");
          setTimeout(resolve, 140);
        }),
      ]);

      const doc = new DOMParser().parseFromString(html, "text/html");
      const nextMain = doc.querySelector("main.container");
      if (!nextMain || !currentMain) {
        window.location.href = href;
        return;
      }

      document.title = doc.title || document.title;
      currentMain.replaceWith(nextMain);
      nextMain.classList.add("spa-enter");

      if (pushHistory) {
        history.pushState({ href: urlObj.href }, "", urlObj.href);
      }
      syncActiveNav(urlObj);

      initPageInteractions();

      if (urlObj.hash && !/^#focus-[1-4]$/.test(urlObj.hash)) {
        const anchor = document.querySelector(urlObj.hash);
        if (anchor) {
          anchor.scrollIntoView({ behavior: "instant" });
        } else {
          window.scrollTo(0, 0);
        }
      } else if (!urlObj.hash) {
        window.scrollTo(0, 0);
      }

      // Send virtual pageview to Google Analytics / Google Tag
      if (typeof window.gtag === "function") {
        window.gtag("event", "page_view", {
          page_title: document.title,
          page_location: window.location.href,
          page_path: window.location.pathname,
        });
      }
    } catch {
      window.location.href = href;
    } finally {
      isNavigating = false;
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    // Seed current page into cache
    if (window.location.protocol !== "file:") {
      pageCache.set(normalizePageKey(new URL(window.location.href)), document.documentElement.outerHTML);
    }

    initGlobalModals();
    initPageInteractions();
    updateNavIndicator(true);
    window.addEventListener("resize", () => updateNavIndicator(true));
    window.addEventListener("scroll", updateScrollProgress, { passive: true });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => updateNavIndicator(true));
    }

    // Dismiss expanded Research detail view when clicking anywhere outside .showcase-shell
    document.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 || !researchShowcaseApi || !researchShowcaseApi.isOpen()) {
        outsidePointerArmed = false;
        return;
      }
      const insideIgnored = e.target.closest(
        "#research-detail-view, #lightbox, #video-modal, a, button, input, textarea, select, .project-card"
      );
      outsidePointerArmed = !insideIgnored;
    });

    document.addEventListener("click", (e) => {
      if (!outsidePointerArmed) return;
      outsidePointerArmed = false;
      if (e.button !== 0 || !researchShowcaseApi || !researchShowcaseApi.isOpen()) return;
      const sel = window.getSelection && window.getSelection();
      if (sel && sel.toString().trim().length > 0) return;
      const insideIgnored = e.target.closest(
        "#research-detail-view, #lightbox, #video-modal, a, button, input, textarea, select, .project-card"
      );
      if (!insideIgnored) {
        researchShowcaseApi.close({ updateHash: true, scroll: false });
      }
    });

    // Delegate internal link clicks for instant zero-flash transitions
    document.addEventListener("click", (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      const a = e.target.closest("a[href]");
      if (!isInternalHtmlLink(a)) return;
      if (window.location.protocol === "file:") return;
      e.preventDefault();
      navigateTo(a.href, true);
    });

    // Hover prefetch so clicks feel 0ms instantaneous
    document.addEventListener("pointerenter", (e) => {
      if (window.location.protocol === "file:") return;
      const a = e.target.closest && e.target.closest("a[href]");
      if (!isInternalHtmlLink(a)) return;
      const key = normalizePageKey(new URL(a.href, window.location.href));
      if (!pageCache.has(key)) {
        fetchPageHtml(key).catch(() => {});
      }
    }, true);

    window.addEventListener("popstate", () => {
      navigateTo(window.location.href, false);
    });

    window.addEventListener("hashchange", () => {
      if (!researchShowcaseApi) return;
      if (/^#focus-[1-4]$/.test(window.location.hash)) {
        researchShowcaseApi.open(window.location.hash.slice(1), { updateHash: false, scroll: true });
      } else if (!window.location.hash && researchShowcaseApi.isOpen()) {
        researchShowcaseApi.close({ updateHash: false, scroll: false });
      }
    });
  });
})();
