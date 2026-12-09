import { domainTag, esc, practiceSources, questionLabel, sourceLine, table, verifyTag } from "./content.mjs";
import { attemptsByQuestion, confidenceFlag, dueReviews, pendingReviews, rating, reviewTime } from "./progress.mjs";

export function reviewView(ctx) {
  const queue = pendingReviews(ctx.state);
  const due = dueReviews(ctx.state);
  const pending = queue.filter((row) => !due.includes(row));
  const item = (row, ready) => {
    const origin = ctx.data.q.get(row.origin);
    const question = ctx.data.q.get(row.question);
    return `<li class="review-item"><div><strong>${esc(ctx.data.concepts[origin.concepts[0]])}</strong>
      <p>Day ${row.interval} · ${questionLabel(question)} · ${esc(ready ? "Ready now" : reviewTime(row.due))}</p></div>
      ${ready ? `<a class="button secondary" href="#practice/review/${encodeURIComponent(row.id)}">Review</a>` :
        '<span class="pill">Scheduled</span>'}</li>`;
  };
  return ctx.heading("", "Spaced review", "When you miss a question, the study desk queues related practice for days 1, 3, and 7.",
      '<a class="button secondary" href="#practice">Open practice →</a>') + sourceLine(practiceSources(ctx.data.exam)) +
    `<div class="two-col"><section class="card"><div class="card-top"><h2>Due now</h2><span class="pill">${due.length}</span></div>
      ${due.length ? `<ul class="review-list">${due.map((row) => item(row, true)).join("")}</ul>` : '<p class="muted">You have no reviews due right now.</p>'}</section>
    <section class="card"><div class="card-top"><h2>Upcoming</h2><span class="pill">${pending.length}</span></div>
      ${pending.length ? `<ul class="review-list">${pending.map((row) => item(row, false)).join("")}</ul>` : '<p class="muted">Future review questions will appear here as you practice.</p>'}</section></div>`;
}

export function mistakesView(ctx) {
  const flagged = ctx.route.parts[1] === "confidence";
  const rows = [...attemptsByQuestion(ctx.state)].flatMap(([qid, attempts]) => {
    const misses = attempts.filter((row) => !row.correct);
    const ratings = attempts.filter((row) => confidenceFlag(row.correct, row.confidence));
    if (!(flagged ? ratings.length : misses.length)) return [];
    return [{ q: ctx.data.q.get(qid), misses, ratings, last: attempts.at(-1),
      recency: (flagged ? ratings : misses).at(-1).at }];
  }).sort((a, b) => b.recency - a.recency);
  return ctx.heading("", "Mistakes notebook", "Keep a quick note about what tripped you up and return to it later.",
      '<a class="button primary" href="#practice?missed=1">Retry missed questions →</a>') + sourceLine(practiceSources(ctx.data.exam)) +
    `<nav class="route-tabs" aria-label="Notebook views"><a class="${flagged ? "" : "active"}" href="#mistakes" ${flagged ? "" : 'aria-current="page"'}>Missed questions</a>
      <a class="${flagged ? "active" : ""}" href="#mistakes/confidence" ${flagged ? 'aria-current="page"' : ""}>Confidence flags</a></nav>
    ${rows.length ? rows.map(({ q, misses, ratings, last }) => `<article class="card mistake">
      <div class="card-top"><div><h2>${questionLabel(q)}</h2>${domainTag(ctx.data.domains.get(q.domain))}</div>
      <a class="button secondary" href="#practice/${q.id}">Try again →</a></div>
      <p>${esc(q.stem.length > 200 ? q.stem.slice(0, 200).replace(/\s+\S*$/, "") + "…" : q.stem)}</p>
      <div class="chip-row">
        ${misses.length ? `<span class="chip">${misses.length} miss${misses.length === 1 ? "" : "es"}</span>` : ""}
        ${last.correct && misses.length ? '<span class="chip">Correct on last try</span>' : ""}
        ${[...new Set(ratings.map((attempt) => confidenceFlag(attempt.correct, attempt.confidence)))].map((key) =>
          `<span class="confidence-flag">${rating[key]}</span>`).join("")}
      </div>
      <div class="chip-row">${q.noteIds.map((id) => `<a class="text-link" href="#note/${id}">${esc(ctx.data.note.get(id).title)} ↗</a>`).join("")}</div>
      <form class="reflection" data-form="reflection" data-id="${q.id}"><label for="reflection-${q.id}">Why I missed it</label>
        <input type="text" id="reflection-${q.id}" maxlength="220" name="text" value="${esc(ctx.state.reflections[q.id] || "")}" placeholder="One line for next time">
        <button type="submit" class="button secondary">Save note</button><span class="muted reflection-status" aria-live="polite"></span></form>
    </article>`).join("") : `<div class="card empty"><h2>${flagged ? "No confidence flags yet" : "Your notebook is empty"}</h2>
    <p>${flagged ? "Choose a confidence rating before checking an answer. Confident misses and lucky guesses will appear here." : "Missed questions will appear after you check your answers."}</p><a class="button secondary" href="#practice">Try a question</a></div>`}`;
}

