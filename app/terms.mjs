import { cleanTerm, esc } from "./content.mjs";

export function mountTerms(ctx) {
  const panel = document.querySelector("#definition");
  let anchor;
  let visibleTerm;
  let pinned = false;
  let hideTimer;
  let capturedZone;
  let pendingSelection = "";

  function hide(restore = false) {
    clearTimeout(hideTimer);
    panel.hidden = true;
    anchor?.removeAttribute("aria-describedby");
    if (restore && anchor?.matches("button")) anchor.focus();
    anchor = null;
    pinned = false;
  }

  function position() {
    if (panel.hidden || !anchor?.isConnected) return;
    const rect = anchor.getBoundingClientRect();
    const left = Math.max(12, Math.min(rect.left, window.innerWidth - panel.offsetWidth - 12));
    const top = rect.bottom + panel.offsetHeight + 14 < window.innerHeight
      ? rect.bottom + 8 : Math.max(12, rect.top - panel.offsetHeight - 8);
    panel.style.left = left + "px";
    panel.style.top = top + "px";
  }

  function show(text, trigger, lock = false, saved = false) {
    clearTimeout(hideTimer);
    anchor?.removeAttribute("aria-describedby");
    anchor = trigger;
    pinned = lock;
    const term = ctx.data.findTerm(text);
    visibleTerm = term?.term || text;
    const alreadySaved = saved || ctx.state.unknown.some((item) => item.key === cleanTerm(visibleTerm));
    panel.innerHTML = `<div class="definition-heading"><strong>${esc(visibleTerm)}</strong>
      <button class="icon-button" type="button" data-close-definition aria-label="Close definition">×</button></div>
      ${term ? `<p id="term-meaning">${esc(term.definition)}</p><p class="analogy">${esc(term.analogy)}</p>`
        : '<p id="term-meaning"><strong>Needs definition</strong><br>TODO / needs verification</p>'}
      ${alreadySaved ? '<a class="text-link" href="#glossary/saved">Saved to My unknown terms</a>'
        : '<button class="button subtle" type="button" data-save-term>Save to My unknown terms</button>'}`;
    panel.hidden = false;
    if (anchor.matches("button")) anchor.setAttribute("aria-describedby", "term-meaning");
    position();
    if (lock) ctx.say(term ? `${term.term}. ${term.definition} ${term.analogy}` : `${text}. Needs definition. Saved for review.`);
  }

  function save(text, trigger) {
    const chosen = text.trim().replace(/\s+/g, " ").slice(0, 160);
    if (!chosen) return;
    const term = ctx.data.findTerm(chosen);
    const label = term?.term || chosen;
    const key = cleanTerm(label);
    if (!ctx.state.unknown.some((item) => item.key === key)) {
      ctx.state.unknown.push({ key, text: label, added: Date.now(), href: ctx.learningLink(trigger) });
      ctx.persist();
    }
    show(chosen, trigger, true, true);
  }

  const delayedHide = () => {
    clearTimeout(hideTimer);
    if (!pinned) hideTimer = setTimeout(hide, 210);
  };
  document.addEventListener("pointerover", (event) => {
    const trigger = event.target.closest("[data-term]");
    if (event.pointerType !== "mouse" || pinned || capturedZone || !trigger
        || trigger.contains(event.relatedTarget)) return;
    show(trigger.textContent, trigger);
  });
  document.addEventListener("pointerout", (event) => {
    const trigger = event.target.closest("[data-term]");
    if (trigger && !trigger.contains(event.relatedTarget)) delayedHide();
  });
  panel.addEventListener("pointerenter", () => clearTimeout(hideTimer));
  panel.addEventListener("pointerleave", delayedHide);
  window.addEventListener("scroll", position, { passive: true });
  window.addEventListener("resize", position);

  function selectedText(zone) {
    const selection = window.getSelection();
    if (!selection?.rangeCount || selection.isCollapsed) return "";
    const content = zone?.querySelector("[data-learning]");
    return content?.contains(selection.anchorNode) && content.contains(selection.focusNode)
      ? selection.toString().trim().slice(0, 160) : "";
  }

  function wordAt(event) {
    if (!("clientX" in event) || event.detail === 0) return "";
    const position = document.caretPositionFromPoint?.(event.clientX, event.clientY);
    const range = position ? null : document.caretRangeFromPoint?.(event.clientX, event.clientY);
    const node = position?.offsetNode ?? range?.startContainer;
    const offset = position?.offset ?? range?.startOffset;
    if (node?.nodeType !== Node.TEXT_NODE || !event.target.closest("[data-learning]").contains(node)) return "";
    for (const match of node.textContent.matchAll(/[\p{L}\p{N}_$][\p{L}\p{N}_.$:/‐‑–-]*/gu)) {
      if (offset >= match.index && offset <= match.index + match[0].length) {
        return match[0].replace(/[.:/‐‑–-]+$/, "");
      }
    }
    return "";
  }

  function setCapture(zone) {
    if (capturedZone) {
      capturedZone.removeAttribute("data-capturing");
      capturedZone.querySelector("[data-capture-toggle]")?.setAttribute("aria-expanded", "false");
      const form = capturedZone.querySelector("[data-word-form]");
      if (form) form.hidden = true;
    }
    capturedZone = zone;
    if (zone) {
      zone.setAttribute("data-capturing", "");
      zone.querySelector("[data-capture-toggle]").setAttribute("aria-expanded", "true");
      zone.querySelector("[data-word-form]").hidden = false;
    }
  }

  document.addEventListener("pointerdown", (event) => {
    const button = event.target.closest("[data-capture-toggle]");
    if (button) pendingSelection = selectedText(button.closest("[data-word-zone]"));
  });
  document.addEventListener("selectionchange", () => {
    const text = selectedText(capturedZone);
    if (text) capturedZone.querySelector("[name=phrase]").value = text;
  });
  document.addEventListener("submit", (event) => {
    if (!event.target.matches("[data-word-form]")) return;
    event.preventDefault();
    save(event.target.elements.phrase.value, event.target.querySelector("button[type=submit]"));
  });
  document.addEventListener("click", (event) => {
    const clicked = event.target;
    if (clicked.closest("[data-close-definition]")) {
      hide(true);
      return;
    }
    if (clicked.closest("[data-save-term]")) {
      save(visibleTerm, anchor);
      panel.querySelector("a")?.focus();
      return;
    }
    if (panel.contains(clicked)) return;
    const toggle = clicked.closest("[data-capture-toggle]");
    if (toggle) {
      const zone = toggle.closest("[data-word-zone]");
      const selection = pendingSelection || selectedText(zone);
      pendingSelection = "";
      hide();
      setCapture(capturedZone === zone ? null : zone);
      if (selection && capturedZone) {
        zone.querySelector("[name=phrase]").value = selection;
        save(selection, toggle);
      }
      return;
    }
    const term = clicked.closest("[data-term]");
    if (term) {
      if (capturedZone?.contains(term)) save(term.textContent, term);
      else if (pinned && anchor === term) hide();
      else show(term.textContent, term, true);
      return;
    }
    const content = clicked.closest("[data-learning]");
    if (content && capturedZone?.contains(content) && !clicked.closest("a, button, input, label, select, textarea")) {
      const selection = selectedText(capturedZone);
      const word = selection || wordAt(event);
      if (word) {
        event.preventDefault();
        event.stopPropagation();
        save(word, clicked);
        return;
      }
    }
    hide();
  }, true);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (!panel.hidden) hide(true);
      else if (capturedZone) {
        const toggle = capturedZone.querySelector("[data-capture-toggle]");
        setCapture(null);
        toggle.focus();
      }
    }
  });
  return () => { hide(); setCapture(null); };
}
