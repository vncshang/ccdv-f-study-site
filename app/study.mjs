import { esc, practiceSources, sourceLine, table } from "./content.mjs";
import { metrics, percentage } from "./progress.mjs";

const summaryPercent = (score) => score.answered ? `${percentage(score.correct, score.answered)}%` : "—";
const formatDate = (date) => new Intl.DateTimeFormat("en", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(date));

function studyNext(ctx) {
  const module = ctx.data.modules.find((item) => ctx.data.notes.some((note) =>
    note.module === item.id && !ctx.state.read.includes(note.id)));
  if (module) return {
    title: module.title,
    detail: module.overview.plain,
    href: "#notes?module=" + module.id,
    action: "Read module " + module.id,
  };
  return {
    title: "Practice a scenario",
    detail: "Choose an answer and read the explanation for each option.",
    href: "#practice",
    action: "Open practice",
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
    <p>${esc(facts.format)}. ${esc(facts.selection)} Unscored items are unidentified.</p>
    <p>${esc(facts.delivery)}. ${esc(facts.prerequisites)}</p>
    <p>${esc(exam.provenance)}</p></details>
    <p class="guide-version">Guide v${exam.version} · Effective ${formatDate(exam.effective)}</p>
    <div class="chip-row"><a class="text-link" href="#caveats">Official guide policies ↗</a>
    <a class="text-link" href="#practice?source=official">Guide samples ↗</a></div></section>`;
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
  const next = studyNext(ctx);
  const readModules = ctx.data.modules.filter((module) => ctx.data.notes
    .filter((note) => note.module === module.id).every((note) => ctx.state.read.includes(note.id))).length;
  const stats = [
    ["Modules read", readModules, `of ${ctx.data.modules.length} modules`, "#notes"],
    ["Questions answered", scores.totalUnique, `of ${ctx.data.questions.length} practice questions`, "#practice"],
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
      <p class="source-line">${esc(ctx.data.exam.sources.guide)} · Blueprint weights apply to scored items. Accuracy uses all submitted answers.</p>
    </section><div class="dashboard-aside">
      <section class="card source-card"><h2>Study sources</h2>
        ${sourceLine(ctx.data.exam.sources.guide)}${sourceLine(ctx.data.exam.sources.course)}${sourceLine(ctx.data.exam.sources.timo)}
        <a class="text-link" href="#caveats">Exam guide and sources →</a></section>
      ${scores.totalUnique ? '<section class="card"><a class="text-link" href="#progress">Accuracy by concept →</a></section>' : ""}
    </div></div>`;
}

export function progressView(ctx) {
  const { concepts } = metrics(ctx.data, ctx.state);
  const rows = Object.keys(ctx.data.concepts).sort((a, b) =>
    (percentage(concepts[a].correct, concepts[a].answered) ?? 101) - (percentage(concepts[b].correct, concepts[b].answered) ?? 101) ||
    ctx.data.concepts[a].localeCompare(ctx.data.concepts[b]));
  return ctx.heading("", "Concept progress", "Review the topics with the lowest accuracy first.",
      '<a href="#dashboard" class="button secondary">← Dashboard</a>') + sourceLine(practiceSources(ctx.data.exam)) +
    `<div class="card">${table({ title: "Concept accuracy", head: ["Concept", "Attempts", "Accuracy", "Review a note"],
      body: rows.map((key) => {
        const question = ctx.data.questions.find((q) => q.concepts.includes(key));
        return [ctx.data.concepts[key], String(concepts[key].answered), summaryPercent(concepts[key]), ctx.data.note.get(question.noteIds[0]).title];
      }) })}</div><div class="chip-row concept-links">${rows.filter((key) => concepts[key].answered).map((key) => {
        const q = ctx.data.questions.find((item) => item.concepts.includes(key));
        return `<a class="chip" href="#note/${q.noteIds[0]}">${esc(ctx.data.concepts[key])} ↗</a>`;
      }).join("")}</div>`;
}