export function glossaryView(ctx) {
  const saved = ctx.route.parts[1] === "saved";
  const term = ctx.route.query.get("term") || "";
  const search = ctx.route.query.get("q") || "";
  const data = ctx.data;
  const filter = term ? data.terms.get(term)?.term || search : search;
  return ctx.heading("", saved ? "My unknown terms" : "Glossary", saved
    ? "Keep a list of words to revisit as you study." : "Plain definitions and everyday examples for terms you’ll see in the course and questions.") +
    sourceLine(data.exam.sources.course + " · " + practiceSources(data.exam)) +
    `<nav class="route-tabs" aria-label="Glossary views"><a class="${saved ? "" : "active"}" href="#glossary" ${saved ? "" : 'aria-current="page"'}>All terms</a>
    <a class="${saved ? "active" : ""}" href="#glossary/saved" ${saved ? 'aria-current="page"' : ""}>My unknown terms <span id="saved-count">${ctx.state.unknown.length}</span></a></nav>
    <form data-form="glossary-search" role="search" class="glossary-search"><label>Find a term
      <input type="search" name="q" placeholder="Search terms or definitions" value="${esc(filter)}"></label></form>
    <div id="glossary-matches">${glossaryMatches(ctx, filter, saved, term)}</div>`;
}

function definitionCard(row) {
  return `<article class="card glossary-card"><h2>${esc(row.term)}</h2><p>${esc(row.definition)}</p><p class="analogy">${esc(row.analogy)}</p></article>`;
}

export function glossaryMatches(ctx, search = "", saved = false, termId = "") {
  const matching = search.trim().toLowerCase();
  if (saved) {
    const terms = ctx.state.unknown.filter((item) => item.text.toLowerCase().includes(matching)).sort((a, b) => b.added - a.added);
    if (!terms.length) return `<section class="card empty"><h2>${matching ? "No matching saved terms" : "Nothing saved yet"}</h2><p>Use “I don’t know this word” on a note or question to save a word or phrase here.</p></section>`;
    return `<p class="muted match-count" aria-live="polite">${terms.length} saved</p><div class="glossary-grid">${terms.map((item) => {
      const entry = ctx.data.findTerm(item.text);
      return `<article class="card glossary-card"><div class="card-top"><h2>${esc(item.text)}</h2>
        <button type="button" class="icon-button" data-action="remove-term" data-value="${esc(item.key)}" aria-label="Remove ${esc(item.text)}">×</button></div>
        ${entry ? `<p>${esc(entry.definition)}</p><p class="analogy">${esc(entry.analogy)}</p>` :
          '<p><span class="result-tag miss">Needs definition</span></p><p>TODO / needs verification</p>'}
        ${item.href ? `<a href="${esc(item.href)}" class="text-link">Return to where you found it ↗</a>` : ""}</article>`;
    }).join("")}</div>`;
  }
  const terms = ctx.data.glossary.filter((term) => termId ? term.id === termId :
    [term.term, term.definition, ...term.aliases].some((text) => text.toLowerCase().includes(matching)));
  if (!terms.length) return '<div class="card empty"><h2>No matching terms</h2><p>Try a shorter search or save the phrase from a note or question.</p></div>';
  return `<p class="muted match-count" aria-live="polite">${terms.length} term${terms.length === 1 ? "" : "s"}</p>
    <div class="glossary-grid">${terms.slice(0, ctx.view.glossaryLimit).map(definitionCard).join("")}</div>
    ${terms.length > ctx.view.glossaryLimit ? '<p><button type="button" class="button secondary" data-action="more-terms">Show more terms</button></p>' : ""}`;
}

export function trapsView(ctx) {
  return ctx.heading("", "Trap patterns", "Look for the reasoning error that makes a tempting option miss the requirement.") +
    sourceLine(ctx.data.exam.sources.timo) + `<div class="two-col">${ctx.data.reference.traps.map((trap) => `<article class="card reference-card">
      <h2>${esc(ctx.data.trapLabels[trap.id])}</h2><p>${ctx.data.text(trap.explanation)}</p><div class="chip-row">
      ${trap.examples.map((number) => `<a class="chip" href="#practice/timo-${String(number).padStart(2, "0")}">Timo #${number} ↗</a>`).join("")}
      </div></article>`).join("")}</div>`;
}

