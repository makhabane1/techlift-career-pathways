// Badges & Achievements page
TechLiftStore.ready.then(() => {
  const { escapeHtml, fetchBadges, earnedBadgeIds } = TechLiftStore;
  const grid = document.getElementById("badgeGrid");
  const earnedCountEl = document.getElementById("earnedCount");
  const totalCountEl = document.getElementById("totalCount");
  const noteEl = document.getElementById("badgesNote");
  const emptyEl = document.getElementById("badgesEmpty");
  const filters = document.querySelectorAll(".filter-btn");

  let badges = [];
  let activeCategory = "all";

  const render = () => {
    const shown = badges.filter(
      (b) => activeCategory === "all" || b.category === activeCategory,
    );

    if (shown.length === 0) {
      grid.innerHTML = "";
      emptyEl.classList.remove("hidden");
      noteEl.textContent = "";
      return;
    }

    emptyEl.classList.add("hidden");
    grid.innerHTML = shown
      .map((badge) => {
        const earned = earnedBadgeIds().has(badge.id);
        return `
          <li class="badge-card ${earned ? "earned" : "locked"}" data-id="${escapeHtml(badge.id)}">
            <span class="badge-icon">${escapeHtml(badge.icon)}</span>
            <h2 class="badge-title">${escapeHtml(badge.title)}</h2>
            <p class="badge-category">${escapeHtml(badge.category)}</p>
            <p class="badge-description">${escapeHtml(badge.description)}</p>
            <span class="badge-status">${earned ? "Earned" : "Locked"}</span>
          </li>
        `;
      })
      .join("");

    noteEl.textContent = "";
  };

  const updateCounts = () => {
    const earned = badges.filter((b) => earnedBadgeIds().has(b.id)).length;
    earnedCountEl.textContent = earned;
    totalCountEl.textContent = badges.length;
  };

  filters.forEach((btn) => {
    btn.addEventListener("click", () => {
      filters.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeCategory = btn.dataset.category;
      render();
    });
  });

  fetchBadges().then((data) => {
    badges = data;
    updateCounts();
    render();
  });
});