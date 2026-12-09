import { esc, loadContent } from "./content.mjs";
import { loadProgress, newProgress, normalize, saveProgress } from "./progress.mjs";
import { dashboardView, progressView } from "./study.mjs";
import { noteView, notesMatches, notesView } from "./notes.mjs";
import {
  activeQuestion, mockReviewView, mockView, navigateFilters, practiceView, selectionChanged, tickMock, trainingAction,
} from "./training.mjs";
import {
  caveatView, cheatView, glossaryMatches, glossaryView, settingsView,
} from "./reference.mjs";
import { mountTerms } from "./terms.mjs";

const menuGroups = [
  { label: "Study", links: [
    ["dashboard", "Dashboard", "⌂"], ["notes", "Study notes", "▤"],
    ["practice", "Practice", "◉"], ["mock", "Mock exam", "◷"],
  ] },
  { label: "Reference", links: [
    ["glossary", "Glossary", "Aa"], ["cheat", "Cheat sheet", "▦"], ["settings", "Settings", "⚙"],
  ] },
];

const views = {
  dashboard: dashboardView, notes: notesView, note: noteView, practice: practiceView, mock: mockView,
  "mock-review": mockReviewView, progress: progressView,
  glossary: glossaryView, cheat: cheatView, caveats: caveatView, settings: settingsView,
};
const navFor = { note: "notes", "mock-review": "mock", progress: "dashboard" };
const previousRoutes = new Map([["review", "practice"], ["mistakes", "practice"], ["traps", "cheat"]]);
const main = document.querySelector("#main");
const nav = document.querySelector("#site-nav");
const navigationButton = document.querySelector(".nav-toggle");
const announcement = document.querySelector("#announcement");
const warning = document.querySelector("#storage-warning");
const quickActions = document.querySelector("#quick-actions");
let announceFrame;

const heading = (_section, title, text = "", actions = "") => `<div class="page-head">
  <div><h1 tabindex="-1">${esc(title)}</h1>${text ? `<p>${esc(text)}</p>` : ""}</div>${actions ? `<div class="page-actions">${actions}</div>` : ""}</div>`;

function readRoute() {
  const [path, search] = (location.hash.slice(1) || "dashboard").split("?", 2);
  try {
    const parts = path.split("/").map(decodeURIComponent);
    const replacement = previousRoutes.get(parts[0]);
    if (replacement) return { name: replacement, path: replacement, parts: [replacement], query: new URLSearchParams() };
    const known = Object.hasOwn(views, parts[0]);
    if (known) return { name: parts[0], path, parts, query: new URLSearchParams(search) };
  } catch (error) {
    // An invalid copied link opens the dashboard.
  }
  return { name: "dashboard", path: "dashboard", parts: ["dashboard"], query: new URLSearchParams() };
}

function setMenu(open) {
  navigationButton.setAttribute("aria-expanded", String(open));
  nav.classList.toggle("mobile-open", open);
}

