import { esc, modeControls, sourceLine, table } from "./content.mjs";

const moduleLink = (id) => "#notes?module=" + id;
const topicAnchor = (id) => "topic-" + id;
const prose = new Set(["What it is", "Why it matters", "How it works", "What would break without this rule?"]);
const sectionLabels = { "Tiny example": "Example", "Common traps": "Common trap" };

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
  return ctx.heading("", "Study notes", "Plain and Exam cover the same topics. Hover or tap a dotted term for its meaning.") +
    modulePicker(ctx.data, module.id) +
    `<form class="notes-search" data-form="note-filters" role="search">
      <input type="hidden" name="module" value="${module.id}">
      ${filter.domain ? `<input type="hidden" name="domain" value="${esc(filter.domain)}">` : ""}
      <label for="notes-query">Find a topic</label>
      <input id="notes-query" type="search" name="q" placeholder="Search all notes" value="${esc(filter.q)}">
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
    <h2>${esc(domain.title)}</h2>
    <p>About ${domain.weight}% of scored items on the official blueprint.</p>
    ${objectiveList(data, domain)}
    ${sourceLine(`${data.exam.sources.guide} · pp. ${domain.guidePages}`)}</section>` : "";
  return blueprint + `<section class="card search-results"><h2>Matching topics</h2>
    <p class="muted" aria-live="polite">${matches.length} ${matches.length === 1 ? "topic" : "topics"}</p>
    ${matches.length ? `<ul class="topic-list">${matches.map((note) => `<li>
      <div class="topic-text"><a href="#note/${note.id}">${esc(note.title)}</a></div>
      <span class="muted">Module ${note.module}</span>
    </li>`).join("")}</ul>` : '<p>Try a shorter search.</p>'}
    <a class="text-link" href="${moduleLink(module.id)}">Open module ${module.id} →</a></section>`;
}

export function objectiveList(data, domain) {
  return `<dl class="exam-objectives">${domain.objectives.map(({ title, noteIds }) => `<div>
    <dt>${data.text(title)}</dt>
    <dd><ul aria-label="Related readings">${noteIds.map((id) => `<li><a href="#note/${id}">${esc(data.note.get(id).title)}</a></li>`).join("")}</ul></dd>
  </div>`).join("")}</dl>`;
}

function topicLink(note) {
  return `<a class="text-link" href="#note/${note.id}" data-scroll="${topicAnchor(note.id)}">${esc(note.title)}</a>`;
}

function readerTopic(data, note, mode) {
  const sections = data.pages.get(note.id)[mode];
  const rule = sections.find((section) => section.title === "Key rules");
  const [start, ...body] = sections.filter((section) => section !== rule);
  const text = data.text;
  return `<article class="reader-topic" id="${topicAnchor(note.id)}" aria-labelledby="title-${note.id}" data-note-id="${note.id}">
    <h3 id="title-${note.id}" tabindex="-1">${text(note.title)}</h3>
    <div class="note-sections" data-learning>
      <p class="reader-lead">${text(start.text)}</p>
      <p class="reader-rule"><strong>${text(rule.text)}</strong></p>
      ${body.map((section) => {
        if (prose.has(section.title)) return `<p>${text(section.text)}</p>`;
        const title = sectionLabels[section.title] ?? section.title;
        const scenario = section.title.startsWith("Watch Out");
        return `<section class="note-section${scenario ? " watch-out" : ""}">
          <h4>${text(title)}</h4>${section.body ? table(section, text) : `<p>${text(section.text)}</p>`}</section>`;
      }).join("")}
    </div>
  </article>`;
}

function quickRecall(ctx, module, notes, mode) {
  const next = ctx.data.modules.find((item) => item.id === module.id + 1);
  const read = notes.every((note) => ctx.state.read.includes(note.id));
  return `<section id="module-recall" class="reader-recall"><h3>Quick recall</h3>
    <ul>${(mode === "plain" ? module.plainRecall : module.recall).map((line) => `<li>${ctx.data.text(line)}</li>`).join("")}</ul>
    <div class="reader-finish"><button type="button" class="button secondary" data-action="mark-module" data-value="${module.id}" aria-pressed="${read}">${read ? "✓ Module marked as read" : "Mark module as read"}</button>
      ${next ? `<a class="button secondary" href="${moduleLink(next.id)}">Next module →</a>` : ""}</div>
    <p class="source-line reader-sources">Prep course Module ${module.id} · <a href="#caveats">Exam objectives and sources</a></p>
  </section>`;
}

function moduleReader(ctx, module) {
  const data = ctx.data;
  const notes = data.notes.filter((note) => note.module === module.id);
  const mode = ctx.state.preferences.noteMode;
  return `<section class="reader" aria-labelledby="module-title">
    <header class="module-heading"><h2 id="module-title">${data.text(module.title)}</h2></header>
    <div class="reader-toolbar">${modeControls(mode, "module")}</div>
    <div class="note-layout reader-layout">
      <div class="reader-flow card">
        <section id="module-overview" class="reader-overview" aria-label="Module overview">
          <p>${data.text(module.overview[mode])}</p>
          <h3>For the exam</h3>
          <ul>${module.focus[mode].map((line) => `<li>${data.text(line)}</li>`).join("")}</ul>
        </section>
        ${notes.map((note) => readerTopic(data, note, mode)).join("")}
        ${quickRecall(ctx, module, notes, mode)}
      </div>
      <aside class="on-page reader-index" aria-label="Topics in this module"><h3>In this module</h3>
        <ul>${notes.map((note) => `<li>${topicLink(note)}</li>`).join("")}
          <li><a class="text-link" href="${moduleLink(module.id)}" data-scroll="module-recall">Quick recall</a></li></ul></aside>
    </div>
  </section>`;
}
