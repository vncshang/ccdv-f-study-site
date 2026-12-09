import { cleanTerm } from "./content.mjs";

export const storageKey = "claude-study-desk-v1";
export const day = 86_400_000;
export const confidenceOptions = ["guessed", "unsure", "sure"];
export const rating = { lucky: "Lucky, review anyway", dangerous: "Dangerous misconception" };

export const newProgress = () => ({
  version: 1, preferences: { theme: "light", size: "standard", mode: "exam", noteMode: "plain" },
  read: [], attempts: [], bookmarks: [], reflections: {}, unknown: [],
  reviews: [], mock: null,
});
const list = (value) => Array.isArray(value) ? value : [];
const object = (value) => value && typeof value === "object" && !Array.isArray(value) ? value : {};
const validDate = (value) => Number.isSafeInteger(value) && value > 0 && value <= 8_640_000_000_000_000;
const gradeFormat = (selected, question) => [...new Set(list(selected))]
  .filter((id) => question.options.some((option) => option.id === id)).slice(0, question.select);
const sanitizeConfidence = (value) => confidenceOptions.includes(value) ? value : null;

export function normalize(value, data) {
  if (!value || value.version !== 1) throw new Error("This file is not a Study Desk progress backup.");
  const state = newProgress();
  const prefs = object(value.preferences);
  for (const [key, choices] of Object.entries({
    theme: ["light", "dark"], size: ["standard", "large", "larger"], mode: ["exam", "plain"], noteMode: ["exam", "plain"],
  })) {
    if (choices.includes(prefs[key])) state.preferences[key] = prefs[key];
  }
  state.read = [...new Set(list(value.read).filter((id) => data.note.has(id)))];
  state.bookmarks = [...new Set(list(value.bookmarks).filter((id) => data.q.has(id)))];
  state.reflections = Object.fromEntries(Object.entries(object(value.reflections))
    .filter(([id, text]) => data.q.has(id) && typeof text === "string")
    .map(([id, text]) => [id, text.trim().slice(0, 220)]));
  state.attempts = list(value.attempts).flatMap((row) => {
    const q = data.q.get(row?.qid);
    if (!q || !validDate(row.at)) return [];
    const choices = gradeFormat(row.choices, q);
    if (!choices.length) return [];
    return [{
      qid: q.id, choices, correct: grade(q, choices), at: row.at, confidence: sanitizeConfidence(row.confidence),
      mode: ["mock", "review"].includes(row.mode) ? row.mode : "practice",
    }];
  });
  const unknown = new Map();
  for (const row of list(value.unknown)) {
    if (typeof row?.text !== "string" || !row.text.trim()) continue;
    const text = row.text.trim().slice(0, 160);
    const href = typeof row.href === "string" && /^#(?:note\/[a-z\d-]+|practice\/(?:timo|official)-\d{2})$/.test(row.href) ? row.href : "";
    const key = cleanTerm(text);
    unknown.set(key, { key, text, href, added: validDate(row.added) ? row.added : Date.now() });
  }
  state.unknown = [...unknown.values()];
  const reviewRows = new Map();
  for (const row of list(value.reviews)) {
    if (typeof row?.id !== "string" || !/^[a-z0-9-]+:\d+:[137]$/.test(row.id)
        || !data.q.has(row.origin) || !data.q.has(row.question)
        || ![1, 3, 7].includes(row.interval) || !validDate(row.due)) continue;
    reviewRows.set(row.id, {
      id: row.id, origin: row.origin, question: row.question, interval: row.interval,
      due: row.due, done: validDate(row.done) ? row.done : null,
    });
  }
  state.reviews = [...reviewRows.values()];
  state.mock = normalizeMock(value.mock, data);
  return state;
}

function normalizeMock(raw, data) {
  if (!raw || !["active", "finished"].includes(raw.status) || !validDate(raw.deadline)) return null;
  const ids = [...new Set(list(raw.ids))];
  const examItems = data.questions.filter((q) => q.source === "timo");
  if (ids.length !== examItems.length || ids.some((id) => data.q.get(id)?.source !== "timo")) return null;
  const order = Object.fromEntries(ids.map((qid) => {
    const q = data.q.get(qid);
    const saved = [...new Set(list(raw.order?.[qid]))];
    const source = q.options.map((option) => option.id);
    return [qid, saved.length === source.length && saved.every((id) => source.includes(id)) ? saved : shuffle(source)];
  }));
  const answers = Object.fromEntries(ids.flatMap((qid) => raw.answers?.[qid] ? [[qid,
    { choices: gradeFormat(raw.answers[qid].choices, data.q.get(qid)), confidence: sanitizeConfidence(raw.answers[qid].confidence) },
  ]] : []));
  return {
    status: raw.status, deadline: raw.deadline, ids, order, answers,
    flagged: [...new Set(list(raw.flagged).filter((id) => ids.includes(id)))],
    index: Number.isInteger(raw.index) && raw.index >= 0 && raw.index < ids.length ? raw.index : 0,
    finishedAt: validDate(raw.finishedAt) ? raw.finishedAt : null, expired: raw.expired === true,
  };
}

