import { domainTag, esc, modeControls, sourceLine, verifyTag, wordTools } from "./content.mjs";
import {
  confidenceFlag, confidenceOptions, finishMock, grade, missed, mockCounts, newMock,
  percentage, rating, record, shuffle,
} from "./progress.mjs";

const optionLabels = "ABCDE";
const filters = (query) => ({
  domain: query.get("domain") || "", source: query.get("source") || "", select: query.get("select") || "",
  bookmark: query.get("bookmark") === "1", missed: query.get("missed") === "1", lucky: query.get("lucky") === "1",
});

function candidates(ctx) {
  const filter = filters(ctx.route.query);
  return ctx.data.questions.filter((q) => (
    (!filter.domain || q.domain === filter.domain) &&
    (!filter.source || q.source === filter.source) &&
    (!filter.select || q.select === Number(filter.select)) &&
    (!filter.bookmark || ctx.state.bookmarks.includes(q.id)) &&
    (!filter.missed || missed(ctx.state, q.id)) &&
    (!filter.lucky || ctx.state.attempts.some((row) => row.qid === q.id && confidenceFlag(row.correct, row.confidence) === "lucky"))
  ));
}

function practiceFilters(ctx) {
  const config = filters(ctx.route.query);
  const dropdown = (name, label, choices) => `<label>${label}<select name="${name}">
    ${choices.map(([value, text]) => `<option value="${value}" ${config[name] === value ? "selected" : ""}>${esc(text)}</option>`).join("")}</select></label>`;
  const count = Object.values(config).filter(Boolean).length;
  return `<section class="practice-filters ${ctx.view.filtersOpen ? "expanded" : ""}">
    <button class="button secondary filter-toggle" data-action="filters" type="button" aria-controls="practice-filters" aria-expanded="${Boolean(ctx.view.filtersOpen)}">Filters${count ? ` · ${count} active` : ""}</button>
    <form class="filter-layout card" id="practice-filters" data-form="practice-filters" aria-label="Practice filters">
    ${dropdown("domain", "Domain", [["", "All domains"], ...ctx.data.exam.domains.map((domain) => [domain.id, domain.title])])}
    ${dropdown("source", "Source", [["", "All sources"], ["timo", "Independent practice (Timo)"], ["official", "Official guide samples"]])}
    ${dropdown("select", "Response type", [["", "Single and select-two"], ["1", "Select one"], ["2", "Select two"]])}
    <div class="inline-checks">
      ${[["bookmark", "Bookmarked"], ["missed", "Previously missed"], ["lucky", "Lucky guesses"]].map(([key, label]) =>
        `<label><input type="checkbox" name="${key}" value="1" ${config[key] ? "checked" : ""}> ${label}</label>`).join("")}
    </div></form></section>`;
}

export function practiceLink(question, query = new URLSearchParams()) {
  return `#practice${question ? "/" + question : ""}${query.size ? "?" + query.toString() : ""}`;
}

function sampleQuestion(ctx, pool, avoid) {
  const available = pool.length > 1 ? pool.filter((q) => q.id !== avoid) : pool;
  const poolSizes = new Map(ctx.data.exam.domains.map((d) => [d.id, available.filter((q) => q.domain === d.id).length]));
  const weight = (q) => ctx.data.domains.get(q.domain).weight / poolSizes.get(q.domain);
  let draw = Math.random() * available.reduce((sum, q) => sum + weight(q), 0);
  return available.find((q) => (draw -= weight(q)) < 0) ?? available.at(-1);
}

function makeAttempt(question, key, reviewId = null) {
  return { key, qid: question.id, order: shuffle(question.options.map((option) => option.id)),
    choices: [], confidence: null, feedback: null, reviewId };
}

