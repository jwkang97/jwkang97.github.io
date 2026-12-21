(() => {
  document.addEventListener("DOMContentLoaded", () => {
    // 1. Show all news interactive arrow toggle
    const newsToggle = document.getElementById("news-toggle");
    if (newsToggle) {
      let expanded = false;
      const labelEl = newsToggle.querySelector(".news-expand-label");
      newsToggle.addEventListener("click", () => {
        expanded = !expanded;
        document.querySelectorAll(".news-item.extra-news").forEach((el) => {
          el.classList.toggle("is-hidden", !expanded);
        });
        newsToggle.classList.toggle("expanded", expanded);
        newsToggle.setAttribute("aria-expanded", String(expanded));
        if (labelEl) {
          labelEl.textContent = expanded ? "Show less" : "Show all news";
        }
      });
    }

    // 1b. Research Topics & Expertise interactive 2-tab toggle (none active = show both)
    const researchBtns = document.querySelectorAll(".research-switch-btn[data-research-filter]");
    const researchSecs = document.querySelectorAll("[data-research-section]");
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

    // 2. Achievements interactive stat-card toggle filters (none active = show all)
    const statBtns = document.querySelectorAll(".stat-btn[data-filter]");
    const sections = document.querySelectorAll("[data-category]");
    const journalCards = document.querySelectorAll('[data-category="journals"] .pub-card');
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

    // 3. BibTeX toggle & copy
    document.querySelectorAll("[data-bib-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-bib-toggle");
        const box = document.getElementById(id);
        if (box) box.classList.toggle("open");
      });
    });

    document.querySelectorAll("[data-copy-target]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const id = btn.getAttribute("data-copy-target");
        const el = document.getElementById(id);
        if (!el) return;
        try {
          await navigator.clipboard.writeText(el.textContent.trim());
          const orig = btn.textContent;
          btn.textContent = "Copied!";
          setTimeout(() => { btn.textContent = orig; }, 1400);
        } catch {
          btn.textContent = "Select & Copy";
        }
      });
    });

    // 4. Copy email button on Contact page
    document.querySelectorAll("[data-copy-text]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const text = btn.getAttribute("data-copy-text");
        try {
          await navigator.clipboard.writeText(text);
          const orig = btn.textContent;
          btn.textContent = "Copied!";
          setTimeout(() => { btn.textContent = orig; }, 1400);
        } catch {
          btn.textContent = text;
        }
      });
    });

    // 5. Image Lightbox for paper figures & covers
    const lightbox = document.getElementById("lightbox");
    const lbImg = document.getElementById("lightbox-img");
    const lbCap = document.getElementById("lightbox-caption");
    const lbClose = document.getElementById("lightbox-close");
    if (lightbox && lbImg && lbCap) {
      document.querySelectorAll("[data-lightbox]").forEach((trigger) => {
        trigger.addEventListener("click", () => {
          const img = trigger.querySelector("img");
          if (!img) return;
          lbImg.src = img.src;
          lbImg.alt = img.alt;
          lbCap.textContent = trigger.getAttribute("data-caption") || img.alt;
          lightbox.classList.add("open");
        });
      });
      if (lbClose) {
        lbClose.addEventListener("click", () => lightbox.classList.remove("open"));
      }
      lightbox.addEventListener("click", (e) => {
        if (e.target === lightbox) lightbox.classList.remove("open");
      });
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") lightbox.classList.remove("open");
      });
    }

    // 6. Interactive Video Lightbox for Supplementary Videos
    const videoModal = document.getElementById("video-modal");
    const videoPlayer = document.getElementById("video-player");
    const videoCap = document.getElementById("video-caption");
    const videoDownload = document.getElementById("video-download");
    const videoClose = document.getElementById("video-close");
    const speedBtns = document.querySelectorAll("[data-video-speed]");
    const loopBtn = document.getElementById("video-loop-btn");
    if (videoModal && videoPlayer) {
      const closeVideo = () => {
        videoPlayer.pause();
        videoModal.classList.remove("open");
      };

      const setSpeed = (rate) => {
        videoPlayer.playbackRate = rate;
        speedBtns.forEach((b) => {
          b.classList.toggle("active", Number(b.dataset.videoSpeed) === rate);
        });
      };

      document.querySelectorAll("[data-video-src]").forEach((btn) => {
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
          setSpeed(1);
          videoModal.classList.add("open");
          videoPlayer.play().catch(() => {});
        });
      });

      speedBtns.forEach((b) => {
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
        if (e.key === "Escape" && videoModal.classList.contains("open")) closeVideo();
      });
    }

    // 7. Smooth tab transition fallback for browsers without cross-document View Transitions
    window.addEventListener("pageshow", () => {
      document.body.classList.remove("page-leaving");
    });

    const supportsViewTransition = "CSS" in window && CSS.supports("view-transition-name", "site-header");
    if (!supportsViewTransition) {
      document.querySelectorAll('a[href]').forEach((a) => {
        a.addEventListener("click", (e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
          if (a.target === "_blank" || a.hasAttribute("download")) return;
          const href = a.getAttribute("href");
          if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("http")) return;
          if (href.endsWith(".pdf") || href.endsWith(".mp4")) return;
          e.preventDefault();
          document.body.classList.add("page-leaving");
          setTimeout(() => { window.location.href = a.href; }, 140);
        });
      });
    }
  });
})();
