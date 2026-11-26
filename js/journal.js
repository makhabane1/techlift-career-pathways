// Learning Journal page
TechLiftStore.ready.then(() => {
  const { escapeHtml, fetchJournal, addJournalEntry, updateJournalEntry, deleteJournalEntry } = TechLiftStore;
  const form = document.getElementById("journalForm");
  const list = document.getElementById("entriesList");
  const countEl = document.getElementById("entriesCount");
  const emptyEl = document.getElementById("entriesEmpty");
  const errorEl = document.getElementById("journalError");

  let entries = [];
  let editingId = null;

  const moodLabels = {
    reflective: "🤔 Reflective",
    motivated: "💪 Motivated",
    frustrated: "😤 Frustrated",
    proud: "😊 Proud",
    tired: "😴 Tired",
    focused: "🎯 Focused",
  };

  const render = () => {
    countEl.textContent = `${entries.length} entr${entries.length === 1 ? "y" : "ies"}`;

    if (entries.length === 0) {
      list.innerHTML = "";
      emptyEl.classList.remove("hidden");
      return;
    }

    emptyEl.classList.add("hidden");
    list.innerHTML = entries
      .map((entry) => {
        const tagsHtml = entry.tags
          .map((tag) => `<span class="entry-tag">${escapeHtml(tag)}</span>`)
          .join("");
        const isEditing = editingId === entry.id;
        return `
          <li class="journal-entry" data-id="${escapeHtml(entry.id)}">
            <div class="entry-meta">
              <span class="entry-date">${new Date(entry.createdAt).toLocaleDateString()}</span>
              <span class="entry-mood">${moodLabels[entry.mood] || entry.mood}</span>
            </div>
            <h2 class="entry-title">${escapeHtml(entry.title)}</h2>
            <p class="entry-content">${escapeHtml(entry.content)}</p>
            ${tagsHtml ? `<div class="entry-tags">${tagsHtml}</div>` : ""}
            <div class="entry-actions">
              ${isEditing ? "" : `<button type="button" class="edit-btn" data-id="${escapeHtml(entry.id)}">Edit</button>`}
              <button type="button" class="delete-btn" data-id="${escapeHtml(entry.id)}">Delete</button>
            </div>
            ${isEditing ? renderEditForm(entry) : ""}
          </li>
        `;
      })
      .join("");

    // Attach event listeners after render
    attachEntryListeners();
  };

  const renderEditForm = (entry) => `
    <form class="edit-form" data-id="${escapeHtml(entry.id)}">
      <label><span class="field-label">Title</span><input name="title" type="text" value="${escapeHtml(entry.title)}" maxlength="100" required /></label>
      <label><span class="field-label">How are you feeling?</span><select name="mood">${Object.entries(moodLabels).map(([v, l]) => `<option value="${v}" ${v === entry.mood ? "selected" : ""}>${l}</option>`).join("")}</select></label>
      <label><span class="field-label">Tags (optional)</span><input name="tags" type="text" value="${escapeHtml(entry.tags.join(", "))}" maxlength="100" placeholder="e.g. javascript, css" /></label>
      <label><span class="field-label">Entry</span><textarea name="content" rows="4" required maxlength="3000">${escapeHtml(entry.content)}</textarea></label>
      <button type="button" class="btn btn-secondary cancel-btn">Cancel</button>
      <button type="submit" class="btn btn-primary save-btn">Save</button>
      <p class="form-error" role="alert"></p>
    </form>
  `;

  const attachEntryListeners = () => {
    document.querySelectorAll(".edit-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        editingId = btn.dataset.id;
        render();
      });
    });

    document.querySelectorAll(".delete-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const id = btn.dataset.id;
        if (!confirm("Delete this journal entry?")) return;
        try {
          await deleteJournalEntry(id);
          editingId = null;
          await loadEntries();
        } catch (err) {
          errorEl.textContent = err.message;
        }
      });
    });

    document.querySelectorAll(".edit-form").forEach((formEl) => {
      formEl.addEventListener("click", (event) => {
        if (event.target.classList.contains("cancel-btn")) {
          editingId = null;
          render();
        }
      });
      formEl.addEventListener("submit", async (event) => {
        event.preventDefault();
        const id = formEl.dataset.id;
        const formData = new FormData(formEl);
        const tags = String(formData.get("tags") || "")
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean);
        try {
          await updateJournalEntry(id, {
            title: formData.get("title"),
            mood: formData.get("mood"),
            tags,
            content: formData.get("content"),
          });
          editingId = null;
          await loadEntries();
        } catch (err) {
          formEl.querySelector(".form-error").textContent = err.message;
        }
      });
    });
  };

  const loadEntries = async () => {
    try {
      entries = await fetchJournal();
      render();
    } catch (err) {
      console.error(err);
      list.innerHTML = `<li class="muted">Could not load entries. Sign in to access your journal.</li>`;
    }
  };

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    errorEl.textContent = "";
    const formData = new FormData(form);
    const tags = String(formData.get("tags") || "")
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    try {
      await addJournalEntry({
        title: formData.get("title"),
        mood: formData.get("mood"),
        tags,
        content: formData.get("content"),
      });
      form.reset();
      await loadEntries();
    } catch (err) {
      errorEl.textContent = err.message;
    }
  });

  loadEntries();
});