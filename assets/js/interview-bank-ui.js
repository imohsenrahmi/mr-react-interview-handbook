(() => {
  "use strict";
  const mount = document.getElementById("interviewBankApp");
  const bank = window.INTERVIEW_BANK_DATA;
  if (!mount || !Array.isArray(bank)) return;

  const toFa = (value) => String(value).replace(/[0-9]/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)]);
  const params = new URLSearchParams(window.location.search);
  const requestedChapterId = Number(params.get("chapter"));
  const chapterCatalog = Array.isArray(window.READER_CHAPTERS) ? window.READER_CHAPTERS : [];
  const activeChapter = Number.isInteger(requestedChapterId) && requestedChapterId > 0
    ? chapterCatalog.find((chapter) => chapter.id === requestedChapterId) || null
    : null;
  const state = { collection: activeChapter ? "all" : "comprehensive", topic: "all", query: "", chapterId: activeChapter?.id || 0 };
  const collectionNames = {
    comprehensive: "۳۰۰ سؤال جامع",
    golden: "۱۰۰ سؤال طلایی"
  };

  mount.innerHTML = `
    ${activeChapter ? `
      <section class="chapter-exam-context" aria-labelledby="chapterExamHeading">
        <div class="chapter-exam-context-main">
          <span class="chapter-exam-kicker">MR · CHAPTER EXAM</span>
          <h2 id="chapterExamHeading">آزمون فصل ${toFa(activeChapter.id)} · ${activeChapter.title}</h2>
          <p>در این صفحه فقط پرسش‌های مرتبط با این فصل نمایش داده می‌شوند. ابتدا پاسخ خودت را در ذهن یا روی کاغذ آماده کن، سپس پاسخ تشریحی را باز کن.</p>
        </div>
        <a class="chapter-exam-back" href="${activeChapter.file}">بازگشت به مطالعه فصل <span aria-hidden="true">←</span></a>
      </section>
    ` : `
      <section class="chapter-exam-context question-library-context" aria-labelledby="chapterExamHeading">
        <div class="chapter-exam-context-main">
          <span class="chapter-exam-kicker">MR · INTERVIEW PRACTICE</span>
          <h2 id="chapterExamHeading">بانک کامل سؤالات مصاحبه</h2>
          <p>سؤال‌ها را بر اساس مجموعه و موضوع انتخاب کن؛ پاسخ هر سؤال تا زمان بازکردن آن پنهان می‌ماند.</p>
        </div>
      </section>
    `}
    <div class="question-bank-toolbar" dir="rtl">
      <div class="question-bank-collection-tabs" role="group" aria-label="انتخاب مجموعه سؤالات">
        <button type="button" class="question-bank-tab is-active" data-collection="comprehensive" aria-pressed="true">۳۰۰ سؤال جامع</button>
        <button type="button" class="question-bank-tab" data-collection="golden" aria-pressed="false">۱۰۰ سؤال طلایی</button>
        <button type="button" class="question-bank-tab" data-collection="all" aria-pressed="false">همه ۴۰۰ سؤال</button>
      </div>
      <div class="question-bank-filters">
        <label class="question-bank-search-label">
          <span>جست‌وجو در سؤال و پاسخ</span>
          <input id="questionBankSearch" type="search" placeholder="مثلاً useEffect، State، Performance ..." autocomplete="off" />
        </label>
        <label class="question-bank-topic-label">
          <span>موضوع</span>
          <select id="questionBankTopic">
            <option value="all">همه موضوعات</option>
          </select>
        </label>
      </div>
      <div class="question-bank-utility-row">
        <p class="question-bank-result-count" id="questionBankCount" aria-live="polite"></p>
        <div class="question-bank-utility-actions">
          <button type="button" class="question-bank-utility" id="questionBankOpenAll">بازکردن پاسخ‌ها</button>
          <button type="button" class="question-bank-utility" id="questionBankCloseAll">بستن پاسخ‌ها</button>
        </div>
      </div>
    </div>
    <div class="question-bank-list" id="questionBankList"></div>
    <div class="question-bank-empty" id="questionBankEmpty" hidden>
      <span class="question-bank-empty-icon" aria-hidden="true">⌕</span>
      <strong>سؤالی با این جست‌وجو پیدا نشد.</strong>
      <span>${activeChapter ? "در بانک فعلی برای این فصل پرسشی با این فیلتر پیدا نشد؛ فیلتر مجموعه یا عبارت جست‌وجو را تغییر بده." : "عبارت جست‌وجو یا موضوع انتخاب‌شده را تغییر بده."}</span>
    </div>
  `;

  if (activeChapter) {
    const pageHeading = document.getElementById("questionsTitle");
    const pageDescription = document.querySelector(".questions-page-hero > p");
    const topbarTitle = document.getElementById("currentChapterTitle");
    if (pageHeading) pageHeading.textContent = `آزمون فصل ${toFa(activeChapter.id)}`;
    if (pageDescription) pageDescription.textContent = `پرسش‌های مرتبط با «${activeChapter.title}» را حل کن و پاسخ تشریحی را پس از تلاش خودت بررسی کن.`;
    if (topbarTitle) topbarTitle.textContent = `آزمون فصل ${toFa(activeChapter.id)}`;
    document.title = `آزمون فصل ${activeChapter.id} · ${activeChapter.title} · MR`;
    document.querySelector(".questions-page-hero .home-kicker")?.replaceChildren(document.createTextNode("MR · CHAPTER EXAM"));
    document.querySelector(".questions-page-hero .home-stats")?.setAttribute("hidden", "");
    document.querySelector(".interview-bank-intro")?.setAttribute("hidden", "");
  }

  const list = mount.querySelector("#questionBankList");
  const count = mount.querySelector("#questionBankCount");
  const empty = mount.querySelector("#questionBankEmpty");
  const search = mount.querySelector("#questionBankSearch");
  const topicSelect = mount.querySelector("#questionBankTopic");
  const tabs = [...mount.querySelectorAll("[data-collection]")];

  function answerSearchText(question) {
    return question.blocks.map((block) => {
      if (block.type === "table") return block.rows.flat().join(" ");
      if (block.type === "list") return block.items.map((item) => item.text).join(" ");
      return block.text || "";
    }).join(" ");
  }

  function topicsForCollection() {
    const visible = bank.filter((item) =>
      (state.collection === "all" || item.collection === state.collection) &&
      (!state.chapterId || (Array.isArray(item.chapterIds) && item.chapterIds.includes(state.chapterId)))
    );
    return [...new Set(visible.map((item) => item.topic))];
  }

  function refreshTopicOptions() {
    const previous = state.topic;
    const topics = topicsForCollection();
    topicSelect.replaceChildren();
    const allOption = document.createElement("option");
    allOption.value = "all";
    allOption.textContent = "همه موضوعات";
    topicSelect.appendChild(allOption);
    topics.forEach((topic) => {
      const option = document.createElement("option");
      option.value = topic;
      option.textContent = topic;
      topicSelect.appendChild(option);
    });
    state.topic = topics.includes(previous) ? previous : "all";
    topicSelect.value = state.topic;
  }

  function appendTextBlock(parent, block) {
    if (block.type === "table") {
      const wrapper = document.createElement("div");
      wrapper.className = "question-answer-table-scroll";
      wrapper.tabIndex = 0;
      wrapper.setAttribute("role", "region");
      wrapper.setAttribute("aria-label", "جدول پاسخ؛ قابل پیمایش افقی");
      const table = document.createElement("table");
      table.className = "question-answer-table";
      const thead = document.createElement("thead");
      const headRow = document.createElement("tr");
      block.rows[0].forEach((value) => {
        const th = document.createElement("th");
        th.scope = "col";
        th.textContent = value;
        headRow.appendChild(th);
      });
      thead.appendChild(headRow);
      table.appendChild(thead);
      const tbody = document.createElement("tbody");
      block.rows.slice(1).forEach((row) => {
        const tr = document.createElement("tr");
        row.forEach((value, index) => {
          const cell = document.createElement(index === 0 ? "th" : "td");
          if (index === 0) cell.scope = "row";
          cell.textContent = value;
          tr.appendChild(cell);
        });
        tbody.appendChild(tr);
      });
      table.appendChild(tbody);
      wrapper.appendChild(table);
      parent.appendChild(wrapper);
      return;
    }

    if (block.type === "list") {
      const listElement = document.createElement(block.ordered ? "ol" : "ul");
      listElement.className = "question-answer-list";
      block.items.forEach((item) => {
        const li = document.createElement("li");
        const marker = document.createElement("span");
        marker.className = "question-answer-marker";
        marker.setAttribute("aria-hidden", "true");
        marker.textContent = item.marker;
        const text = document.createElement("span");
        text.className = "question-answer-list-text";
        text.textContent = item.text;
        li.append(marker, text);
        listElement.appendChild(li);
      });
      parent.appendChild(listElement);
      return;
    }

    const paragraph = document.createElement("p");
    paragraph.className = block.type === "label" ? "question-answer-label" : "question-answer-paragraph";
    paragraph.textContent = block.text || "";
    parent.appendChild(paragraph);
  }

  function createQuestionCard(question) {
    const details = document.createElement("details");
    details.className = "question-card";
    details.id = `question-${question.collection}-${question.number}`;
    details.dataset.questionId = question.id;

    const summary = document.createElement("summary");
    summary.className = "question-card-summary";
    summary.setAttribute("aria-controls", `answer-${question.collection}-${question.number}`);

    const number = document.createElement("span");
    number.className = "question-card-number";
    number.textContent = `سؤال ${toFa(question.number)}`;

    const title = document.createElement("span");
    title.className = "question-card-title";
    title.textContent = question.title;

    const meta = document.createElement("span");
    meta.className = "question-card-meta";
    meta.textContent = question.topic;

    const chevron = document.createElement("span");
    chevron.className = "question-card-chevron";
    chevron.setAttribute("aria-hidden", "true");
    chevron.textContent = "⌄";

    summary.append(number, title, meta, chevron);

    const answer = document.createElement("div");
    answer.className = "question-card-answer";
    answer.id = `answer-${question.collection}-${question.number}`;
    const answerHeader = document.createElement("div");
    answerHeader.className = "question-card-answer-heading";
    const answerLabel = document.createElement("span");
    answerLabel.textContent = "پاسخ تشریحی";
    const collectionLabel = document.createElement("span");
    collectionLabel.className = "question-card-collection";
    collectionLabel.textContent = question.collection === "golden" ? "سؤال طلایی" : "مجموعه جامع";
    answerHeader.append(answerLabel, collectionLabel);
    answer.appendChild(answerHeader);

    const body = document.createElement("div");
    body.className = "question-card-answer-content";
    question.blocks.forEach((block) => appendTextBlock(body, block));
    answer.appendChild(body);

    details.append(summary, answer);
    return details;
  }

  function filteredQuestions() {
    const normalizedQuery = state.query.trim().toLocaleLowerCase("fa");
    return bank.filter((question) => {
      if (state.chapterId && (!Array.isArray(question.chapterIds) || !question.chapterIds.includes(state.chapterId))) return false;
      if (state.collection !== "all" && question.collection !== state.collection) return false;
      if (state.topic !== "all" && question.topic !== state.topic) return false;
      if (!normalizedQuery) return true;
      const haystack = `${question.title} ${answerSearchText(question)}`.toLocaleLowerCase("fa");
      return haystack.includes(normalizedQuery);
    });
  }

  function render() {
    const questions = filteredQuestions();
    list.replaceChildren();
    const fragment = document.createDocumentFragment();
    questions.forEach((question) => fragment.appendChild(createQuestionCard(question)));
    list.appendChild(fragment);
    count.textContent = state.chapterId
      ? `${toFa(questions.length)} سؤال مرتبط با فصل ${toFa(state.chapterId)} نمایش داده می‌شود`
      : `${toFa(questions.length)} سؤال نمایش داده می‌شود`;
    empty.hidden = questions.length > 0;
    list.hidden = questions.length === 0;
  }

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      state.collection = tab.dataset.collection;
      tabs.forEach((item) => {
        const active = item === tab;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });
      refreshTopicOptions();
      render();
    });
  });

  topicSelect.addEventListener("change", () => {
    state.topic = topicSelect.value;
    render();
  });
  search.addEventListener("input", () => {
    state.query = search.value;
    render();
  });

  mount.querySelector("#questionBankOpenAll").addEventListener("click", () => {
    list.querySelectorAll("details.question-card").forEach((item) => { item.open = true; });
  });
  mount.querySelector("#questionBankCloseAll").addEventListener("click", () => {
    list.querySelectorAll("details.question-card").forEach((item) => { item.open = false; });
  });

  function focusQuestionFromHash() {
    const focusHash = decodeURIComponent(window.location.hash.slice(1));
    const focusQuestion = bank.find((question) => `question-${question.collection}-${question.number}` === focusHash);
    if (!focusQuestion) return;
    state.collection = focusQuestion.collection;
    state.topic = "all";
    state.query = "";
    search.value = "";
    tabs.forEach((tab) => {
      const active = tab.dataset.collection === state.collection;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-pressed", String(active));
    });
    refreshTopicOptions();
    render();
    requestAnimationFrame(() => {
      const target = document.getElementById(focusHash);
      if (target) { target.open = true; target.scrollIntoView({ behavior: "smooth", block: "start" }); }
    });
  }
  tabs.forEach((tab) => {
    const active = tab.dataset.collection === state.collection;
    tab.classList.toggle("is-active", active);
    tab.setAttribute("aria-pressed", String(active));
  });
  refreshTopicOptions();
  render();
  focusQuestionFromHash();
  window.addEventListener("hashchange", focusQuestionFromHash); 
})();
