import { domainTag, esc, modeControls, sourceLine, table, verifyTag, wordTools } from "./content.mjs";
import { confidenceFlag, dueReviews, metrics, pendingReviews, percentage, rating, reviewTime } from "./progress.mjs";

const summaryPercent = (score) => score.answered ? `${percentage(score.correct, score.answered)}%` : "—";
const formatDate = (date) => new Intl.DateTimeFormat("en", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(date));

function studyNext(ctx, scores) {
  const due = dueReviews(ctx.state);
  if (due.length) return {
    title: "Revisit a concept today", detail: `${due.length} scheduled review${due.length === 1 ? " is" : "s are"} ready. Each pairs an earlier miss with a related question.`,
    href: "#review", action: "Open review queue",
  };
  const domains = ctx.data.exam.domains.map((domain) => {
    const row = scores.domains[domain.id];
    const unread = ctx.data.notes.filter((note) => note.domains.includes(domain.id) && !ctx.state.read.includes(note.id));
    const weakness = row.answered ? 1 - row.correct / row.answered : 1;
    return { domain, row, unread, priority: domain.weight * weakness };
  }).sort((a, b) => b.priority - a.priority || b.domain.weight - a.domain.weight);
  const { domain, row, unread } = domains[0];
  const misses = ctx.state.attempts.slice().reverse().filter((attempt) => !attempt.correct && ctx.data.q.get(attempt.qid).domain === domain.id);
  const weakest = misses.flatMap((attempt) => ctx.data.q.get(attempt.qid).noteIds)
    .map((id) => ctx.data.note.get(id)).find((note) => unread.includes(note)) ||
    unread.find((note) => note.classification === "core") || unread[0];
  if (weakest) return {
    ...suggestNote(ctx, weakest, domain, row),
  };
  return {
    title: `Practice ${domain.short.toLowerCase()}`,
    detail: misses.length ? "Try another question in this domain and compare its reasoning with the note." :
      "Try the questions in this domain to see how the course concepts appear in a scenario.",
    href: "#practice?domain=" + domain.id, action: "Start practice",
  };
}

function suggestNote(ctx, selected, domain, score) {
  let note = selected;
  let prerequisite;
  while ((prerequisite = note.prerequisites.find((id) => !ctx.state.read.includes(id)))) {
    note = ctx.data.note.get(prerequisite);
  }
  return {
    title: note.title,
    detail: note !== selected ? `Start here to prepare for ${domain.title}, ${domain.weight}% of the exam blueprint in your brief.` :
      `${domain.title} accounts for ${domain.weight}% of the blueprint in your brief. ${score.answered
        ? "Use this topic to build on your practice." : "Open the warm-up before reading."}`,
    href: "#note/" + note.id,
    action: "Read the note",
  };
}

function blueprint(ctx) {
  const { exam } = ctx.data;
  const { facts } = exam;
  return `<section class="card exam-card"><div class="card-top"><h2>Exam at a glance</h2><span class="code-chip">${exam.code}</span></div>
    <div class="exam-numbers"><div><strong>${facts.items}</strong><span>questions</span></div><div><strong>${facts.minutes}</strong><span>minutes</span></div></div>
    <dl class="exam-details"><div><dt>Item mix</dt><dd>${facts.scored} scored · ${facts.unscored} unscored</dd></div>
      <div><dt>Passing score</dt><dd>${facts.passingScore} on a ${facts.scaleMin}–${new Intl.NumberFormat().format(facts.scaleMax)} scale</dd></div>
      <div><dt>Fee and validity</dt><dd>$${facts.feeUSD} USD · ${facts.validityMonths} months</dd></div></dl>
    <details class="exam-more"><summary>Guide details</summary>
    <p>${esc(facts.format)}. Unscored items are unidentified.</p>
    <p>${esc(exam.provenance)}</p></details>
    <p class="guide-version">Guide v${exam.version} · Effective ${formatDate(exam.effective)}</p>
    <a class="text-link" href="#caveats">Supplied brief · Official guide pending ↗</a></section>`;
}

function domainProgress(ctx, scores) {
  const domains = ctx.data.exam.domains;
  const max = Math.max(...domains.map((domain) => domain.weight));
  return `<div class="domain-list">${domains.map((domain) => {
    const totalQ = ctx.data.questions.filter((q) => q.domain === domain.id).length;
    const notes = ctx.data.notes.filter((note) => note.domains.includes(domain.id));
    const read = notes.filter((note) => ctx.state.read.includes(note.id)).length;
    const progress = scores.domains[domain.id];
    return `<div class="domain-row" style="--domain:${domain.color}">
      <div class="domain-title"><a href="#notes?domain=${domain.id}"><i></i>${esc(domain.title)}</a><strong>${domain.weight}%</strong></div>
      <div class="line-meter" role="img" aria-label="Blueprint weight ${domain.weight}%"><span style="--fill:${domain.weight / max * 100}%"></span></div>
      <p>${read}/${notes.length} notes read <span>·</span> ${progress.unique.size}/${totalQ} questions <span>·</span> ${progress.answered ? summaryPercent(progress) + " accuracy" : "No attempts"} <a href="#practice?domain=${domain.id}" aria-label="Practice ${esc(domain.title)}">Practice ↗</a></p>
    </div>`;
  }).join("")}</div>`;
}