export function cheatView(ctx) {
  const mode = ctx.state.preferences.mode;
  return ctx.heading("", "Cheat sheet", "Decision tables for the trade-offs that appear across the course.",
      '<button type="button" class="button primary" data-action="print">Print cheat sheet</button>') +
    sourceLine(ctx.data.exam.sources.course) +
    `<div class="cheat-sheet">${ctx.data.reference.cheat.map((item) => {
      const note = ctx.data.note.get(item.note);
      const section = ctx.data.pages.get(item.note)[mode].find((row) => row.title === item.section);
      return `<section class="card cheat-table"><div class="card-top"><h2>${esc(item.label)}</h2>
      <a class="text-link screen-only" href="#note/${note.id}">Read note ↗</a></div>
      ${note.verify ? verifyTag : ""}${table({ ...section, title: item.label }, ctx.data.text)}</section>`;
    }).join("")}</div>`;
}

export function caveatView(ctx) {
  const { exam } = ctx.data;
  const policy = exam.policies;
  const policies = `<section class="card exam-policies"><h2>Exam policies</h2>
    <p>${esc(policy.registration)}</p><dl>
      <div><dt>After a failed attempt</dt><dd>Wait ${policy.retakeWaitDays[0]} days after the first, ${policy.retakeWaitDays[1]} after the second, and ${policy.retakeWaitDays[2]} after the third.</dd></div>
      <div><dt>Attempt limit</dt><dd>Up to ${policy.retakeMaxAttempts} attempts per exam in a rolling ${policy.retakeRollingMonths}-month period. The exam fee applies to each attempt.</dd></div>
      <div><dt>Exam-day identification</dt><dd>${esc(policy.identification)}</dd></div>
      <div><dt>Rescheduling</dt><dd>${esc(policy.rescheduling)}</dd></div>
      <div><dt>Accommodations</dt><dd>${esc(policy.accommodations)}</dd></div>
      <div><dt>Renewal</dt><dd>${esc(policy.renewal)}</dd></div>
    </dl>${sourceLine(exam.sources.guide + " · pp. 12–15")}</section>`;
  return ctx.heading("", "Conflicts & caveats", "Check source authority and version-specific details when two explanations appear to disagree.") +
    policies + `<div class="caveat-list">${ctx.data.reference.caveats.map((row) => `<article class="card reference-card">
      <div class="card-top"><h2>${esc(row.title)}</h2><span class="pill ${row.kind === "Needs verification" ? "attention" : ""}">${esc(row.kind)}</span></div>
      <p>${ctx.data.text(row.detail)}</p>${sourceLine(row.source)}${row.verify ? verifyTag : ""}
    </article>`).join("")}</div>`;
}

export function settingsView(ctx) {
  const prefs = ctx.state.preferences;
  const group = (name, label, pairs) => `<div class="setting-row"><div><strong>${label}</strong></div>
    <div class="segmented" role="group" aria-label="${label}">${pairs.map(([value, title]) =>
      `<button type="button" data-action="preference" data-target="${name}" data-value="${value}" aria-pressed="${prefs[name] === value}">${title}</button>`).join("")}</div></div>`;
  return ctx.heading("", "Settings", "Make the study desk comfortable to read and save a backup when you need one.") +
    `<div class="card"><h2>Reading preferences</h2>
      ${group("theme", "Theme", [["light", "Light"], ["dark", "Dark"]])}
      ${group("size", "Text size", [["standard", "Standard"], ["large", "Large"], ["larger", "Larger"]])}
      ${group("noteMode", "Notes default", [["exam", "Exam"], ["plain", "Plain"]])}
      ${group("mode", "Answer explanation default", [["exam", "Exam"], ["plain", "Plain"]])}
    </div><div class="card"><h2>Progress backup</h2><p>Export a JSON file to move your progress to another browser. Keep the file private. It includes your saved terms and mistake notes. Import replaces the progress on this device.</p>
      <div class="question-actions"><button type="button" class="button primary" data-action="export">Export progress</button>
        <button type="button" class="button secondary" data-action="pick-import">Import progress</button>
        <input type="file" id="import-progress" accept=".json,application/json" hidden></div><p id="settings-status" aria-live="polite"></p>
    </div><div class="card reset-card"><h2>Reset progress</h2><p>Clear reads, answers, the current mock, bookmarks, reflections, and saved terms on this device.</p>
        <button type="button" class="button danger" data-action="reset">Reset progress</button>
    </div>${sourceLine(ctx.data.exam.sources.course + " · " + ctx.data.exam.sources.timo)}`;
}
