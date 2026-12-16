/* ==========================================================================
   KALVI - Portfolio Interactive Scripts (Theme Toggle, Mobile Menu, Active Nav)
   ========================================================================== */

function initPortfolioApp() {
  initThemeToggle();
  initMobileMenu();
  initActiveSectionHighlight();
  initScrollReveal();
  initKnowledgeBook();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initPortfolioApp);
} else {
  initPortfolioApp();
}

/* 1. Dark / Light Mode Toggle */
function initThemeToggle() {
  const toggleBtn = document.getElementById("theme-toggle");
  if (!toggleBtn) return;

  const savedTheme = localStorage.getItem("kalvi-theme");
  if (savedTheme === "light") {
    document.documentElement.setAttribute("data-theme", "light");
    updateThemeIcon(toggleBtn, "light");
  }

  toggleBtn.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme");
    const next = current === "light" ? "dark" : "light";

    if (next === "light") {
      document.documentElement.setAttribute("data-theme", "light");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }

    localStorage.setItem("kalvi-theme", next);
    updateThemeIcon(toggleBtn, next);
  });
}

function updateThemeIcon(button, theme) {
  const isLight = theme === "light";
  button.setAttribute(
    "aria-label",
    isLight ? "Switch to dark mode" : "Switch to light mode"
  );
  button.setAttribute("title", isLight ? "Dark mode" : "Light mode");
  button.innerHTML = isLight
    ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`
    : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`;
}

/* 2. Responsive Mobile Hamburger Menu */
function initMobileMenu() {
  const menuBtn = document.getElementById("menu-toggle");
  const navLinks = document.getElementById("nav-links");
  if (!menuBtn || !navLinks) return;

  menuBtn.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(isOpen));
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      menuBtn.setAttribute("aria-expanded", "false");
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && navLinks.classList.contains("open")) {
      navLinks.classList.remove("open");
      menuBtn.setAttribute("aria-expanded", "false");
      menuBtn.focus();
    }
  });
}

/* 3. Highlight Active Navigation Link on Scroll */
function initActiveSectionHighlight() {
  const sections = document.querySelectorAll("main section[id]");
  const navAnchors = document.querySelectorAll(".nav-link");
  if (!sections.length || !navAnchors.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.getAttribute("id");
        navAnchors.forEach((anchor) => {
          anchor.classList.toggle(
            "active",
            anchor.getAttribute("href") === `#${id}`
          );
        });
      });
    },
    { rootMargin: "-35% 0px -55% 0px" }
  );

  sections.forEach((section) => observer.observe(section));
}

/* 4. Interactive Knowledge Book (Search, Category Filters & Note Detail Modal) */