export function dashboardView(ctx) {
  const scores = metrics(ctx.data, ctx.state);
  const next = studyNext(ctx, scores);
  const pending = pendingReviews(ctx.state);
  const due = dueReviews(ctx.state);
  const weak = ctx.data.exam.domains.filter((domain) => {
    const row = scores.domains[domain.id];
    return row.answered > 0 && row.correct < row.answered;
  }).sort((a, b) => {
    const aScore = scores.domains[a.id];
    const bScore = scores.domains[b.id];
    return b.weight * (1 - bScore.correct / bScore.answered) - a.weight * (1 - aScore.correct / aScore.answered);
  }).slice(0, 3);
  const stats = [
    ["Notes read", ctx.state.read.length, `of ${ctx.data.notes.length} topics`, "#notes"],
    ["Questions answered", scores.totalUnique, `of ${ctx.data.questions.length} practice questions`, "#practice"],
    ["Reviews due", due.length, pending.length ? `${pending.length} scheduled in total` : "Your next reviews appear here", "#review"],
  ];
  return ctx.heading("", "Your study desk", ctx.data.exam.title,
    '<a class="button secondary" href="#notes">Browse notes →</a>') +
    `<div class="dashboard-top"><section class="hero">
      <div class="hero-art" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
      <div class="hero-content"><p class="eyebrow"><i></i> Study next</p><h2>${esc(next.title)}</h2><p>${esc(next.detail)}</p>
      <a class="button hero-button" href="${esc(next.href)}">${esc(next.action)} <span aria-hidden="true">→</span></a></div>
    </section>${blueprint(ctx)}</div>
    <div class="stat-grid">${stats.map(([name, count, detail, href]) => `<a class="card stat" href="${href}">
      <span>${esc(name)}</span><strong>${count}</strong><small>${esc(detail)}</small><span class="stat-arrow" aria-hidden="true">↗</span></a>`).join("")}</div>
    <div class="dashboard-bottom"><section class="card domains-card">
      <div class="card-top"><div><h2>Domain priorities</h2><p class="muted">Blueprint weight and your progress</p></div><span class="pill">8 domains</span></div>
      ${domainProgress(ctx, scores)}
      <p class="source-line">${esc(ctx.data.exam.sources.brief)} · Accuracy uses all submitted answers.</p>
    </section><div class="dashboard-aside">
      <section class="card"><h2>Where to focus</h2>
        ${weak.length ? `<ul class="focus-list">${weak.map((domain) => `<li><a href="#practice?domain=${domain.id}&amp;missed=1">${domainTag(domain)}</a><strong>${summaryPercent(scores.domains[domain.id])}</strong></li>`).join("")}</ul>`
          : "<p>Take a few practice questions to see which areas need another look.</p>"}
        <a class="text-link" href="#review">View spaced review →</a></section>
      <section class="card"><h2>Accuracy by concept</h2><p>See how you’re doing on the topics inside each domain.</p><a class="text-link" href="#progress">View concept progress →</a></section>
      <section class="card source-card"><h2>Study sources</h2>
        ${sourceLine(ctx.data.exam.sources.course)}${sourceLine(ctx.data.exam.sources.timo)}
        <a class="text-link" href="#caveats">Conflicts &amp; caveats →</a></section>
    </div></div>`;
}

export function progressView(ctx) {
  const { concepts } = metrics(ctx.data, ctx.state);
  const rows = Object.keys(ctx.data.concepts).sort((a, b) =>
    (percentage(concepts[a].correct, concepts[a].answered) ?? 101) - (percentage(concepts[b].correct, concepts[b].answered) ?? 101) ||
    ctx.data.concepts[a].localeCompare(ctx.data.concepts[b]));
  return ctx.heading("", "Concept progress", "Review the topics with the lowest accuracy first.",
      '<a href="#dashboard" class="button secondary">← Dashboard</a>') + sourceLine(ctx.data.exam.sources.timo) +
    `<div class="card">${table({ title: "Concept accuracy", head: ["Concept", "Attempts", "Accuracy", "Review a note"],
      body: rows.map((key) => {
        const question = ctx.data.questions.find((q) => q.concepts.includes(key));
        return [ctx.data.concepts[key], String(concepts[key].answered), summaryPercent(concepts[key]), ctx.data.note.get(question.noteIds[0]).title];
      }) })}</div><div class="chip-row concept-links">${rows.filter((key) => concepts[key].answered).map((key) => {
        const q = ctx.data.questions.find((item) => item.concepts.includes(key));
        return `<a class="chip" href="#note/${q.noteIds[0]}">${esc(ctx.data.concepts[key])} ↗</a>`;
      }).join("")}</div>`;
}

