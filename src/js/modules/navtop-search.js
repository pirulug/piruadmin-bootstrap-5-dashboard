// Quick Search in Navtop (filters sidebar routes + Ctrl+K / Cmd+K shortcut)

document.addEventListener("DOMContentLoaded", () => {
  const searchWrapper = document.querySelector(".navtop-search");
  if (!searchWrapper) return;

  const input = searchWrapper.querySelector(".navtop-search-input");
  const clearBtn = searchWrapper.querySelector(".navtop-search-clear");
  const kbdHint = searchWrapper.querySelector(".navtop-search-kbd");
  const resultsPanel = searchWrapper.querySelector(".navtop-search-results");
  const resultsList = searchWrapper.querySelector(".navtop-search-list");
  if (!input || !resultsPanel || !resultsList) return;

  const sidebarLinks = Array.from(
    document.querySelectorAll("#sidebar a.sidebar-link[href]")
  )
    .map((a) => {
      const href = a.getAttribute("href");
      if (!href || href === "#" || href.startsWith("javascript:")) return null;

      // Extraer solo el texto limpio (sin badges "New")
      const clone = a.cloneNode(true);
      clone.querySelectorAll(".badge, .sidebar-badge").forEach((b) => b.remove());
      const title = clone.textContent.replace(/\s+/g, " ").trim();
      if (!title) return null;

      const iconEl = a.querySelector("i.bi");
      const iconClass = iconEl ? iconEl.className : "bi bi-file-earmark";

      // Buscar el grupo/padre si está dentro de un submenú
      const parentDropdown = a.closest(".sidebar-dropdown");
      let category = "Pages";
      if (parentDropdown) {
        const parentItem = parentDropdown.closest(".sidebar-item");
        const parentTrigger = parentItem?.querySelector(":scope > a.sidebar-link");
        if (parentTrigger) {
          const pClone = parentTrigger.cloneNode(true);
          pClone.querySelectorAll(".badge").forEach((b) => b.remove());
          category = pClone.textContent.replace(/\s+/g, " ").trim() || category;
        }
      }

      return { title, href, iconClass, category };
    })
    .filter(Boolean);

  let activeIndex = -1;

  const updateControls = () => {
    const hasValue = input.value.trim().length > 0;
    if (clearBtn) clearBtn.classList.toggle("d-none", !hasValue);
    if (kbdHint) kbdHint.classList.toggle("d-none", hasValue);
  };

  const closeResults = () => {
    resultsPanel.classList.remove("show");
    activeIndex = -1;
  };

  const setActiveItem = (index) => {
    const items = resultsList.querySelectorAll(".navtop-search-item");
    if (!items.length) {
      activeIndex = -1;
      return;
    }
    activeIndex = (index + items.length) % items.length;
    items.forEach((el, i) => {
      el.classList.toggle("active", i === activeIndex);
      if (i === activeIndex) {
        el.scrollIntoView({ block: "nearest" });
      }
    });
  };

  const renderResults = (query) => {
    const q = query.trim().toLowerCase();
    const matches = q
      ? sidebarLinks.filter(
          (item) =>
            item.title.toLowerCase().includes(q) ||
            item.category.toLowerCase().includes(q)
        )
      : sidebarLinks.slice(0, 6);

    const limited = matches.slice(0, 8);
    resultsList.innerHTML = "";
    activeIndex = -1;

    if (!limited.length) {
      resultsList.innerHTML =
        '<div class="navtop-search-empty">No matching pages found.</div>';
    } else {
      const fragment = document.createDocumentFragment();
      limited.forEach((item) => {
        const link = document.createElement("a");
        link.className = "navtop-search-item";
        link.href = item.href;
        link.innerHTML = `
          <i class="${item.iconClass} navtop-search-item-icon"></i>
          <span class="navtop-search-item-title">${item.title}</span>
          <span class="navtop-search-item-cat">${item.category}</span>
        `;
        fragment.appendChild(link);
      });
      resultsList.appendChild(fragment);
    }

    resultsPanel.classList.add("show");
  };

  input.addEventListener("focus", () => {
    renderResults(input.value);
  });

  input.addEventListener("input", () => {
    updateControls();
    renderResults(input.value);
  });

  input.addEventListener("keydown", (e) => {
    if (!resultsPanel.classList.contains("show")) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveItem(activeIndex + 1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveItem(activeIndex - 1);
    } else if (e.key === "Enter") {
      const items = resultsList.querySelectorAll(".navtop-search-item");
      if (activeIndex >= 0 && items[activeIndex]) {
        e.preventDefault();
        window.location.href = items[activeIndex].href;
      }
    } else if (e.key === "Escape") {
      closeResults();
      input.blur();
    }
  });

  clearBtn?.addEventListener("click", () => {
    input.value = "";
    updateControls();
    renderResults("");
    input.focus();
  });

  document.addEventListener("click", (e) => {
    if (!searchWrapper.contains(e.target)) {
      closeResults();
    }
  });

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      input.focus();
      input.select();
      renderResults(input.value);
    }
  });

  updateControls();
});