function initKnowledgeBook() {
  const categoriesEl = document.getElementById("kb-categories");
  const searchInput = document.getElementById("kb-search");
  const gridEl = document.getElementById("kb-grid");
  const emptyEl = document.getElementById("kb-empty");
  const countEl = document.getElementById("kb-results-count");
  const resetBtn = document.getElementById("kb-reset-btn");

  const modalEl = document.getElementById("kb-modal");
  const modalCloseBtn = document.getElementById("kb-modal-close");
  const modalTitle = document.getElementById("kb-modal-title");
  const modalCategory = document.getElementById("kb-modal-category");
  const modalSample = document.getElementById("kb-modal-sample");
  const modalDate = document.getElementById("kb-modal-date");
  const modalDesc = document.getElementById("kb-modal-desc");
  const modalBody = document.getElementById("kb-modal-body");
  const modalTags = document.getElementById("kb-modal-tags");

  if (
    !categoriesEl ||
    !searchInput ||
    !gridEl ||
    !emptyEl ||
    !countEl ||
    !modalEl ||
    typeof KNOWLEDGE_ENTRIES === "undefined" ||
    typeof KNOWLEDGE_CATEGORIES === "undefined"
  ) {
    return;
  }

  let activeCategory = "All Categories";
  let searchQuery = "";
  let lastFocusedCard = null;

  function renderCategoryButtons() {
    const allCategories = ["All Categories", ...KNOWLEDGE_CATEGORIES];
    categoriesEl.innerHTML = "";

    allCategories.forEach((category) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "kb-filter-btn";
      if (category === activeCategory) {
        btn.classList.add("active");
      }
      btn.textContent = category;
      btn.setAttribute("aria-pressed", String(category === activeCategory));

      btn.addEventListener("click", () => {
        activeCategory = category;
        renderCategoryButtons();
        renderNotes();
      });

      categoriesEl.appendChild(btn);
    });
  }

  function matchesFilter(note) {
    const matchesCategory =
      activeCategory === "All Categories" || note.category === activeCategory;

    if (!matchesCategory) return false;

    const query = searchQuery.trim().toLowerCase();
    if (!query) return true;

    const searchableText = [
      note.title,
      note.description,
      note.category,
      ...(Array.isArray(note.tags) ? note.tags : []),
      ...(Array.isArray(note.details) ? note.details : [note.details || ""])
    ]
      .join(" ")
      .toLowerCase();

    return searchableText.includes(query);
  }

  function renderNotes() {
    const filtered = KNOWLEDGE_ENTRIES.filter(matchesFilter);
    gridEl.innerHTML = "";

    countEl.textContent = `Showing ${filtered.length} of ${KNOWLEDGE_ENTRIES.length} notes${
      activeCategory !== "All Categories" ? ` in "${activeCategory}"` : ""
    }`;

    if (filtered.length === 0) {
      emptyEl.hidden = false;
      return;
    }

    emptyEl.hidden = true;

    filtered.forEach((note) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "kb-card";

      const topRow = document.createElement("div");
      topRow.className = "kb-card-top";

      const catBadge = document.createElement("span");
      catBadge.className = "status-badge";
      catBadge.textContent = note.category;
      topRow.appendChild(catBadge);

      if (note.isSample) {
        const sampleBadge = document.createElement("span");
        sampleBadge.className = "kb-sample-badge";
        sampleBadge.textContent = "Sample Note";
        topRow.appendChild(sampleBadge);
      }

      if (note.date) {
        const dateBadge = document.createElement("span");
        dateBadge.className = "kb-date-badge";
        dateBadge.textContent = note.date;
        topRow.appendChild(dateBadge);
      }

      const title = document.createElement("h3");
      title.className = "kb-card-title";
      title.textContent = note.title;

      const desc = document.createElement("p");
      desc.className = "kb-card-desc";
      desc.textContent = note.description;

      const tagsWrap = document.createElement("div");
      tagsWrap.className = "kb-tags";
      (note.tags || []).forEach((tag) => {
        const tagEl = document.createElement("span");
        tagEl.className = "kb-tag";
        tagEl.textContent = `#${tag}`;
        tagsWrap.appendChild(tagEl);
      });

      const readMore = document.createElement("span");
      readMore.className = "kb-read-more";
      readMore.textContent = "Read full note \u2192";

      card.append(topRow, title, desc, tagsWrap, readMore);
      card.addEventListener("click", () => openModal(note, card));
      gridEl.appendChild(card);
    });
  }

  function openModal(note, triggerEl) {
    lastFocusedCard = triggerEl || document.activeElement;

    modalCategory.textContent = note.category;
    modalSample.hidden = !note.isSample;

    if (note.date) {
      modalDate.textContent = note.date;
      modalDate.hidden = false;
    } else {
      modalDate.hidden = true;
    }

    modalTitle.textContent = note.title;
    modalDesc.textContent = note.description;

    modalBody.innerHTML = "";
    const paragraphs = Array.isArray(note.details)
      ? note.details
      : [note.details || ""];
    paragraphs.forEach((text) => {
      const p = document.createElement("p");
      p.textContent = text;
      modalBody.appendChild(p);
    });

    modalTags.innerHTML = "";
    (note.tags || []).forEach((tag) => {
      const tagEl = document.createElement("span");
      tagEl.className = "kb-tag";
      tagEl.textContent = `#${tag}`;
      modalTags.appendChild(tagEl);
    });

    modalEl.hidden = false;
    document.body.style.overflow = "hidden";
    modalCloseBtn.focus();
  }

  function closeModal() {
    if (modalEl.hidden) return;
    modalEl.hidden = true;
    document.body.style.overflow = "";
    if (lastFocusedCard && typeof lastFocusedCard.focus === "function") {
      lastFocusedCard.focus();
    }
  }

  searchInput.addEventListener("input", (event) => {
    searchQuery = event.target.value;
    renderNotes();
  });

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      activeCategory = "All Categories";
      searchQuery = "";
      searchInput.value = "";
      renderCategoryButtons();
      renderNotes();
      searchInput.focus();
    });
  }

  modalCloseBtn.addEventListener("click", closeModal);
  modalEl.querySelectorAll("[data-close-modal]").forEach((el) => {
    el.addEventListener("click", closeModal);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !modalEl.hidden) {
      closeModal();
    }
  });

  renderCategoryButtons();
  renderNotes();
}

/* 5. Subtle Scroll Reveal Animation */
function initScrollReveal() {
  const targets = document.querySelectorAll(".section .glass-card, .section .timeline-item");
  if (!targets.length || !("IntersectionObserver" in window)) return;

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        obs.unobserve(entry.target);
      });
    },
    { threshold: 0.08 }
  );

  targets.forEach((el) => {
    el.classList.add("reveal-ready");
    observer.observe(el);
  });
}