export function practiceView(ctx) {
  const { parts, path, query } = ctx.route;
  const reviewId = parts[1] === "review" ? parts[2] : null;
  const review = ctx.state.reviews.find((item) => item.id === reviewId);
  const selected = ctx.data.q.get(parts[1]);
  const pool = candidates(ctx);
  const key = path + "?" + query.toString();
  const nextHref = "#practice" + (query.size ? "?" + query.toString() : "");
  const intro = ctx.heading("Practice", review ? "Spaced review" : "Practice questions",
    review ? "Work through a related question and check your reasoning."
      : "Work one question at a time. Check the reasoning behind each answer.");
  const header = intro + sourceLine(ctx.data.exam.sources.timo);
  let current = ctx.view.practice;
  if (current?.key !== key) {
    const question = review ? ctx.data.q.get(review.question) : selected || sampleQuestion(ctx, pool);
    current = question ? makeAttempt(question, key, reviewId) : null;
    ctx.view.practice = current;
  }
  if (reviewId && (!review || (review.done && !current?.feedback) || review.due > Date.now())) {
    return header + `<div class="card empty"><h2>${review?.done ? "Review completed" : "This review is unavailable"}</h2>
      <p>${review?.due > Date.now() ? "This question will unlock on its scheduled day." : "Open your review queue to see what’s due."}</p>
      <a class="button secondary" href="#review">Back to review queue</a></div>`;
  }
  if (!current) {
    const official = query.get("source") === "official";
    return header + practiceFilters(ctx) + `<div class="card empty"><h2>${official ? "Official samples need verification" : "No questions match these filters"}</h2>
      <p>${official ? "The official sample questions and rationales can be added after the guide PDF is supplied." : "Change the filters to see more questions."}</p>
      <a href="${esc(official ? "#caveats" : "#practice")}" class="button secondary">${official ? "Read the source caveats" : "Clear filters"}</a></div>`;
  }
  const q = ctx.data.q.get(current.qid);
  return header + (reviewId ? `<p><a class="text-link" href="#review">← Review queue</a></p>` : practiceFilters(ctx)) +
    `<div class="practice-layout">
      <article class="card question" data-word-zone>
        ${questionTop(ctx, q, review ? "Scheduled review" : `${pool.length} available`,
          bookmarkButton(ctx, q))}
        <div data-learning>
          ${questionBody(ctx, q, current.order, current.choices, Boolean(current.feedback))}
          ${current.feedback ? feedback(ctx, q, current.order, current.feedback) : ""}
        </div>
        ${wordTools()}
        ${current.feedback
          ? `<div class="question-actions">${reviewId ? '<a href="#review" class="button primary">Back to review queue</a>' :
            '<button type="button" class="button primary" data-action="practice-next">Next question →</button>'}
            ${!reviewId ? '<button type="button" class="button secondary" data-action="practice-repeat">Try this question again</button>' : ""}</div>`
          : `${confidence(current.confidence)}
            <div class="question-actions"><button id="check-answer" type="button" class="button primary" data-action="practice-check" ${current.choices.length === q.select ? "" : "disabled"}>Check answer</button>
            <span id="choice-count" class="muted" aria-live="polite">${current.choices.length} of ${q.select} selected</span>
            ${reviewId ? "" : `<a href="${esc(nextHref)}" class="text-link" data-action="practice-next">Skip question</a>`}</div>`}
      </article>
    </div>`;
}

function questionTop(ctx, question, label, action = "") {
  return `<div class="question-top"><div>
    <p class="eyebrow">Timo question ${question.number} <span>·</span> ${esc(label)}</p>
    ${domainTag(ctx.data.domains.get(question.domain))}</div>${action}</div>`;
}
function bookmarkButton(ctx, q) {
  const active = ctx.state.bookmarks.includes(q.id);
  return `<button type="button" class="button secondary bookmark" data-action="bookmark" data-value="${q.id}" aria-pressed="${active}">${active ? "★ Bookmarked" : "☆ Bookmark"}</button>`;
}

