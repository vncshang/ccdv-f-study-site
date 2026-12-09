import { esc, practiceSources, sourceLine, table, verifyTag } from "./content.mjs";
import { objectiveList } from "./notes.mjs";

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
    if (!terms.length) return `<section class="card empty"><h2>${matching ? "No matching saved terms" : "Nothing saved yet"}</h2><p>Save a dotted term from its definition, or use “I don’t know this word” in Practice.</p></section>`;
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
  if (!terms.length) return '<div class="card empty"><h2>No matching terms</h2><p>Try a shorter search or save the phrase from a definition or a practice question.</p></div>';
  return `<p class="muted match-count" aria-live="polite">${terms.length} term${terms.length === 1 ? "" : "s"}</p>
    <div class="glossary-grid">${terms.slice(0, ctx.view.glossaryLimit).map(definitionCard).join("")}</div>
    ${terms.length > ctx.view.glossaryLimit ? '<p><button type="button" class="button secondary" data-action="more-terms">Show more terms</button></p>' : ""}`;
}

export function cheatView(ctx) {
  const mode = ctx.state.preferences.noteMode;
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
  const coverage = `<section class="card exam-coverage"><h2>Exam objectives</h2>
    <p>Find the readings for each objective in the official blueprint. Percentages show the share of scored questions in each domain.</p>
    <div class="exam-coverage-grid">${[...exam.domains].sort((a, b) => a.guideNumber - b.guideNumber).map((domain) => `<section>
      <h3>${esc(domain.title)} <span>· ${domain.weight}%</span></h3>
      ${objectiveList(ctx.data, domain)}</section>`).join("")}</div>
    ${sourceLine(exam.sources.guide + " · pp. 4–8")}</section>`;
  const policies = `<section class="card exam-policies"><h2>Exam policies</h2>
    <p>${esc(policy.registration)}</p><dl>
      <div><dt>After a failed attempt</dt><dd>Wait ${policy.retakeWaitDays[0]} days after the first, ${policy.retakeWaitDays[1]} after the second, and ${policy.retakeWaitDays[2]} after the third.</dd></div>
      <div><dt>Attempt limit</dt><dd>Up to ${policy.retakeMaxAttempts} attempts per exam in a rolling ${policy.retakeRollingMonths}-month period. The exam fee applies to each attempt.</dd></div>
      <div><dt>Exam-day identification</dt><dd>${esc(policy.identification)}</dd></div>
      <div><dt>Rescheduling</dt><dd>${esc(policy.rescheduling)}</dd></div>
      <div><dt>Accommodations</dt><dd>${esc(policy.accommodations)}</dd></div>
      <div><dt>Renewal</dt><dd>${esc(policy.renewal)}</dd></div>
    </dl>${sourceLine(exam.sources.guide + " · pp. 12–15")}</section>`;
  return ctx.heading("", "Exam guide and sources") +
    coverage + policies + `<div class="caveat-list">${ctx.data.reference.caveats.map((row) => `<article class="card reference-card">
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
    </div><div class="card"><h2>Progress backup</h2><p>Export a JSON file to move your progress to another browser. Keep the file private. It includes your saved terms and study progress. Import replaces the progress on this device.</p>
      <div class="question-actions"><button type="button" class="button primary" data-action="export">Export progress</button>
        <button type="button" class="button secondary" data-action="pick-import">Import progress</button>
        <input type="file" id="import-progress" accept=".json,application/json" hidden></div><p id="settings-status" aria-live="polite"></p>
    </div><div class="card reset-card"><h2>Reset progress</h2><p>Clear reading progress, answers, the current mock, bookmarks, and saved terms on this device.</p>
        <button type="button" class="button danger" data-action="reset">Reset progress</button>
    </div>${sourceLine(ctx.data.exam.sources.course + " · " + ctx.data.exam.sources.timo)}`;
}
