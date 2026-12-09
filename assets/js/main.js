// Canonical chapter index. This single source drives every navigation surface.
const CHAPTERS = [
  { id: 1, file: "chapter-01.html", title: "مبانی وب و Frontend", contentLevel: "full" },
  { id: 2, file: "chapter-02.html", title: "HTML و CSS موردنیاز مصاحبه", contentLevel: "full" },
  { id: 3, file: "chapter-03.html", title: "JavaScript Fundamentals", contentLevel: "full" },
  { id: 4, file: "chapter-04.html", title: "JavaScript Advanced", contentLevel: "full" },
  { id: 5, file: "chapter-05.html", title: "معماری و مفاهیم اصلی React", contentLevel: "full" },
  { id: 6, file: "chapter-06.html", title: "چرخه حیات و فرآیند رندرینگ", contentLevel: "full" },
  { id: 7, file: "chapter-07.html", title: "مدیریت State در React", contentLevel: "full" },
  { id: 8, file: "chapter-08.html", title: "هوک‌های اصلی", contentLevel: "full" },
  { id: 9, file: "chapter-09.html", title: "هوک‌های پیشرفته", contentLevel: "full" },
  { id: 10, file: "chapter-10.html", title: "مفاهیم جدید و پیشرفته React", contentLevel: "full" },
  { id: 11, file: "chapter-11.html", title: "ارتباط با Backend", contentLevel: "full" },
  { id: 12, file: "chapter-12.html", title: "مدیریت Server State و Data Fetching", contentLevel: "full" },
  { id: 13, file: "chapter-13.html", title: "State Management Libraries", contentLevel: "full" },
  { id: 14, file: "chapter-14.html", title: "معماری و ساختار پروژه React", contentLevel: "full" },
  { id: 15, file: "chapter-15.html", title: "Routing و مدیریت صفحات", contentLevel: "full" },
  { id: 16, file: "chapter-16.html", title: "Performance Optimization", contentLevel: "full" },
  { id: 17, file: "chapter-17.html", title: "Testing و Debugging", contentLevel: "full" },
  { id: 18, file: "chapter-18.html", title: "امنیت و Accessibility", contentLevel: "full" },
  { id: 19, file: "chapter-19.html", title: "ابزارهای توسعه و اکوسیستم", contentLevel: "full" },
  { id: 20, file: "chapter-20.html", title: "مفاهیم معماری مدرن و سؤالات تخصصی", contentLevel: "full" }

];

window.READER_CHAPTERS = CHAPTERS;

const HOME_PARTS = [
  { title: "مبانی وب و JavaScript", range: "فصل‌های ۱ تا ۴", ids: [1,2,3,4] },
  { title: "React Core", range: "فصل‌های ۵ تا ۷", ids: [5,6,7] },
  { title: "React Hooks", range: "فصل‌های ۸ تا ۱۰", ids: [8,9,10] },
  { title: "ارتباط با Backend و داده", range: "فصل‌های ۱۱ و ۱۲", ids: [11,12] },
  { title: "مدیریت State و معماری پروژه", range: "فصل‌های ۱۳ تا ۱۵", ids: [13,14,15] },
  { title: "کیفیت، کارایی و امنیت", range: "فصل‌های ۱۶ تا ۱۸", ids: [16,17,18] },
  { title: "ابزارها و اکوسیستم", range: "فصل ۱۹", ids: [19] },
  { title: "معماری مدرن", range: "فصل ۲۰", ids: [20] }
];