function questionBody(ctx, question, order, choices, reveal = false) {
  const type = question.select === 2 ? "checkbox" : "radio";
  return `<p class="stem" id="question-stem">${ctx.data.text(question.stem)}</p>
    <p class="choice-rule" id="choice-rule">${question.select === 2 ? "Select two." : "Select one."}</p>
    <fieldset class="options" aria-describedby="choice-rule"><legend class="visually-hidden">Answer choices</legend>
    ${order.map((id, index) => {
      const option = question.options.find((row) => row.id === id);
      const status = reveal ? (question.correct.includes(id) ? " correct" : choices.includes(id) ? " incorrect" : "") : "";
      const mark = reveal ? (question.correct.includes(id) ? "Correct answer" : choices.includes(id) ? "Your choice" : "") : "";
      return `<div class="option${choices.includes(id) ? " selected" : ""}${status}">
        <input id="opt-${id}" type="${type}" name="choice" value="${id}" aria-labelledby="letter-${id} text-${id}" ${choices.includes(id) ? "checked" : ""} ${reveal ? "disabled" : ""}>
        <label for="opt-${id}" class="option-letter" id="letter-${id}">${optionLabels[index]}</label>
        <div id="text-${id}" class="option-text">${ctx.data.text(option.text)}${mark ? `<span class="option-status">${mark}</span>` : ""}</div>
      </div>`;
    }).join("")}</fieldset>`;
}

function confidence(current) {
  return `<div class="confidence"><span>How confident are you? <small>Optional</small></span>
    <div class="segmented" role="group" aria-label="Confidence rating">
      ${confidenceOptions.map((key) => `<button type="button" data-action="confidence" data-value="${key}" aria-pressed="${key === current}">${key[0].toUpperCase() + key.slice(1)}</button>`).join("")}
    </div></div>`;
}

function feedback(ctx, question, order, answer, blank = false) {
  const mode = ctx.state.preferences.mode;
  const flag = confidenceFlag(answer.correct, answer.confidence);
  const text = ctx.data.text;
  const plans = ctx.state.reviews.filter((row) => row.origin === question.id && !row.done);
  const status = answer.correct ? "Correct" : blank ? "Unanswered" : "Incorrect";
  return `<section class="feedback" tabindex="-1" id="answer-feedback" aria-label="Answer feedback">
    <div class="feedback-head"><div><p class="result-tag ${answer.correct ? "success" : "miss"}">${status}</p>
      ${flag ? `<p class="confidence-flag">${rating[flag]}</p>` : ""}</div>${modeControls(mode, "feedback")}</div>
    <h2>Why the answer works</h2>
    <p class="reasoning">${text(mode === "exam" ? question.reasoningExam : question.reasoningPlain)}</p>
    <div class="option-explanations">${order.map((id, index) => {
      const option = question.options.find((row) => row.id === id);
      const correct = question.correct.includes(id);
      const letter = optionLabels[index];
      return `<div><strong>${letter} · ${correct ? "Correct" : "Incorrect"}</strong>${letter !== id ? ` <small>Source option ${id}</small>` : ""}
        ${option.trap ? `<span class="trap-label">${esc(ctx.data.trapLabels[option.trap])}</span>` : ""}
        <p>${text(option[mode])}</p></div>`;
    }).join("")}</div>
    <div class="related-note"><strong>${answer.correct ? "Concepts in this question" : "Concepts to review"}</strong>
      <div class="chip-row">${question.concepts.map((id) => `<span class="chip">${esc(ctx.data.concepts[id])}</span>`).join("")}</div>
      <ul>${question.noteIds.map((id) => `<li><a class="text-link" href="#note/${id}">${esc(ctx.data.note.get(id).title)} →</a></li>`).join("")}</ul>
      ${!answer.correct && plans.length ? '<p><a class="text-link" href="#review">See your scheduled follow-ups →</a></p>' : ""}</div>
    <div class="source-foot">${sourceLine(`${ctx.data.exam.sources.timo} Question p. ${question.pages.question} · rationale p. ${question.pages.answer}.`)}
    ${question.verify ? verifyTag : ""}</div>
  </section>`;
}

