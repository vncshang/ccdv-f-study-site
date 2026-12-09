import { domainTag, esc, modeControls, practiceSources, questionLabel, sourceLine, table, verifyTag, wordTools } from "./content.mjs";

const moduleLink = (id) => "#notes?module=" + id;
const topicAnchor = (id) => "topic-" + id;

function modulePicker(data, selected) {
  return `<nav class="module-picker" aria-label="Study modules">
    ${data.modules.map((module) => `<a href="${moduleLink(module.id)}" ${module.id === selected ? 'aria-current="page"' : ""}>
      <span>Module ${module.id}</span><strong>${esc(module.title)}</strong></a>`).join("")}
  </nav>`;
}

function notesPage(ctx, moduleId) {
  const module = ctx.data.modules.find((item) => item.id === moduleId) || ctx.data.modules[0];
  const filter = {
    module: String(module.id),
    domain: ctx.route.query.get("domain") || "",
    q: ctx.route.query.get("q") || "",
  };
  return ctx.heading("", "Study notes", "Choose a module and read straight through. Hover or tap a dotted term for its meaning.") +
    sourceLine(ctx.data.exam.sources.course) + modulePicker(ctx.data, module.id) +
    `<form class="notes-search card" data-form="note-filters" role="search">
      <input type="hidden" name="module" value="${module.id}">
      <label>Find a topic<input type="search" name="q" placeholder="Search all notes" value="${esc(filter.q)}"></label>
      <label>Domain<select name="domain"><option value="">All domains</option>
        ${ctx.data.exam.domains.map((item) => `<option value="${item.id}" ${item.id === filter.domain ? "selected" : ""}>${esc(item.title)}</option>`).join("")}
      </select></label>
    </form><div id="notes-matches">${notesMatches(ctx, filter)}</div>`;
}

export function notesView(ctx) {
  return notesPage(ctx, Number(ctx.route.query.get("module")));
}

export function noteView(ctx) {
  const note = ctx.data.note.get(ctx.route.parts[1]);
  if (!note) return ctx.heading("", "Note unavailable", "", '<a class="button secondary" href="#notes">Browse notes</a>');
  return notesPage(ctx, note.module);
}

export function notesMatches(ctx, filter) {
  const search = (filter.q || "").trim().toLowerCase();
  const data = ctx.data;
  const module = data.modules.find((item) => item.id === Number(filter.module)) || data.modules[0];
  const domain = data.domains.get(filter.domain);
  if (!search && !domain) return moduleReader(ctx, module);

  const matches = data.notes.filter((note) => {
    if (domain && !note.domains.includes(domain.id)) return false;
    if (!search) return true;
    const sections = Object.values(data.pages.get(note.id)).flat();
    const names = note.terms.map((id) => data.terms.get(id).term);
    return [note.title, ...names, ...sections.map((section) =>
      section.title + " " + (section.text || section.body?.flat().join(" ") || ""))]
      .some((value) => value.toLowerCase().includes(search));
  });
  const blueprint = domain ? `<section class="card blueprint-objectives">
    <h2>Guide domain ${domain.guideNumber} · ${esc(domain.title)}</h2>
    <p>About ${domain.weight}% of scored items on the official blueprint.</p>
    <ul>${domain.objectives.map((objective) => `<li>${data.text(objective)}</li>`).join("")}</ul>
    ${sourceLine(`${data.exam.sources.guide} · pp. ${domain.guidePages}`)}</section>` : "";
  return blueprint + `<section class="card search-results"><h2>Matching notes</h2>
    <p class="muted" aria-live="polite">${matches.length} ${matches.length === 1 ? "topic" : "topics"}</p>
    ${matches.length ? `<ul class="topic-list">${matches.map((note) => `<li>
      <div class="topic-text"><a href="#note/${note.id}">${esc(note.title)}</a>
        <p class="muted">Module ${note.module} · ${note.classification === "core" ? "Blueprint-core" : "Extra detail"}</p>
        <div class="domain-line">${note.domains.map((id) => domainTag(data.domains.get(id))).join("")}</div></div>
      <span class="topic-read ${ctx.state.read.includes(note.id) ? "done" : ""}">${ctx.state.read.includes(note.id) ? "✓ Read" : "→"}</span>
    </li>`).join("")}</ul>` : '<p>Try a shorter search or a different domain.</p>'}
    <a class="text-link" href="${moduleLink(module.id)}">Back to module ${module.id} →</a></section>`;
}

function warmup(data, module) {
  return `<section id="module-warmup" class="card reader-warmup">
    <h3>Terms-first warm-up</h3>
    <div class="warmup-grid">${module.warmup.map((id) => {
      const term = data.terms.get(id);
      return `<div><strong><button type="button" class="term" data-term="${id}">${esc(term.term)}</button></strong>
        <p>${esc(term.definition)}</p></div>`;
    }).join("")}</div></section>`;
}

function quickRecall(ctx, module) {
  const next = ctx.data.modules.find((item) => item.id === module.id + 1);
  return `<section id="module-recall" class="card reader-recall"><h3>Quick recall</h3>
    <ul>${module.recall.map((line) => `<li>${ctx.data.text(line)}</li>`).join("")}</ul>
    ${next ? `<a class="button secondary" href="${moduleLink(next.id)}">Next module →</a>` :
      '<a class="button secondary" href="#practice">Open practice →</a>'}</section>`;
}