(() => {
  "use strict";
  const root = document.documentElement;
  const body = document.body;
  const currentId = Number(body.dataset.chapterId || 0);
  const current = CHAPTERS.find((chapter) => chapter.id === currentId) || null;
  const byId = (id) => document.getElementById(id);
  const safeStorage = {
    get(key) { try { return localStorage.getItem(key); } catch (_) { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch (_) {} }
  };
  const toFa = (value) => String(value).replace(/[0-9]/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)]);

  // Apply preferences before wiring interactions.
  const savedTheme = safeStorage.get("reader-theme");
  const initialTheme = savedTheme === "dark" || savedTheme === "light"
    ? savedTheme
    : (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  root.dataset.theme = initialTheme;
  const savedSize = Number(safeStorage.get("reader-font-size"));
  let fontSize = Number.isFinite(savedSize) && savedSize >= 14 && savedSize <= 24 ? savedSize : 19;
  root.style.setProperty("--reader-font-size", `${fontSize}px`);

  const themeButton = byId("themeToggle");
  const fontDown = byId("fontDecrease");
  const fontUp = byId("fontIncrease");
  const sidebar = byId("readerSidebar");
  const menuButton = byId("menuToggle");
  const sidebarClose = byId("sidebarClose");
  const backdrop = byId("drawerBackdrop");
  const progressFill = byId("progressFill");
  const progressLabel = byId("progressLabel");

  function updateThemeButton() {
    if (!themeButton) return;
    const dark = root.dataset.theme === "dark";
    themeButton.setAttribute("aria-pressed", String(dark));
    themeButton.setAttribute("aria-label", dark ? "فعال‌کردن پوسته روشن" : "فعال‌کردن پوسته تاریک");
    themeButton.title = dark ? "پوسته روشن" : "پوسته تاریک";
    const icon = themeButton.querySelector("[data-theme-icon]");
    if (icon) icon.textContent = dark ? "☀" : "☾";
  }
  updateThemeButton();
  themeButton?.addEventListener("click", () => {
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    safeStorage.set("reader-theme", root.dataset.theme);
    updateThemeButton();
  });

  function updateFontSize() {
    root.style.setProperty("--reader-font-size", `${fontSize}px`);
    safeStorage.set("reader-font-size", String(fontSize));
    if (fontDown) fontDown.disabled = fontSize <= 14;
    if (fontUp) fontUp.disabled = fontSize >= 24;
  }
  fontDown?.addEventListener("click", () => { fontSize = Math.max(14, fontSize - 1); updateFontSize(); });
  fontUp?.addEventListener("click", () => { fontSize = Math.min(24, fontSize + 1); updateFontSize(); });
  updateFontSize();

  const isDesktopSidebar = () => window.matchMedia("(min-width: 1024px)").matches;
  if (isDesktopSidebar() && safeStorage.get("reader-sidebar-collapsed") === "true") body.classList.add("sidebar-collapsed");
  function syncSidebarState() {
    if (!sidebar) return;
    if (isDesktopSidebar()) {
      body.classList.remove("drawer-open");
      const expanded = !body.classList.contains("sidebar-collapsed");
      sidebar.setAttribute("aria-hidden", String(!expanded));
      menuButton?.setAttribute("aria-expanded", String(expanded));
      menuButton?.setAttribute("aria-label", expanded ? "بستن فهرست فصل‌ها" : "باز کردن فهرست فصل‌ها");
    } else {
      const expanded = body.classList.contains("drawer-open");
      sidebar.setAttribute("aria-hidden", String(!expanded));
      menuButton?.setAttribute("aria-expanded", String(expanded));
      menuButton?.setAttribute("aria-label", expanded ? "بستن فهرست فصل‌ها" : "باز کردن فهرست فصل‌ها");
    }
  }
  function openDrawer() {
    if (isDesktopSidebar()) {
      body.classList.remove("sidebar-collapsed");
      safeStorage.set("reader-sidebar-collapsed", "false");
    } else {
      body.classList.add("drawer-open");
      sidebarClose?.focus();
    }
    syncSidebarState();
  }
  function closeDrawer(returnFocus = true) {
    if (isDesktopSidebar()) {
      body.classList.add("sidebar-collapsed");
      safeStorage.set("reader-sidebar-collapsed", "true");
    } else body.classList.remove("drawer-open");
    syncSidebarState();
    if (returnFocus) menuButton?.focus();
  }
  menuButton?.addEventListener("click", () => {
    if (isDesktopSidebar()) {
      body.classList.toggle("sidebar-collapsed");
      safeStorage.set("reader-sidebar-collapsed", String(body.classList.contains("sidebar-collapsed")));
      syncSidebarState();
    } else body.classList.contains("drawer-open") ? closeDrawer(false) : openDrawer();
  });
  sidebarClose?.addEventListener("click", () => closeDrawer());
  backdrop?.addEventListener("click", () => closeDrawer());

  function chapterHref(chapter) { return chapter ? chapter.file : "index.html#toc"; }
  function createTocLink(chapter, compact = false) {
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.className = compact ? "home-toc-card" : "toc-link";
    a.href = chapter.file;
    if (current && chapter.id === current.id) a.setAttribute("aria-current", "page");
    const number = document.createElement("span");
    number.className = compact ? "home-toc-number" : "toc-number";
    number.textContent = toFa(chapter.id);
    const textWrap = document.createElement("span");
    textWrap.className = compact ? "home-toc-text" : "toc-title";
    const title = document.createElement("span");
    title.className = compact ? "home-toc-title" : "toc-title-text";
    title.textContent = chapter.title;
    textWrap.appendChild(title);
    if (compact) {
      const meta = document.createElement("span");
      meta.className = "home-toc-meta";
      meta.textContent = `فصل ${toFa(chapter.id)} از ۲۰`;
      textWrap.appendChild(meta);
    }
    if (chapter.contentLevel === "outline") {
      const status = document.createElement("span");
      status.className = compact ? "home-toc-status" : "toc-status";
      status.textContent = "فهرست موضوعات";
      textWrap.appendChild(status);
    }
    a.append(number, textWrap);
    li.appendChild(a);
    return li;
  }
  const sidebarList = byId("sidebarToc");
  if (sidebarList) {
    CHAPTERS.forEach((chapter) => sidebarList.appendChild(createTocLink(chapter)));
    const questionItem = document.createElement("li");
    questionItem.className = "toc-questions-item";
    questionItem.innerHTML = '<a class="toc-link toc-questions-link" href="questions.html"><span class="toc-number">؟</span><span class="toc-title"><span class="toc-title-text">بانک سؤالات مصاحبه</span><small class="toc-status">۴۰۰ سؤال و پاسخ</small></span></a>';
    if (body.dataset.page === "questions") questionItem.querySelector("a")?.setAttribute("aria-current", "page");
    sidebarList.appendChild(questionItem);
  }
  const homeList = byId("homeToc");
  if (homeList) {
    HOME_PARTS.forEach((part, index) => {
      const details = document.createElement("details");
      details.className = "home-part-accordion";
      if (index === 0) details.open = true;
      const summary = document.createElement("summary");
      summary.className = "home-part-summary";
      const marker = document.createElement("span"); marker.className = "home-part-marker"; marker.textContent = toFa(String(index + 1).padStart(2, "0"));
      const titleWrap = document.createElement("span"); titleWrap.className = "home-part-heading";
      const title = document.createElement("strong"); title.textContent = part.title;
      const range = document.createElement("small"); range.textContent = part.range;
      titleWrap.append(title, range);
      const count = document.createElement("span"); count.className = "home-part-count"; count.textContent = `${toFa(part.ids.length)} فصل`;
      const chevron = document.createElement("span"); chevron.className = "home-part-chevron"; chevron.textContent = "⌄";
      summary.append(marker, titleWrap, count, chevron);
      const list = document.createElement("ol"); list.className = "home-part-list";
      part.ids.map((id) => CHAPTERS.find((chapter) => chapter.id === id)).filter(Boolean).forEach((chapter) => list.appendChild(createTocLink(chapter, true)));
      details.append(summary, list); homeList.appendChild(details);
    });
  }
  const lastChapterId = Number(safeStorage.get("reader-last-chapter") || 0);
  const lastChapter = CHAPTERS.find((chapter) => chapter.id === lastChapterId);
  const resumeLink = byId("continueReadingLink");
  if (resumeLink && lastChapter) {
    resumeLink.href = lastChapter.file;
    byId("continueReadingTitle") && (byId("continueReadingTitle").textContent = "ادامه مطالعه");
    byId("continueReadingMeta") && (byId("continueReadingMeta").textContent = `فصل ${toFa(lastChapter.id)} · ${lastChapter.title}`);
  }

  // Chapter title, breadcrumb/progress label, and footer navigation are all data-driven.
  const topTitle = byId("currentChapterTitle");
  if (current) {
    if (topTitle) topTitle.textContent = current.title;
    if (progressLabel) progressLabel.textContent = `فصل ${toFa(current.id)} از ۲۰`;
    const pos = CHAPTERS.findIndex((chapter) => chapter.id === current.id);
    const prev = CHAPTERS[pos - 1] || null;
    const next = CHAPTERS[pos + 1] || null;
    const prevTop = byId("prevChapterTop");
    const nextTop = byId("nextChapterTop");
    const prevFoot = byId("prevChapterFooter");
    const nextFoot = byId("nextChapterFooter");
    const homeFoot = byId("homeChapterFooter");
    const fillLink = (el, chapter, direction) => {
      if (!el) return;
      if (!chapter) { el.hidden = true; return; }
      el.href = chapter.file;
      el.querySelector("[data-dynamic-number]")?.replaceChildren(document.createTextNode(toFa(chapter.id)));
      el.querySelector("[data-dynamic-title]")?.replaceChildren(document.createTextNode(chapter.title));
      el.setAttribute("aria-label", `${direction}: ${chapter.title}`);
    };
    fillLink(prevTop, prev, "فصل قبلی");
    fillLink(nextTop, next, "فصل بعدی");
    fillLink(prevFoot, prev, "فصل قبلی");
    fillLink(nextFoot, next, "فصل بعدی");
    if (homeFoot) homeFoot.href = "index.html#toc";
    const currentSidebarLink = sidebarList?.querySelector('[aria-current="page"]');
    currentSidebarLink?.scrollIntoView({ block: "nearest" });
    safeStorage.set("reader-last-chapter", String(current.id));
  } else {
    const isQuestionsPage = body.dataset.page === "questions";
    if (topTitle) topTitle.textContent = isQuestionsPage ? "بانک سؤالات مصاحبه" : "کتابخانه مطالعه";
    if (progressLabel) progressLabel.textContent = isQuestionsPage ? "۴۰۰ سؤال تمرینی" : "۲۰ فصل آموزشی";
    byId("prevChapterTop")?.setAttribute("hidden", "");
    byId("nextChapterTop")?.setAttribute("hidden", "");
  }

  // Build the in-page navigation from real H2/H3 headings.
  const article = byId("chapterArticle");
  const headingList = byId("headingToc");
  const outline = byId("pageOutline");
  if (article && headingList) {
    const headings = [...article.querySelectorAll("h2, h3")];
    headings.forEach((heading, index) => {
      if (!heading.id) heading.id = `heading-${index + 1}`;
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = `#${heading.id}`;
      a.textContent = heading.textContent;
      a.dataset.level = heading.tagName === "H3" ? "3" : "2";
      a.addEventListener("click", () => {
        if (window.matchMedia("(max-width: 1023px)").matches && outline) outline.open = false;
      });
      li.appendChild(a);
      headingList.appendChild(li);
    });
    if (!headings.length && outline) outline.hidden = true;

    if ("IntersectionObserver" in window && headings.length) {
      const links = [...headingList.querySelectorAll("a")];
      const linkById = new Map(links.map((link) => [decodeURIComponent(link.hash.slice(1)), link]));
      const observer = new IntersectionObserver((entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (!visible.length) return;
        const active = linkById.get(visible[0].target.id);
        if (!active) return;
        links.forEach((link) => link.classList.toggle("is-active", link === active));
        active.scrollIntoView({ block: "nearest" });
      }, { rootMargin: `-${getComputedStyle(root).getPropertyValue("--topbar-height").trim() || "68px"} 0px -68% 0px`, threshold: [0, 1] });
      headings.forEach((heading) => observer.observe(heading));
    }
  }

  // Reading progress across the current document.
  let ticking = false;
  function updateProgress() {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 1;
    if (progressFill) progressFill.style.width = `${ratio * 100}%`;
    byId("readingProgressBar")?.setAttribute("aria-valuenow", String(Math.round(ratio * 100)));
    ticking = false;
  }
  window.addEventListener("scroll", () => {
    if (!ticking) { window.requestAnimationFrame(updateProgress); ticking = true; }
  }, { passive: true });
  window.addEventListener("resize", updateProgress, { passive: true });
  updateProgress();

  // Keyboard shortcuts: Left/Right navigate chapters; Home returns to the complete TOC.
  document.addEventListener("keydown", (event) => {
    const target = event.target;
    const editing = target && (target.matches("input, textarea, select") || target.isContentEditable);
    if (editing || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "Escape" && body.classList.contains("drawer-open")) {
      event.preventDefault(); closeDrawer(); return;
    }
    if (event.key === "Home") {
      event.preventDefault(); window.location.href = "index.html#toc"; return;
    }
    if (!current) return;
    if (event.key === "ArrowLeft") {
      const index = CHAPTERS.findIndex((chapter) => chapter.id === current.id);
      if (CHAPTERS[index - 1]) window.location.href = CHAPTERS[index - 1].file;
    } else if (event.key === "ArrowRight") {
      const index = CHAPTERS.findIndex((chapter) => chapter.id === current.id);
      if (CHAPTERS[index + 1]) window.location.href = CHAPTERS[index + 1].file;
    }
  });

  // Keep the sidebar's accessibility state aligned with the viewport.
  const updateSidebarState = () => {
    if (!sidebar) return;
    if (isDesktopSidebar()) body.classList.remove("drawer-open");
    else body.classList.remove("sidebar-collapsed");
    syncSidebarState();
  };
  updateSidebarState();
  window.addEventListener("resize", updateSidebarState, { passive: true });
})();
