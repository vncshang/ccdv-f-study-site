import { domainTag, esc, practiceSources, sourceLine, table } from "./content.mjs";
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
    detail: note !== selected ? `Start here to prepare for ${domain.title}, ${domain.weight}% of the official blueprint.` :
      `${domain.title} accounts for ${domain.weight}% of the official blueprint. ${score.answered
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
      <p class="source-line">${esc(ctx.data.exam.sources.guide)} · Blueprint weights apply to scored items. Accuracy uses all submitted answers.</p>
    </section><div class="dashboard-aside">
      <section class="card"><h2>Where to focus</h2>
        ${weak.length ? `<ul class="focus-list">${weak.map((domain) => `<li><a href="#practice?domain=${domain.id}&amp;missed=1">${domainTag(domain)}</a><strong>${summaryPercent(scores.domains[domain.id])}</strong></li>`).join("")}</ul>`
          : "<p>Take a few practice questions to see which areas need another look.</p>"}
        <a class="text-link" href="#review">View spaced review →</a></section>
      <section class="card"><h2>Accuracy by concept</h2><p>See how you’re doing on the topics inside each domain.</p><a class="text-link" href="#progress">View concept progress →</a></section>
      <section class="card source-card"><h2>Study sources</h2>
        ${sourceLine(ctx.data.exam.sources.guide)}${sourceLine(ctx.data.exam.sources.course)}${sourceLine(ctx.data.exam.sources.timo)}
        <a class="text-link" href="#caveats">Conflicts &amp; caveats →</a></section>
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