function warmup(ctx, module, open) {
  return `<details class="warmup" ${open ? "open" : ""}><summary><span>Terms-first warm-up</span><small>${module.warmup.length} terms</small></summary>
    <div class="warmup-grid">${module.warmup.map((id) => {
      const term = ctx.data.terms.get(id);
      return `<div><a class="text-link" href="#glossary?term=${id}">${esc(term.term)}</a><p>${esc(term.definition)}</p><p class="analogy">${esc(term.analogy)}</p></div>`;
    }).join("")}</div></details>`;
}

function quickRecall(ctx, module) {
  return `<details class="quick-recall"><summary>Quick recall</summary><ul>
    ${module.recall.map((line) => `<li>${ctx.data.text(line)}</li>`).join("")}</ul></details>`;
}

export function notesView(ctx) {
  const module = ctx.route.query.get("module") || "";
  const domain = ctx.route.query.get("domain") || "";
  const search = ctx.route.query.get("q") || "";
  return ctx.heading("", "Study notes", "Read by module or domain. Open any underlined term for a definition.") +
    sourceLine(ctx.data.exam.sources.course) +
    `<form class="card filter-layout" data-form="note-filters" role="search">
      <label>Find a topic<input type="search" name="q" placeholder="Try caching or retries" value="${esc(search)}"></label>
      <label>Module<select name="module"><option value="">All modules</option>
        ${ctx.data.modules.map((row) => `<option value="${row.id}" ${String(row.id) === module ? "selected" : ""}>Module ${row.id} · ${esc(row.title)}</option>`).join("")}
      </select></label>
      <label>Domain<select name="domain"><option value="">All domains</option>
        ${ctx.data.exam.domains.map((row) => `<option value="${row.id}" ${row.id === domain ? "selected" : ""}>${esc(row.title)}</option>`).join("")}
      </select></label><div class="filter-button"><button class="button secondary" type="submit">Apply filters</button></div>
    </form>
    <div id="notes-matches">${notesMatches(ctx, { module, domain, q: search })}</div>`;
}

export function notesMatches(ctx, filter) {
  const search = String(filter.q || "").trim().toLowerCase();
  const modules = ctx.data.modules.filter((module) => !filter.module || filter.module === String(module.id));
  const visible = ctx.data.notes.filter((note) => {
    if ((filter.module && String(note.module) !== filter.module) || (filter.domain && !note.domains.includes(filter.domain))) return false;
    if (!search) return true;
    const content = ctx.data.pages.get(note.id);
    return [note.title, ...Object.values(content).flatMap((sections) => sections.map((section) => section.title + " " + (section.text || section.body?.flat().join(" ") || "")))]
      .some((value) => value.toLowerCase().includes(search));
  });
  if (!visible.length) return '<section class="card empty"><h2>No matching notes</h2><p>Try a shorter search or a different filter.</p></section>';
  const groups = modules.filter((module) => visible.some((note) => note.module === module.id));
  return `<p class="muted match-count" aria-live="polite">${visible.length} topics</p>
    ${groups.length > 1 ? `<div class="chip-row toc-bar">${groups.map((module) =>
      `<a href="#notes?module=${module.id}" class="chip" data-scroll="module-${module.id}">Module ${module.id}</a>`).join("")}</div>` : ""}
    ${groups.map((module, index) => {
      const notes = visible.filter((note) => note.module === module.id);
      return `<section id="module-${module.id}" class="card module"><div class="card-top"><div><p class="eyebrow">Module ${module.id}</p><h2>${esc(module.title)}</h2></div><span class="pill">${notes.filter((note) => ctx.state.read.includes(note.id)).length}/${notes.length} read</span></div>
        ${warmup(ctx, module, index === 0 && !search && !ctx.data.notes.some((note) => note.module === module.id && ctx.state.read.includes(note.id)))}
        <ol class="topic-list">${[...notes].sort((a, b) => {
          const weight = (note) => Math.max(...note.domains.map((id) => ctx.data.domains.get(id).weight));
          const rank = (note) => note.classification === "core" ? 0 : 1;
          return rank(a) - rank(b) || weight(b) - weight(a);
        }).map((note) => `<li>
          <div class="topic-text"><a href="#note/${note.id}">${esc(note.title)}</a>
          <div class="domain-line">${note.domains.map((id) => domainTag(ctx.data.domains.get(id))).join("")}</div></div>
          <span class="topic-read ${ctx.state.read.includes(note.id) ? "done" : ""}">${ctx.state.read.includes(note.id) ? "✓ Read" : note.classification === "extra" ? "Extra detail" : "→"}</span>
        </li>`).join("")}</ol>${quickRecall(ctx, module)}</section>`;
    }).join("")}`;
}

