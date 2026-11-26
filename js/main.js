document.addEventListener("DOMContentLoaded", () => {
  const menuToggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".main-nav");
  const navActions = document.querySelector(".nav-actions");

  if (menuToggle) {
    menuToggle.addEventListener("click", () => {
      nav.classList.toggle("is-open");
      navActions.classList.toggle("is-open");
      nav.style.display = nav.style.display === "flex" ? "none" : "flex";
      navActions.style.display =
        navActions.style.display === "flex" ? "none" : "flex";
    });
  }

  const mapTitle = document.getElementById("mapTitle");
  const mapSummary = document.getElementById("mapSummary");
  const mapMilestones = document.getElementById("mapMilestones");

  const map = new CareerMap(
    document.getElementById("careerMap"),
    TechLiftCareerData,
    {
      done: ["fe-html", "fe-css", "pd-research", "da-sql"],
      onSelect(path, milestone) {
        mapTitle.textContent = path.label;
        mapSummary.textContent = path.summary;

        mapMilestones.innerHTML = path.milestones
          .map((item) => `<li>${item.label}</li>`)
          .join("");
      },
    },
  );

  map.select("frontend", "fe-js");

  // Fetch and display learning progress
  const progressPanel = document.getElementById("progressPanel");
  const progressDetails = document.getElementById("progressDetails");
  const progressFill = document.querySelector(".progress-fill");
  const progressPercent = document.querySelector(".progress-percent");

  if (progressPanel) {
    TechLiftStore.fetchProgress().then((progress) => {
      if (!progress) return;

      // Update completion percentage
      if (progressPercent) {
        progressPercent.textContent = `${progress.completionPercentage}%`;
      }

      // Update progress bar width
      if (progressFill) {
        progressFill.style.width = `${progress.completionPercentage}%`;
      }

      // Update progress details
      if (progressDetails) {
        progressDetails.innerHTML = `
          <div class="progress-detail">
            <span class="label">Challenges</span>
            <strong>${progress.completedChallenges}/${progress.totalChallenges}</strong>
          </div>
          <div class="progress-detail">
            <span class="label">Verified skills</span>
            <strong>${progress.verifiedSkillsCount}</strong>
          </div>
          <div class="progress-detail">
            <span class="label">Current streak</span>
            <strong>${progress.streak} weeks</strong>
          </div>
        `;
      }
    });
  }
});
