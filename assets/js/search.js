(() => {
  "use strict";
  const dialog = document.getElementById("globalSearchDialog");
  const openButton = document.getElementById("globalSearchToggle");
  const input = document.getElementById("globalSearchInput");
  const results = document.getElementById("globalSearchResults");
  const count = document.getElementById("globalSearchCount");
  const empty = document.getElementById("globalSearchEmpty");
  const closeButtons = dialog ? dialog.querySelectorAll("[data-search-close]") : [];
  const index = Array.isArray(window.READER_SEARCH_INDEX) ? window.READER_SEARCH_INDEX : [];
  if (!dialog || !input || !results) return;

  const normalize = (value) => String(value || "")
    .toLocaleLowerCase("fa")
    .replace(/[يى]/g, "ی").replace(/ك/g, "ک")
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/[\u200c\u200f\u200e]/g, " ")
    .replace(/[ـ]/g, "").replace(/\s+/g, " ").trim();
  let previousFocus = null;

  function openSearch() {
    previousFocus = document.activeElement;
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
    input.value = "";
    render("");
    window.setTimeout(() => input.focus(), 20);
  }
  function closeSearch() {
    if (typeof dialog.close === "function" && dialog.open) dialog.close();
    else dialog.removeAttribute("open");
    previousFocus?.focus?.();
  }
  function scoreEntry(entry, query, tokens) {
    const title = normalize(entry.title);
    const chapter = normalize(`${entry.chapter} ${entry.chapterTitle}`);
    const snippet = normalize(entry.snippet);
    const whole = `${title} ${chapter} ${snippet}`;
    if (!tokens.every((token) => whole.includes(token))) return -1;
    let score = 0;
    if (title === query) score += 180;
    if (title.startsWith(query)) score += 130;
    if (title.includes(query)) score += 100;
    if (chapter.includes(query)) score += 65;
    if (snippet.includes(query)) score += 30;
    tokens.forEach((token) => {
      if (title.includes(token)) score += 16;
      else if (chapter.includes(token)) score += 8;
      else score += 2;
    });
    if (entry.kind === "chapter") score += 4;
    if (entry.kind === "heading") score += 2;
    return score;
  }
  function render(rawQuery) {
    const query = normalize(rawQuery);
    results.replaceChildren();
    if (query.length < 2) {
      count.textContent = "جست‌وجو در فصل‌ها، سرفصل‌ها و سؤال‌ها";
      empty.hidden = false;
      empty.textContent = "برای شروع، نام یک مفهوم یا بخشی از عنوان را وارد کن.";
      results.hidden = true;
      return;
    }
    const tokens = query.split(" ").filter(Boolean);
    const matches = index.map((entry) => ({ entry, score: scoreEntry(entry, query, tokens) }))
      .filter((item) => item.score >= 0)
      .sort((a,b) => b.score-a.score || a.entry.title.localeCompare(b.entry.title,"fa"))
      .slice(0, 35);
    count.textContent = `${matches.length} نتیجه برای «${rawQuery.trim()}»`;
    empty.hidden = matches.length > 0;
    empty.textContent = "نتیجه‌ای پیدا نشد. عبارت کوتاه‌تر یا واژه دیگری را امتحان کن.";
    results.hidden = matches.length === 0;
    const fragment = document.createDocumentFragment();
    matches.forEach(({entry}) => {
      const a = document.createElement("a");
      a.className = "global-search-result";
      a.href = entry.href;
      a.setAttribute("role", "option");
      const kind = document.createElement("span"); kind.className = `search-result-kind ${entry.kind}`;
      kind.textContent = entry.kind === "chapter" ? "فصل" : entry.kind === "question" ? "سؤال" : "سرفصل";
      const body = document.createElement("span"); body.className = "search-result-body";
      const title = document.createElement("strong"); title.textContent = entry.title;
      const meta = document.createElement("small"); meta.textContent = `${entry.chapter} · ${entry.chapterTitle}`;
      const snippet = document.createElement("span"); snippet.className = "search-result-snippet"; snippet.textContent = entry.snippet || entry.chapterTitle;
      body.append(title, meta, snippet);
      const arrow = document.createElement("span"); arrow.className = "search-result-arrow"; arrow.textContent = "←";
      a.append(kind, body, arrow);
      a.addEventListener("click", () => closeSearch());
      fragment.appendChild(a);
    });
    results.appendChild(fragment);
  }
  openButton?.addEventListener("click", openSearch);
  closeButtons.forEach((button) => button.addEventListener("click", closeSearch));
  input.addEventListener("input", () => render(input.value));
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) closeSearch();
  });
  document.addEventListener("keydown", (event) => {
    const editing = event.target?.matches?.("input, textarea, select, [contenteditable='true']");
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
      event.preventDefault(); openSearch(); return;
    }
    if (event.key === "Escape" && dialog.open) closeSearch();
  });
  document.getElementById("homeSearchAction")?.addEventListener("click", openSearch);
  document.getElementById("homeSearchCard")?.addEventListener("click", openSearch);
})();