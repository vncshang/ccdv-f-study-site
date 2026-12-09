export const esc = (value = "") => String(value).replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[char]);

export const cleanTerm = (value) => value.normalize("NFKC").toLowerCase()
  .replace(/[’]/g, "'").replace(/[‐‑–]/g, "-").trim().replace(/\s+/g, " ");

const read = async (file, type = "json") => {
  const response = await fetch(new URL(".." + file, import.meta.url), { credentials: "omit" });
  if (!response.ok) throw new Error(`Unable to read ${file}.${response.status ? ` (${response.status})` : ""}`);
  return type === "json" ? response.json() : response.text();
};
const byId = (rows) => new Map(rows.map((row) => [row.id, row]));

export async function loadContent() {
  const [exam, timo, samples, modules, notes, glossary, concepts, trapLabels, reference] = await Promise.all(
    ["exam", "questions", "official-samples", "modules", "notes", "glossary", "concepts", "trap-labels", "reference"]
      .map((file) => read(`/data/${file}.json`)),
  );
  const questions = [...timo, ...samples];
  const pages = await Promise.all(notes.map(async (note) => {
    const document = await read(`/notes/${note.id}.md`, "text");
    const [, examMode, plainMode] = document.split(/<!-- (?:exam|plain) -->/);
    return [note.id, { exam: parseNotes(examMode), plain: parseNotes(plainMode) }];
  }));
  const terms = byId(glossary);
  const lookups = new Map(glossary.flatMap((term) => [term.term, ...term.aliases].map((alias) => [cleanTerm(alias), term.id])));
  const aliases = [...lookups.keys()].sort((a, b) => b.length - a.length).map(aliasPattern);
  const regexp = new RegExp(`(?<![\\p{L}\\p{N}_])(?:${aliases.join("|")})(?![\\p{L}\\p{N}_])`, "giu");
  const visitTerms = (source) => {
    let end = 0;
    let output = "";
    for (const match of String(source).matchAll(regexp)) {
      const term = lookups.get(cleanTerm(match[0]));
      output += esc(source.slice(end, match.index));
      output += `<button class="term" type="button" data-term="${esc(term)}">${esc(match[0])}</button>`;
      end = match.index + match[0].length;
    }
    return output + esc(source.slice(end));
  };
  return {
    exam, questions, modules, notes, glossary, concepts, trapLabels, reference, terms, lookups,
    domains: byId(exam.domains), q: byId(questions), note: byId(notes), pages: new Map(pages),
    text: visitTerms,
    findTerm: (text) => terms.get(lookups.get(cleanTerm(text))),
  };
}

function aliasPattern(alias) {
  return alias.split("").map((char) => {
    if (char === "-") return "[-‐‑–]";
    if (char === "'") return "['’]";
    if (char === " ") return "\\s+";
    return /[.*+?^${}()|[\]\\]/.test(char) ? "\\" + char : char;
  }).join("");
}

export function parseNotes(text) {
  return text.trim().split(/^## /m).filter(Boolean).map((entry) => {
    const newline = entry.indexOf("\n");
    const title = entry.slice(0, newline).trim();
    const block = entry.slice(newline + 1).trim();
    if (block.startsWith("|")) {
      const rows = block.split(/\r?\n/).map((line) => line.trim().slice(1, -1).split("|").map((cell) => cell.trim()));
      const [head, , ...body] = rows;
      return { title, head, body };
    }
    const bold = block.startsWith("**") && block.endsWith("**");
    return { title, bold, text: bold ? block.slice(2, -2) : block };
  });
}

export function table(section, text = esc) {
  return `<div class="table-scroll" tabindex="0" role="region" aria-label="${esc(section.title)}"><table>
    <thead><tr>${section.head.map((cell) => `<th scope="col">${text(cell)}</th>`).join("")}</tr></thead>
    <tbody>${section.body.map((row) => `<tr>${row.map((cell, index) => index
      ? `<td>${text(cell)}</td>` : `<th scope="row">${text(cell)}</th>`).join("")}</tr>`).join("")}</tbody>
    </table></div>`;
}
export const domainTag = (domain) => `<span class="domain-tag" style="--domain:${domain.color}"><i></i>${esc(domain.title)}</span>`;
export const verifyTag = '<a class="verify-tag" href="https://platform.claude.com/docs" target="_blank" rel="noopener noreferrer">Verify at platform.claude.com ↗</a>';
export const sourceLine = (value) => `<p class="source-line">${esc(value)}</p>`;
export const questionLabel = (row) => row.source === "official" ? `Guide sample ${row.number}` : `Timo #${row.number}`;
export const practiceSources = (exam) => `Official guide samples · ${exam.sources.timo}`;
export const modeControls = (mode, target) => `<div class="mode-control"><span>Explain it simpler</span>
  <div class="segmented" role="group" aria-label="Explanation mode">
    ${["exam", "plain"].map((item) => `<button type="button" data-action="mode" data-target="${target}" data-value="${item}" aria-pressed="${mode === item}">${item === "exam" ? "Exam" : "Plain"}</button>`).join("")}
  </div></div>`;

export function wordTools() {
  return `<div class="word-tools"><button data-capture-toggle type="button" class="button subtle" aria-expanded="false">I don’t know this word</button>
    <form data-word-form hidden><label>Tap a word, select a phrase, or type it
      <input name="phrase" type="text" maxlength="160" required autocomplete="off" placeholder="Word or phrase"></label>
      <button class="button secondary" type="submit">Save and define</button>
    </form></div>`;
}