export function noteView(ctx) {
  const note = ctx.data.note.get(ctx.route.parts[1]);
  if (!note) return ctx.heading("", "Note unavailable", "", '<a class="button secondary" href="#notes">Browse notes</a>');
  const data = ctx.data;
  const module = data.modules.find((row) => row.id === note.module);
  const mode = ctx.state.preferences.mode;
  const sections = data.pages.get(note.id)[mode];
  const read = ctx.state.read.includes(note.id);
  const unread = note.prerequisites.filter((id) => !ctx.state.read.includes(id));
  const related = data.questions.filter((question) => question.noteIds.includes(note.id));
  const sameModule = data.notes.filter((item) => item.module === module.id);
  const next = sameModule[sameModule.indexOf(note) + 1];
  return `<div class="note-top-link"><a class="text-link" href="#notes?module=${module.id}">← Module ${module.id}</a></div>
    ${ctx.heading("", note.title, module.title, `<button type="button" class="button ${read ? "secondary" : "primary"}" data-action="mark-read" data-value="${note.id}" aria-pressed="${read}">${read ? "✓ Marked as read" : "Mark as read"}</button>`)}
    <div class="note-meta"><div class="domain-line">${note.domains.map((id) => domainTag(data.domains.get(id))).join("")}</div>
      <span class="chip">${note.classification === "core" ? "Blueprint-core" : "Extra detail"}</span>${note.verify ? verifyTag : ""}</div>
    ${sourceLine(`${data.exam.sources.course} · Module ${note.module}, lines ${note.sourceLines}`)}
    <div class="note-layout"><article class="card note-content" data-word-zone>
      ${warmup(ctx, module, !sameModule.some((item) => ctx.state.read.includes(item.id)))}
      <section class="prereq"><h2>Before you read</h2>
        ${unread.length ? '<p class="prereq-hint">Read this first if the topic feels unfamiliar.</p>' : ""}
        <div class="chip-row">${note.terms.map((id) => `<a class="chip" href="#glossary?term=${id}">${esc(data.terms.get(id).term)}</a>`).join("")}</div>
        ${note.prerequisites.length ? `<ul>${note.prerequisites.map((id) => `<li><a class="text-link" href="#note/${id}">${esc(data.note.get(id).title)}</a>
          <small>${ctx.state.read.includes(id) ? "✓ Read" : "Earlier topic"}</small></li>`).join("")}</ul>` : ""}
      </section>
      <div class="note-controls">${modeControls(mode, "note")}${wordTools()}</div>
      <div class="note-sections" data-learning>${sections.map((section, index) => {
        const core = section.title === "Key rules";
        const caution = section.title.startsWith("Watch Out");
        return `<section id="study-section-${index}" class="note-section${core ? " key-rules" : ""}${caution ? " watch-out" : ""}">
          <h2>${data.text(section.title)}</h2>${section.body ? table(section, data.text) :
            `<p>${section.bold ? '<strong>' + data.text(section.text) + '</strong>' : data.text(section.text)}</p>`}</section>`;
      }).join("")}${!next ? quickRecall(ctx, module) : ""}</div>
      <section class="related-note"><h2>Try the concept</h2>
        ${related.length ? sourceLine(data.exam.sources.timo) + `<div class="chip-row">${related.map((q) => `<a class="chip" href="#practice/${q.id}">Timo #${q.number} ↗</a>`).join("")}</div>` :
          `<a class="text-link" href="#practice?domain=${note.domains[0]}">Practice this domain →</a>`}
        ${next ? `<p><a class="text-link" href="#note/${next.id}">Next topic · ${esc(next.title)} →</a></p>` : ""}
      </section>
    </article><aside class="card on-page" aria-label="On this page"><h2>On this page</h2>
      <ol>${sections.map((section, index) => `<li><a href="#note/${note.id}" data-scroll="study-section-${index}">${esc(section.title)}</a></li>`).join("")}</ol>
      <a class="text-link" href="#notes?module=${module.id}">Module contents →</a>
    </aside></div>`;
}