function renderShell(ctx) {
  const active = navFor[ctx.route.name] || ctx.route.name;
  for (const link of nav.querySelectorAll("a")) {
    if (link.hash.slice(1) === active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  const label = menuGroups.flatMap((group) => group.links).find(([id]) => id === active)?.[1] ||
    (ctx.route.name === "caveats" ? "Exam guide" : "Dashboard");
  document.querySelector("#breadcrumb").innerHTML = `<span class="breadcrumb-code">CCDV-F</span><span class="breadcrumb-slash" aria-hidden="true">/</span><span>${esc(label)}</span>`;
  document.title = label + " · Claude Study Desk";
  const isDark = ctx.state.preferences.theme === "dark";
  quickActions.innerHTML = `<button type="button" class="icon-button theme-switch" data-action="theme" aria-label="${isDark ? "Switch to light theme" : "Switch to dark theme"}" title="${isDark ? "Light theme" : "Dark theme"}">${isDark ? "☀" : "☾"}</button>`;
  warning.hidden = !ctx.warning;
  warning.textContent = ctx.warning;
}

function setup(data) {
  const { state, warning: storageWarning } = loadProgress(data);
  const ctx = {
    data, state, main, warning: storageWarning, route: readRoute(),
    view: { practice: null, glossaryLimit: 36 }, heading,
    learningLink(trigger) {
      const note = trigger?.closest("[data-note-id]");
      if (note) return "#note/" + note.dataset.noteId;
      if (ctx.route.name === "note") return "#note/" + ctx.route.parts[1];
      const question = activeQuestion(ctx);
      return question ? "#practice/" + question.id : "";
    },
    persist() {
      ctx.warning = saveProgress(ctx.state);
      warning.hidden = !ctx.warning;
      warning.textContent = ctx.warning;
    },
    say(message) {
      cancelAnimationFrame(announceFrame);
      announcement.textContent = "";
      announceFrame = requestAnimationFrame(() => { announcement.textContent = message; });
    },
    go(hash) {
      if (location.hash === hash) {
        ctx.route = readRoute();
        ctx.paint({ focus: true, top: true });
      } else location.hash = hash;
    },
    paint({ focus = false, top = false } = {}) {
      resetTerms();
      document.documentElement.dataset.theme = ctx.state.preferences.theme;
      document.documentElement.dataset.size = ctx.state.preferences.size;
      document.body.dataset.page = ctx.route.name;
      renderShell(ctx);
      main.innerHTML = views[ctx.route.name](ctx);
      main.removeAttribute("aria-busy");
      const deepLink = top && ctx.route.name === "note" ? document.getElementById("topic-" + ctx.route.parts[1]) : null;
      if (deepLink) deepLink.scrollIntoView({ block: "start" });
      else if (top) window.scrollTo(0, 0);
      if (focus) {
        const target = typeof focus === "string" ? main.querySelector(focus) || main : deepLink?.querySelector("h3") || main.querySelector("h1") || main;
        if (!target.hasAttribute("tabindex") && !target.matches("a, button, input")) target.tabIndex = -1;
        target.focus({ preventScroll: top });
      }
      tickMock(ctx);
    },
  };
  const resetTerms = mountTerms(ctx);
  nav.innerHTML = menuGroups.map(({ label, links }) => `<div class="nav-group"><p>${esc(label)}</p>${links.map(([id, title, icon]) =>
    `<a href="#${id}"><span class="nav-icon" aria-hidden="true">${icon}</span><span>${esc(title)}</span></a>`).join("")}</div>`).join("");
  document.querySelector("#footer").innerHTML = '<span>Claude Study Desk</span><a href="#caveats">Exam guide and sources</a>';
  navigationButton.addEventListener("click", () => setMenu(navigationButton.getAttribute("aria-expanded") === "false"));
  nav.addEventListener("click", (event) => {
    if (event.target.closest("a")) setMenu(false);
  });
  window.addEventListener("hashchange", () => {
    setMenu(false);
    ctx.route = readRoute();
    ctx.view.glossaryLimit = 36;
    ctx.paint({ focus: true, top: true });
  });
  document.addEventListener("click", (event) => click(ctx, event));
  main.addEventListener("submit", (event) => submit(ctx, event));
  main.addEventListener("change", (event) => change(ctx, event));
  main.addEventListener("input", (event) => search(ctx, event.target));
  window.addEventListener("focus", () => tickMock(ctx));
  setInterval(() => tickMock(ctx), 1000);
  ctx.paint({ top: ctx.route.name === "note" });
}

function jumpTo(id) {
  const destination = document.getElementById(id);
  if (!destination) return false;
  const target = destination.querySelector("h2, h3") || destination;
  target.tabIndex = -1;
  target.focus({ preventScroll: true });
  destination.scrollIntoView({ block: "start" });
  return true;
}

function click(ctx, event) {
  const target = event.target;
  if (target.closest(".skip")) {
    event.preventDefault();
    ctx.main.focus();
    return;
  }
  const scroll = target.closest("[data-scroll]");
  if (scroll) {
    if (jumpTo(scroll.dataset.scroll)) event.preventDefault();
    return;
  }
  const option = target.closest(".option");
  if (option && !target.closest("input, label, button, a")) option.querySelector("input").click();
  const control = target.closest("[data-action]");
  if (!control || control.disabled) return;
  event.preventDefault();
  const { action, value, target: setting } = control.dataset;
  if (trainingAction(ctx, control)) return;
  switch (action) {
    case "theme":
      ctx.state.preferences.theme = ctx.state.preferences.theme === "light" ? "dark" : "light";
      ctx.persist();
      document.documentElement.dataset.theme = ctx.state.preferences.theme;
      renderShell(ctx);
      quickActions.querySelector(".theme-switch").focus();
      return;
    case "mode": {
      const reader = setting === "module";
      const sections = reader && window.scrollY ? [...ctx.main.querySelectorAll(".reader-flow > [id]")] : [];
      const jumpOffset = sections.length ? parseFloat(getComputedStyle(sections[0]).scrollMarginTop) : 0;
      const readingLine = Math.max(control.getBoundingClientRect().bottom + 12, jumpOffset + 1);
      const section = sections.find((item) => item.getBoundingClientRect().bottom > readingLine);
      const topBefore = section?.getBoundingClientRect().top;
      ctx.state.preferences[reader ? "noteMode" : "mode"] = value;
      ctx.persist();
      const focus = `[data-action="mode"][data-target="${setting}"][data-value="${value}"]`;
      if (!reader) {
        ctx.paint({ focus });
        return;
      }
      ctx.paint();
      if (section) {
        const replacement = document.getElementById(section.id).getBoundingClientRect();
        const targetTop = Math.max(topBefore, readingLine - replacement.height + 12);
        window.scrollBy(0, replacement.top - targetTop);
      }
      ctx.main.querySelector(focus).focus({ preventScroll: true });
      return;
    }
    case "preference":
      ctx.state.preferences[setting] = value;
      ctx.persist();
      ctx.paint({ focus: `[data-action="preference"][data-target="${setting}"][data-value="${value}"]` });
      return;
    case "mark-module": {
      const ids = ctx.data.notes.filter((note) => String(note.module) === value).map((note) => note.id);
      const read = !ids.every((id) => ctx.state.read.includes(id));
      ctx.state.read = read ? [...new Set([...ctx.state.read, ...ids])] : ctx.state.read.filter((id) => !ids.includes(id));
      ctx.persist();
      control.setAttribute("aria-pressed", String(read));
      control.textContent = read ? "✓ Module marked as read" : "Mark module as read";
      ctx.say(read ? "Module marked as read." : "Module marked unread.");
      return;
    }
    case "remove-term":
      ctx.state.unknown = ctx.state.unknown.filter((item) => item.key !== value);
      ctx.persist();
      ctx.paint({ focus: '[data-form="glossary-search"] input' });
      ctx.say("Term removed.");
      return;
    case "more-terms": {
      ctx.view.glossaryLimit += 36;
      const input = ctx.main.querySelector('[data-form="glossary-search"] input');
      ctx.main.querySelector("#glossary-matches").innerHTML = glossaryMatches(ctx, input.value);
      const more = ctx.main.querySelector('[data-action="more-terms"]');
      if (more) more.focus();
      else input.focus();
      return;
    }
    case "print":
      window.print();
      return;
    case "export": {
      const file = new Blob([JSON.stringify(ctx.state, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.download = "claude-study-progress.json";
      link.href = url;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      ctx.say("Progress backup exported.");
      return;
    }
    case "pick-import":
      ctx.main.querySelector("#import-progress").click();
      return;
    case "reset":
      if (!window.confirm("Reset all study progress on this device? A JSON backup can restore it later.")) return;
      ctx.state = { ...newProgress(), preferences: ctx.state.preferences };
      ctx.view.practice = null;
      ctx.persist();
      ctx.paint({ focus: true });
      ctx.say("Study progress reset.");
      return;
  }
}

function formQuery(form) {
  return new URLSearchParams([...new FormData(form)].filter(([, value]) => value));
}
function setSearchRoute(ctx, query, path = ctx.route.path) {
  const hash = "#" + path + (query.size ? "?" + query.toString() : "");
  history.replaceState(null, "", hash);
  ctx.route = readRoute();
}

function search(ctx, input) {
  const form = input.closest("form");
  if (!form) return;
  if (form.dataset.form === "note-filters") {
    setSearchRoute(ctx, formQuery(form), "notes");
    ctx.main.querySelector("#notes-matches").innerHTML = notesMatches(ctx, Object.fromEntries(new FormData(form)));
  } else if (form.dataset.form === "glossary-search") {
    setSearchRoute(ctx, formQuery(form));
    ctx.view.glossaryLimit = 36;
    ctx.main.querySelector("#glossary-matches").innerHTML = glossaryMatches(ctx, input.value, ctx.route.parts[1] === "saved");
  }
}

function submit(ctx, event) {
  const form = event.target;
  if (!form.dataset.form) return;
  event.preventDefault();
  if (form.dataset.form === "practice-filters") navigateFilters(ctx, form);
  if (form.dataset.form === "note-filters" || form.dataset.form === "glossary-search") search(ctx, form.elements.q);
}

async function change(ctx, event) {
  const input = event.target;
  if (input.name === "choice") selectionChanged(ctx, input);
  else if (input.form?.dataset.form === "practice-filters") navigateFilters(ctx, input.form);
  else if (input.id === "import-progress" && input.files.length) {
    const status = ctx.main.querySelector("#settings-status");
    const file = input.files[0];
    if (file.size > 5 * 1024 * 1024) {
      status.textContent = "Choose a Study Desk backup under 5 MB.";
      input.value = "";
      return;
    }
    try {
      const imported = normalize(JSON.parse(await file.text()), ctx.data);
      if (!window.confirm("Replace this device’s progress with the imported backup?")) return;
      ctx.state = imported;
      ctx.view.practice = null;
      ctx.persist();
      ctx.paint({ focus: true });
      ctx.main.querySelector("#settings-status").textContent = "Progress imported.";
    } catch (error) {
      status.textContent = "This file could not be read as a Study Desk progress backup.";
    } finally {
      input.value = "";
    }
  }
}

try {
  setup(await loadContent());
} catch (error) {
  console.error(error);
  main.removeAttribute("aria-busy");
  main.innerHTML = heading("", "The study desk couldn’t open", "Start the local server with npm start, then open the URL it prints.");
}
