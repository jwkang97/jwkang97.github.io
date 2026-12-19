(() => {
  // 1. Dark / Light theme persistence
  const root = document.documentElement;
  const saved = localStorage.getItem("theme");
  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  const initialTheme = saved || (prefersDark ? "dark" : "light");
  root.setAttribute("data-theme", initialTheme);

  const updateThemeIcon = (theme) => {
    const btn = document.getElementById("theme-toggle");
    if (!btn) return;
    btn.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
    btn.innerHTML = theme === "dark"
      ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>'
      : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
  };

  document.addEventListener("DOMContentLoaded", () => {
    updateThemeIcon(root.getAttribute("data-theme"));

    const themeBtn = document.getElementById("theme-toggle");
    if (themeBtn) {
      themeBtn.addEventListener("click", () => {
        const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
        root.setAttribute("data-theme", next);
        localStorage.setItem("theme", next);
        updateThemeIcon(next);
      });
    }

    // 2. Show all news toggle
    const newsToggle = document.getElementById("news-toggle");
    if (newsToggle) {
      let expanded = false;
      newsToggle.addEventListener("click", () => {
        expanded = !expanded;
        document.querySelectorAll(".news-item.extra-news").forEach((el) => {
          el.classList.toggle("is-hidden", !expanded);
        });
        newsToggle.textContent = expanded ? "Show fewer news" : "Show all news";
      });
    }

    // 3. Achievements filter tabs (including First-Author sub-filter)
    const filterBtns = document.querySelectorAll(".filter-btn");
    const sections = document.querySelectorAll("[data-category]");
    const journalCards = document.querySelectorAll('[data-category="journals"] .pub-card');
    if (filterBtns.length && sections.length) {
      filterBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          const target = btn.dataset.filter;
          filterBtns.forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          sections.forEach((sec) => {
            const show =
              target === "all" ||
              sec.dataset.category === target ||
              (target === "first-author" && sec.dataset.category === "journals");
            sec.classList.toggle("hidden-section", !show);
          });
          journalCards.forEach((card) => {
            const showCard = target !== "first-author" || card.dataset.firstAuthor === "true";
            card.classList.toggle("hidden-section", !showCard);
          });
        });
      });
    }

    // 4. BibTeX toggle & copy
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

    // 5. Copy email button on Contact page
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

    // 6. Image Lightbox for paper figures & covers
    const lightbox = document.getElementById("lightbox");
    const lbImg = document.getElementById("lightbox-img");
    const lbCap = document.getElementById("lightbox-caption");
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
      lightbox.addEventListener("click", (e) => {
        if (e.target === lightbox) lightbox.classList.remove("open");
      });
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") lightbox.classList.remove("open");
      });
    }
  });
})();
