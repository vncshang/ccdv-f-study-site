import { readFile } from "node:fs/promises";
import { cleanTerm, parseNotes } from "../app/content.mjs";

const json = (name) => readFile(new URL(`../data/${name}.json`, import.meta.url), "utf8").then(JSON.parse);
const [exam, timo, official, concepts, notes, modules, glossary, labels, reference] = await Promise.all(
  ["exam", "questions", "official-samples", "concepts", "notes", "modules", "glossary", "trap-labels", "reference"].map(json),
);
const questions = [...timo, ...official];
const errors = [];
const check = (rule, text) => { if (!rule) errors.push(text); };
const nonempty = (value) => typeof value === "string" && value.trim().length > 0;
const unique = (values) => new Set(values).size === values.length;
const domainIds = exam.domains.map((row) => row.id);
const complete = [20, 17, 15, 12, 10, 10, 8, 8];
check(domainIds.join(",") === "integration,agents,prompt,models,eval,tools,security,code", "Expected eight domain IDs in blueprint order");
check(exam.domains.every((row, index) => row.weight === complete[index] && nonempty(row.title) && /^#[\da-f]{6}$/i.test(row.color)), "Domain weights, labels, or colors are invalid");
check(exam.facts.scored + exam.facts.unscored === exam.facts.items, "Item mix must add up to the exam total");
check(exam.domains.map((row) => row.guideNumber).join(",") === "2,1,6,5,4,8,7,3" &&
  exam.domains.every((row, index) => nonempty(row.guidePages) && row.objectives.length === [4, 3, 4, 3, 2, 3, 3, 2][index]),
  "Official domain numbering or objective counts are invalid");
check(exam.version === "1.1" && exam.effective === "2026-12-07" && exam.policies.retakeWaitDays.join(",") === "14,30,90" &&
  exam.policies.retakeMaxAttempts === 4 && exam.policies.retakeRollingMonths === 12, "Official guide revision or retake policy is inconsistent");
const termIds = new Set(glossary.map(({ id }) => id));
const noteIds = new Set(notes.map(({ id }) => id));
const tagIds = new Set(Object.keys(concepts));
for (const domain of exam.domains) {
  check(unique(domain.objectives.map((objective) => objective.title)), `${domain.title} repeats an objective`);
  for (const { title, noteIds: readings } of domain.objectives) {
    check(nonempty(title) && Array.isArray(readings) && readings.every((id) => noteIds.has(id)) && unique(readings)
      && notes.some((note) => readings.includes(note.id) && note.domains.includes(domain.id)),
    `${domain.title} has a missing or invalid reading for ${title}`);
  }
}
check(questions.filter((row) => row.source === "timo").length === 70, "Expected 70 independent Timo questions");
check(questions.filter((row) => row.source === "timo" && row.select === 2).length === 14, "Expected 14 Timo select-two questions");
check(official.length === 3 && official.every((row, i) => row.source === "official" && row.number === i + 1 && row.select === 1 &&
  row.correct.join(",") === "B" && row.domain === ["integration", "models", "tools"][i] && row.pages.answer === 11),
  "Official guide sample numbers, domains, answers, or rationale source do not match");
check(unique(questions.map((row) => row.id)), "Question IDs should be unique");
check(unique(notes.map((row) => row.id)), "Note IDs should be unique");
check(unique(modules.map((row) => row.id)) && modules.length === 5, "Expected five unique modules");
check(termIds.size === glossary.length, "Glossary IDs should be unique");
check(questions.filter((row) => row.source === "timo").map((row) => row.number).sort((a, b) => a - b).every((n, i) => i + 1 === n),
  "Timo question numbers must cover 1–70");
for (const row of questions) {
  const n = row.id;
  check(row.id === row.source + "-" + String(row.number).padStart(2, "0"), `${n} has an inconsistent ID`);
  check(["timo", "official"].includes(row.source) && domainIds.includes(row.domain), `${n} has an invalid source or domain`);
  check([1, 2].includes(row.select), `${n} has an unsupported selection size`);
  check(nonempty(row.stem) && nonempty(row.reasoningExam) && nonempty(row.reasoningPlain), `${n} is missing source text or an explanation`);
  check(row.options.length === row.select + 3 && unique(row.options.map((option) => option.id)), `${n} has an invalid option set`);
  check(row.correct.length === row.select && unique(row.correct) && row.correct.every((id) => row.options.some((option) => id === option.id)), `${n} has invalid correct options`);
  check(row.options.every((o) => ["A", "B", "C", "D", "E"].includes(o.id) && nonempty(o.text) && nonempty(o.exam)
    && nonempty(o.plain) && (row.correct.includes(o.id) ? !o.trap : Object.hasOwn(labels, o.trap))), `${n} is missing an option explanation or trap label`);
  check(row.concepts.length && unique(row.concepts) && row.concepts.every((id) => tagIds.has(id)), `${n} has an invalid concept tag`);
  check(row.noteIds.length && unique(row.noteIds) && row.noteIds.every((id) => noteIds.has(id)), `${n} links to an unknown note`);
  check(["question", "answer"].every((key) => Number.isInteger(row.pages[key]) && row.pages[key] >= 1), `${n} needs valid source-page numbers`);
}
for (const id of tagIds) check(questions.some((q) => q.concepts.includes(id)), `Unused concept ${id}`);
for (const module of modules) {
  for (const mode of ["exam", "plain"]) {
    const focus = module.focus?.[mode];
    check(nonempty(module.overview?.[mode]) && Array.isArray(focus) && focus.length >= 3 && focus.every(nonempty),
      `Module ${module.id} needs an exam-focused overview in ${mode} mode`);
  }
  for (const recall of [module.recall, module.plainRecall]) {
    check(Array.isArray(recall) && recall.length >= 5 && recall.length <= 8 && recall.every(nonempty),
      `Module ${module.id} needs 5–8 recall points in each mode`);
  }
}
const obligatorySections = ["What it is", "Why it matters", "How it works", "Tiny example", "Key rules", "Common traps", "What would break without this rule?"];
const noteSections = new Map();
for (const [index, note] of notes.entries()) {
  const { id } = note;
  check(modules.some((module) => module.id === note.module), `${id} links to an unknown module`);
  check(note.domains.length && unique(note.domains) && note.domains.every((domain) => domainIds.includes(domain)), `${id} has an invalid domain tag`);
  check(["core", "extra"].includes(note.classification) && nonempty(note.sourceLines), `${id} needs a classification and source`);
  check(note.terms.length && unique(note.terms) && note.terms.every((term) => termIds.has(term)), `${id} has an invalid glossary link`);
  check(unique(note.prerequisites) && note.prerequisites.every((ref) => notes.slice(0, index).some((earlier) => earlier.id === ref)), `${id} has an invalid or forward prerequisite`);
  const doc = await readFile(new URL(`../notes/${id}.md`, import.meta.url), "utf8");
  const [, precise, simple] = doc.split(/<!-- (?:exam|plain) -->/);
  check(nonempty(precise) && nonempty(simple) && precise !== simple, `${id} needs both written modes`);
  if (!precise || !simple) continue;
  const modes = [parseNotes(precise), parseNotes(simple)];
  noteSections.set(id, modes);
  for (const mode of modes) {
    check(obligatorySections.every((heading) => mode.some((section) => section.title === heading && nonempty(section.text)
      && (heading !== "Key rules" || section.bold))), `${id} is missing or misformatting a required section`);
    check(mode.every((section) => !section.body || (section.body.length && section.body.every((row) => row.length === section.head.length))), `${id} contains a malformed table`);
  }
}
const forms = new Map();
for (const row of glossary) {
  check(nonempty(row.term) && nonempty(row.definition) && nonempty(row.analogy), `${row.id} needs a definition and analogy`);
  for (const term of [row.term, ...row.aliases]) {
    const key = cleanTerm(term);
    check(!forms.has(key) || forms.get(key) === row.id, `Glossary alias “${term}” resolves to more than one term`);
    forms.set(key, row.id);
  }
}
for (const required of ["token", "context window", "API", "SDK", "REST", "JSON", "schema", "prompt", "system prompt", "few-shot", "hook",
  "agent", "workflow", "orchestrator", "subagent", "MCP", "transport (stdio/HTTP)", "tool use", "tool_result", "stop reason", "streaming",
  "batch", "prompt caching", "cache breakpoint", "TTL", "idempotency", "backoff", "rate limit", "429/529", "retriable vs terminal error",
  "LLM-as-judge", "golden set", "regression", "prompt injection", "least privilege", "PreToolUse", "CLAUDE.md", "Skill", "plugin",
  "beta header", "alias vs pinned model ID", "Bedrock", "Vertex AI", "ZDR", "HIPAA/BAA"]) {
  check(forms.has(cleanTerm(required)), `Missing required glossary entry “${required}”`);
}
for (const item of reference.cheat) {
  check(noteSections.get(item.note)?.every((mode) => mode.some((section) => section.title === item.section && section.body)),
    `Cheat sheet table “${item.label}” is missing`);
}
if (errors.length) {
  console.error(errors.map((error) => "- " + error).join("\n"));
  process.exitCode = 1;
} else {
  console.log(`Validated ${timo.length} Timo questions (14 select-two), ${official.length} official samples, ${questions.reduce((total, q) => total + q.options.length, 0)} option explanations per mode, ${notes.length} notes, ${domainIds.length} domains, ${tagIds.size} concepts, and ${glossary.length} glossary terms.`);
}