export function mockView(ctx) {
  const run = ctx.state.mock;
  const source = sourceLine(ctx.data.exam.sources.timo);
  if (!run) return ctx.heading("Timed study", "Mock exam", "Simulate a full sitting with questions from the independent Timo set.") + source +
    `<div class="card mock-start"><p class="eyebrow">Your timed sitting</p><h2>Set aside ${ctx.data.exam.facts.minutes} minutes</h2>
    <p>${ctx.data.exam.facts.items} questions. You can move between them and flag any you want to revisit. Feedback appears when you submit or time runs out.</p>
    <p>Practice scores do not predict the scaled exam score.</p><button class="button primary" data-action="mock-start" type="button">Start mock exam →</button></div>`;
  if (run.status === "finished") return mockResult(ctx, run);
  const q = ctx.data.q.get(run.ids[run.index]);
  const answer = run.answers[q.id] || { choices: [], confidence: null };
  const answered = run.ids.filter((id) => run.answers[id]?.choices.length === ctx.data.q.get(id).select).length;
  const flagged = run.flagged.includes(q.id);
  return ctx.heading("Timed study", "Mock exam", "", '<span class="timer" id="mock-timer" role="timer" aria-label="Time remaining"></span>') + source +
    `<div class="mock-grid"><article class="card question" data-word-zone>
      ${questionTop(ctx, q, `${run.index + 1} of ${run.ids.length}`,
        `<button type="button" class="button secondary" data-action="mock-flag" aria-pressed="${flagged}">${flagged ? "⚑ Flagged" : "⚐ Flag"}</button>`)}
      <div data-learning>${questionBody(ctx, q, run.order[q.id], answer.choices)}</div>
      ${wordTools()}${confidence(answer.confidence)}
      <div class="question-actions"><button type="button" class="button secondary" data-action="mock-index" data-value="${run.index - 1}" ${run.index === 0 ? "disabled" : ""}>← Previous</button>
        <button type="button" class="button primary" data-action="mock-index" data-value="${run.index + 1}" ${run.index === run.ids.length - 1 ? "disabled" : ""}>Next →</button></div>
    </article>
    <aside class="card mock-map"><h2>Question map</h2><p id="mock-count" class="muted">${answered} of ${run.ids.length} answered · ${run.flagged.length} flagged</p>
      <div class="question-map">${run.ids.map((id, index) => {
        const filled = run.answers[id]?.choices.length === ctx.data.q.get(id).select;
        const isFlagged = run.flagged.includes(id);
        return `<button type="button" class="map-cell ${filled ? "map-answered" : ""} ${isFlagged ? "map-flagged" : ""}" data-action="mock-index" data-value="${index}" ${index === run.index ? 'aria-current="step"' : ""}
          aria-label="Question ${index + 1}${filled ? ", answered" : ", incomplete"}${isFlagged ? ", flagged" : ""}">${index + 1}</button>`;
      }).join("")}</div>
      <button class="button primary block" type="button" data-action="mock-submit">Submit exam</button>
    </aside></div>`;
}

function mockResult(ctx, run) {
  const result = mockCounts(ctx.data, run);
  const missedIds = run.ids.filter((id) => !grade(ctx.data.q.get(id), run.answers[id]?.choices || []));
  const pct = percentage(result.correct, result.total);
  return ctx.heading("Mock exam", "Your mock results", run.expired ? "Time expired. Your recorded answers were scored." : "Your answers have been scored.") + sourceLine(ctx.data.exam.sources.timo) +
    `<div class="card mock-result"><div class="score-circle"><strong>${pct}%</strong><span>Practice score</span></div>
      <div><h2>${result.correct} of ${result.total} correct</h2>
      <p>${result.total - result.answered} blank · ${result.partial} partially answered · ${run.flagged.length} flagged</p>
      <p class="muted">Practice scores do not predict the scaled exam score.</p>
      <button class="button secondary" type="button" data-action="mock-start">Start a new mock</button></div></div>
    <section class="card"><h2>Results by domain</h2><div class="result-list">
      ${ctx.data.exam.domains.map((d) => {
        const row = result.domains[d.id];
        const percent = percentage(row.correct, row.total);
        return `<div class="result-row">${domainTag(d)}<div class="line-meter" role="img" aria-label="${percent ?? 0}% correct"><span style="--fill:${percent ?? 0}%;--domain:${d.color}"></span></div><strong>${row.correct}/${row.total} · ${percent ?? "—"}%</strong></div>`;
      }).join("")}</div></section>
    <section class="card"><h2>Review the questions</h2><p class="muted">Missed and flagged questions appear first.</p><div class="question-map review-map">
      ${[...new Set([...missedIds, ...run.flagged, ...run.ids])].map((id) =>
        `<a class="map-cell ${missedIds.includes(id) ? "map-missed" : "map-answered"} ${run.flagged.includes(id) ? "map-flagged" : ""}" href="#mock-review/${id}" aria-label="Review question ${ctx.data.q.get(id).number}${missedIds.includes(id) ? ", missed" : ", correct"}">${ctx.data.q.get(id).number}</a>`).join("")}
    </div></section>`;
}