export function loadProgress(data) {
  try {
    const raw = localStorage.getItem(storageKey);
    return { state: raw ? normalize(JSON.parse(raw), data) : newProgress(), warning: "" };
  } catch (error) {
    return { state: newProgress(), warning: "Saved progress could not be read. You can import a backup in Settings." };
  }
}

export function saveProgress(state) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
    return "";
  } catch (error) {
    return "Your browser could not save progress. Export a backup in Settings before closing this tab.";
  }
}

export function shuffle(values) {
  const copy = [...values];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function grade(question, choices) {
  return choices.length === question.select && question.correct.every((id) => choices.includes(id));
}

export function confidenceFlag(correct, confidence) {
  if (correct && confidence === "guessed") return "lucky";
  if (!correct && confidence === "sure") return "dangerous";
  return null;
}

export function attemptsByQuestion(state) {
  const result = new Map();
  for (const attempt of state.attempts) {
    if (!result.has(attempt.qid)) result.set(attempt.qid, []);
    result.get(attempt.qid).push(attempt);
  }
  return result;
}

export function metrics(data, state) {
  const domains = Object.fromEntries(data.exam.domains.map((domain) => [domain.id, { answered: 0, correct: 0, unique: new Set() }]));
  const concepts = Object.fromEntries(Object.keys(data.concepts).map((id) => [id, { answered: 0, correct: 0 }]));
  for (const attempt of state.attempts) {
    const question = data.q.get(attempt.qid);
    const domain = domains[question.domain];
    domain.unique.add(question.id);
    domain.answered++;
    domain.correct += Number(attempt.correct);
    for (const tag of question.concepts) {
      concepts[tag].answered++;
      concepts[tag].correct += Number(attempt.correct);
    }
  }
  const attempts = attemptsByQuestion(state);
  return { domains, concepts, attempts, totalUnique: attempts.size };
}

export const missed = (state, qid) => state.attempts.some((attempt) => attempt.qid === qid && !attempt.correct);
export const percentage = (correct, total) => total ? Math.round(correct / total * 100) : null;
export const dueReviews = (state, now = Date.now()) => state.reviews.filter((row) => !row.done && row.due <= now).sort((a, b) => a.due - b.due);
export const pendingReviews = (state) => state.reviews.filter((row) => !row.done).sort((a, b) => a.due - b.due);
export const reviewTime = (time) => new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(time);

function neighbours(data, question) {
  const ranked = data.questions.filter((candidate) => candidate.id !== question.id).map((candidate) => {
    const commonNotes = candidate.noteIds.filter((id) => question.noteIds.includes(id)).length;
    const commonTags = candidate.concepts.filter((tag) => question.concepts.includes(tag)).length;
    return { candidate, score: commonNotes * 6 + commonTags * 5 + Number(candidate.domain === question.domain) };
  });
  return ranked.filter((item) => item.score > 1)
    .sort((a, b) => b.score - a.score || a.candidate.number - b.candidate.number)
    .map((item) => item.candidate.id);
}

export function record(data, state, question, choices, confidence, mode, options = {}) {
  const at = options.at ?? Date.now();
  const checked = { qid: question.id, choices: [...choices], correct: grade(question, choices), confidence, at, mode };
  state.attempts.push(checked);
  const completed = state.reviews.find((row) => row.id === options.reviewId && !row.done);
  if (completed) completed.done = at;
  if (!checked.correct && !state.reviews.some((row) => row.origin === question.id && !row.done)) {
    const related = neighbours(data, question).slice(0, 3);
    for (const [index, interval] of [1, 3, 7].entries()) {
      state.reviews.push({
        id: `${question.id}:${at}:${interval}`, origin: question.id,
        question: related[index] ?? question.id, interval, due: at + interval * day, done: null,
      });
    }
  }
  return checked;
}

export function newMock(data, now = Date.now()) {
  const questions = data.questions.filter((q) => q.source === "timo");
  return {
    status: "active", ids: questions.map((q) => q.id), index: 0,
    order: Object.fromEntries(questions.map((q) => [q.id, shuffle(q.options.map((option) => option.id))])),
    deadline: now + data.exam.facts.minutes * 60_000, answers: {}, flagged: [],
    finishedAt: null, expired: false,
  };
}

export function finishMock(data, state, expired = false, now = Date.now()) {
  const run = state.mock;
  if (run?.status !== "active") return;
  run.status = "finished";
  run.finishedAt = now;
  run.expired = expired;
  for (const qid of run.ids) {
    const answer = run.answers[qid];
    if (answer?.choices?.length) record(data, state, data.q.get(qid), answer.choices, answer.confidence, "mock", { at: now });
  }
}

export function mockCounts(data, run) {
  const domains = Object.fromEntries(data.exam.domains.map(({ id }) => [id, { total: 0, correct: 0 }]));
  let correct = 0;
  let answered = 0;
  let partial = 0;
  for (const id of run.ids) {
    const question = data.q.get(id);
    const choices = run.answers[id]?.choices || [];
    domains[question.domain].total++;
    if (choices.length) answered++;
    if (choices.length && choices.length !== question.select) partial++;
    if (grade(question, choices)) {
      correct++;
      domains[question.domain].correct++;
    }
  }
  return { total: run.ids.length, answered, correct, partial, domains };
}