function topicLink(note, withinModule) {
  return `<a class="text-link" href="#note/${note.id}" ${withinModule ? `data-scroll="${topicAnchor(note.id)}"` : ""}>${esc(note.title)}</a>`;
}

function topicPrerequisites(ctx, note) {
  const prereqs = note.prerequisites.map((id) => ctx.data.note.get(id));
  const unread = prereqs.some(({ id }) => !ctx.state.read.includes(id));
  return `<div class="reader-prereq" data-prereq-block>
    ${prereqs.length ? `<p class="prereq-hint" data-read-first ${unread ? "" : "hidden"}>Read the earlier topics first if this feels unfamiliar.</p>
    <ul class="prereq-list">${prereqs.map((item) => `<li>${topicLink(item, item.module === note.module)}
      <small data-prereq-state="${item.id}">${ctx.state.read.includes(item.id) ? "✓ Read" : "Earlier topic"}</small></li>`).join("")}</ul>` : ""}
    <div class="chip-row">${note.terms.map((id) => `<a class="chip" href="#glossary?term=${id}">${esc(ctx.data.terms.get(id).term)}</a>`).join("")}</div>
  </div>`;
}

function topicCard(ctx, note, mode) {
  const data = ctx.data;
  const sections = data.pages.get(note.id)[mode];
  const [rules] = sections.filter((section) => section.title === "Key rules");
  const order = [rules, ...sections.filter((section) => section !== rules)];
  const related = data.questions.filter((q) => q.noteIds.includes(note.id));
  const read = ctx.state.read.includes(note.id);
  return `<article class="card reader-topic" id="${topicAnchor(note.id)}" aria-labelledby="title-${note.id}" data-word-zone data-note-id="${note.id}">
    <div class="reader-topic-head"><div><h3 id="title-${note.id}" tabindex="-1">${data.text(note.title)}</h3>
      <div class="domain-line">${note.domains.map((id) => domainTag(data.domains.get(id))).join("")}
        <span class="chip">${note.classification === "core" ? "Blueprint-core" : "Extra detail"}</span>
      </div></div><button type="button" class="button secondary" data-action="mark-read" data-value="${note.id}" aria-pressed="${read}">${read ? "✓ Marked as read" : "Mark as read"}</button></div>
    <div class="reader-source">${sourceLine(`Prep course · Module ${note.module}, lines ${note.sourceLines}`)}
      ${note.guidePages ? sourceLine(`Official guide · pp. ${note.guidePages}`) : ""}${note.verify ? verifyTag : ""}</div>
    ${topicPrerequisites(ctx, note)}${wordTools()}
    <div class="note-sections" data-learning>${order.map((section) => {
      const caution = section.title.startsWith("Watch Out");
      return `<section class="note-section${section === rules ? " key-rules" : ""}${caution ? " watch-out" : ""}">
        <h4>${data.text(section.title)}</h4>${section.body ? table(section, data.text) :
          `<p>${section.bold ? "<strong>" + data.text(section.text) + "</strong>" : data.text(section.text)}</p>`}</section>`;
    }).join("")}</div>
    <section class="related-note"><h4>Try the concept</h4>
      ${related.length ? sourceLine(related.some((q) => q.source === "official") ? practiceSources(data.exam) : data.exam.sources.timo) + `<div class="chip-row">${related.map((q) =>
        `<a class="chip" href="#practice/${q.id}">${questionLabel(q)} ↗</a>`).join("")}</div>` :
        `<a class="text-link" href="#practice?domain=${note.domains[0]}">Practice this domain →</a>`}
    </section>
  </article>`;
}

function moduleReader(ctx, module) {
  const notes = ctx.data.notes.filter((note) => note.module === module.id);
  const read = notes.filter((note) => ctx.state.read.includes(note.id)).length;
  const mode = ctx.state.preferences.noteMode;
  const href = moduleLink(module.id);
  const jump = (id, label) => `<a class="text-link" href="${href}" data-scroll="${id}">${label}</a>`;
  return `<section class="reader" aria-labelledby="module-title">
    <header class="card module-heading"><div><p class="eyebrow">Module ${module.id}</p>
      <h2 id="module-title">${ctx.data.text(module.title)}</h2></div>
      <span class="pill" data-module-progress="${module.id}" aria-live="polite">${read}/${notes.length} read</span></header>
    <div class="reader-toolbar">
      <nav aria-label="Module shortcuts">${jump("module-warmup", "Warm-up")}${jump(topicAnchor(notes[0].id), "First topic")}${jump("module-recall", "Quick recall")}</nav>
      ${modeControls(mode, "module")}
    </div>
    <label class="reader-jump">Jump to a topic<select data-topic-jump><option value="">Choose a topic</option>
      ${notes.map((note) => `<option value="${topicAnchor(note.id)}">${esc(note.title)}</option>`).join("")}</select></label>
    <div class="note-layout reader-layout"><div class="reader-flow">
      ${warmup(ctx.data, module)}
      ${notes.map((note) => topicCard(ctx, note, mode)).join("")}
      ${quickRecall(ctx, module)}
    </div>
    <aside class="card on-page reader-index"><h3>In this module</h3>
      <ol>${notes.map((note) => `<li>${topicLink(note, true)}</li>`).join("")}</ol></aside></div>
  </section>`;
}