export function mockReviewView(ctx) {
  const run = ctx.state.mock;
  const q = ctx.data.q.get(ctx.route.parts[1]);
  if (run?.status !== "finished" || !q || !run.ids.includes(q.id)) return ctx.heading("Mock exam", "Answer review", "") +
    '<div class="card empty"><p>Submit a mock exam to unlock answer review.</p><a class="button secondary" href="#mock">Back to mock exam</a></div>';
  const saved = run.answers[q.id] || { choices: [], confidence: null };
  const answer = { ...saved, correct: grade(q, saved.choices) };
  return ctx.heading("Mock results", "Review an answer", "", '<a class="button secondary" href="#mock">← Results</a>') + sourceLine(ctx.data.exam.sources.timo) +
    `<article class="card question" data-word-zone>${questionTop(ctx, q, "Mock review", bookmarkButton(ctx, q))}
      <div data-learning>${questionBody(ctx, q, run.order[q.id], saved.choices, true)}${feedback(ctx, q, run.order[q.id], answer, !saved.choices.length)}</div>${wordTools()}</article>`;
}

export function activeQuestion(ctx) {
  if (ctx.route.name === "practice") return ctx.data.q.get(ctx.view.practice?.qid);
  if (ctx.route.name === "mock" && ctx.state.mock?.status === "active") return ctx.data.q.get(ctx.state.mock.ids[ctx.state.mock.index]);
  if (ctx.route.name === "mock-review") return ctx.data.q.get(ctx.route.parts[1]);
  return null;
}

function updateMockProgress(ctx) {
  const run = ctx.state.mock;
  const q = activeQuestion(ctx);
  const filled = run.answers[q.id]?.choices.length === q.select;
  const cell = ctx.main.querySelector('[aria-current="step"]');
  cell?.classList.toggle("map-answered", filled);
  cell?.setAttribute("aria-label", `Question ${run.index + 1}${filled ? ", answered" : ", incomplete"}${run.flagged.includes(q.id) ? ", flagged" : ""}`);
  const count = run.ids.filter((id) => run.answers[id]?.choices.length === ctx.data.q.get(id).select).length;
  ctx.main.querySelector("#mock-count").textContent = `${count} of ${run.ids.length} answered · ${run.flagged.length} flagged`;
}

export function selectionChanged(ctx, element) {
  const question = activeQuestion(ctx);
  if (!question || !(ctx.route.name === "practice" || (ctx.route.name === "mock" && ctx.state.mock?.status === "active"))) return;
  let choices = [...ctx.main.querySelectorAll('input[name="choice"]:checked')].map((input) => input.value);
  if (choices.length > question.select) {
    element.checked = false;
    choices = choices.filter((id) => id !== element.value);
    ctx.say("Select two. Clear one choice before selecting another.");
  }
  for (const input of ctx.main.querySelectorAll('input[name="choice"]')) input.closest(".option").classList.toggle("selected", input.checked);
  if (ctx.route.name === "practice") {
    ctx.view.practice.choices = choices;
    ctx.main.querySelector("#check-answer").disabled = choices.length !== question.select;
    ctx.main.querySelector("#choice-count").textContent = `${choices.length} of ${question.select} selected`;
  } else {
    const answer = ctx.state.mock.answers[question.id] ??= { choices: [], confidence: null };
    answer.choices = choices;
    ctx.persist();
    updateMockProgress(ctx);
  }
}

export function navigateFilters(ctx, form) {
  const query = new URLSearchParams([...new FormData(form)].filter(([, value]) => value));
  ctx.view.practice = null;
  const next = practiceLink(null, query);
  if (location.hash === next) ctx.paint();
  else ctx.go(next);
}

export function tickMock(ctx) {
  const run = ctx.state.mock;
  if (run?.status !== "active") return;
  const seconds = Math.max(0, Math.ceil((run.deadline - Date.now()) / 1000));
  const node = ctx.main.querySelector("#mock-timer");
  if (node) {
    const hour = Math.floor(seconds / 3600);
    const minute = Math.floor(seconds / 60) % 60;
    node.textContent = [hour, minute, seconds % 60].map((n) => String(n).padStart(2, "0")).join(":");
    node.classList.toggle("ending", seconds <= 300);
  }
  if (!seconds) {
    finishMock(ctx.data, ctx.state, true);
    ctx.persist();
    if (ctx.route.name === "mock") ctx.paint({ focus: true });
    ctx.say("Time expired. Your mock results are ready.");
  }
}

export function trainingAction(ctx, control) {
  const { action, value } = control.dataset;
  const q = activeQuestion(ctx);
  const current = ctx.view.practice;
  const run = ctx.state.mock;
  switch (action) {
    case "bookmark": {
      const bookmarks = ctx.state.bookmarks;
      const index = bookmarks.indexOf(value);
      if (index === -1) bookmarks.push(value);
      else bookmarks.splice(index, 1);
      control.setAttribute("aria-pressed", String(index === -1));
      control.textContent = index === -1 ? "★ Bookmarked" : "☆ Bookmark";
      ctx.persist();
      return true;
    }
    case "filters": {
      ctx.view.filtersOpen = !ctx.view.filtersOpen;
      control.setAttribute("aria-expanded", String(ctx.view.filtersOpen));
      control.closest(".practice-filters").classList.toggle("expanded", ctx.view.filtersOpen);
      return true;
    }
    case "confidence": {
      const answer = ctx.route.name === "practice" ? current : (run.answers[q.id] ??= { choices: [], confidence: null });
      answer.confidence = answer.confidence === value ? null : value;
      for (const button of control.parentElement.querySelectorAll("button")) {
        button.setAttribute("aria-pressed", String(button.dataset.value === answer.confidence));
      }
      if (ctx.route.name === "mock") ctx.persist();
      return true;
    }
    case "practice-check":
      if (current?.feedback || current?.choices.length !== q.select) return true;
      current.feedback = record(ctx.data, ctx.state, q, current.choices, current.confidence, current.reviewId ? "review" : "practice", { reviewId: current.reviewId });
      ctx.persist();
      ctx.paint({ focus: "#answer-feedback" });
      return true;
    case "practice-repeat":
      ctx.view.practice = makeAttempt(q, current.key);
      ctx.paint({ focus: "#question-stem" });
      return true;
    case "practice-next": {
      const next = sampleQuestion(ctx, candidates(ctx), q?.id);
      const hash = practiceLink(next?.id, ctx.route.query);
      if (hash === location.hash) {
        if (next) ctx.view.practice = makeAttempt(next, current.key);
        else ctx.view.practice = null;
        ctx.paint({ focus: "#question-stem" });
      } else ctx.go(hash);
      return true;
    }
    case "mock-start":
      ctx.state.mock = newMock(ctx.data);
      ctx.persist();
      ctx.paint({ focus: true });
      return true;
    case "mock-flag":
      run.flagged = run.flagged.includes(q.id) ? run.flagged.filter((id) => id !== q.id) : [...run.flagged, q.id];
      ctx.persist();
      ctx.paint({ focus: '[data-action="mock-flag"]' });
      return true;
    case "mock-index": {
      const index = Number(value);
      if (index < 0 || index >= run.ids.length) return true;
      run.index = index;
      ctx.persist();
      ctx.paint({ focus: "#question-stem" });
      return true;
    }
    case "mock-submit": {
      const completed = run.ids.filter((id) => run.answers[id]?.choices.length === ctx.data.q.get(id).select).length;
      if (!window.confirm(`Submit your mock exam? You’ve completed ${completed} of ${run.ids.length} questions.`)) return true;
      finishMock(ctx.data, ctx.state);
      ctx.persist();
      ctx.paint({ focus: true });
      return true;
    }
    default: return false;
  }
}
