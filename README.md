# Claude Study Desk

A local study website for the Claude Certified Developer – Foundations exam. It contains the supplied course notes, the independent Timo practice set, and tools for reviewing the concepts behind each answer.

## Open the site on Windows

Double-click **Start Study Desk.exe** in the project folder. It starts the site in the background when needed and opens it in your default browser.

On a fresh copy of the repository, open PowerShell in the project folder and run `npm.cmd run build:launcher` to make the launcher. It uses Node.js 20 or later and the Windows .NET Framework compiler.

### Open from PowerShell

Open PowerShell from the project folder and run the following command with Node.js 20 or later.

```powershell
npm.cmd start
```

Open [http://127.0.0.1:4173/](http://127.0.0.1:4173/). Keep PowerShell open during a study session. If that port is already in use, run `npm.cmd start -- 4174` and use the address it prints.

Use `npm.cmd run validate` to check question counts, source and answer mappings, domain tags, note and term links, both explanation modes, and the decision tables. The equivalent command in other shells is `npm run validate`.

## Study and save progress

- Open **Study notes** and choose one of the five modules to read all its topics in a single scroll. The notes start in **Plain** mode and you can switch the whole module to **Exam** mode while you read.
- Hover or tap a dotted term in notes, questions, or explanations for its meaning.
- Choose **I don’t know this word** to save any word or phrase to **My unknown terms**. You can tap a word, select a phrase, or type it in the box.
- Practice accuracy and revisions are saved in the browser. After a miss, three related questions are scheduled for days 1, 3 and 7. A future question in that queue unlocks on its review date.
- The mock timer continues across a reload. The results use raw practice percentages.
- Use **Settings** to export a backup and import it if you switch browsers, including from the Codex preview to your default browser.

## Privacy and data

- The local server listens on this computer only. Study pages use project files and keep your progress in browser storage for the address you use. The course’s documentation links open separately when you choose to visit them.
- A progress backup contains your answers, saved terms, reflections, and preferences. Keep it private and outside the project. Choose **Reset progress** to clear the study data stored in the current browser.
- Git ignores progress exports, original PDFs, credential files, and the compiled Windows launcher. The launcher source and build command are in the repository.

## Optional static hosting

Use this only if you intend to share the study content at a hosted address. A private GitHub repository by itself does not limit access to a separate web deployment.

1. Open [Netlify Drop](https://app.netlify.com/drop) and sign in to the account you want to use.
2. Copy `index.html` and the `app/`, `assets/`, `data/`, and `notes/` folders into a new folder. Drag that folder to the deploy area.
3. Open the assigned URL. Use a local progress backup if you choose to carry your progress to the new address.

## Files

```text
claude-foundations-study/
├── Start Study Desk.exe   Double-click launcher generated locally
├── index.html             Site entry point
├── package.json           Start and validation commands
├── app/                   Interface, styling, and study logic
├── assets/                Site icon
├── data/                  Exam facts, questions, glossary, and links
├── notes/                 36 Markdown notes with Exam and Plain sections
├── scripts/               Local server, content validation, and launcher source
└── README.md              This guide
```

## Sources

The exam facts, weights, objectives, and retake policy come from Anthropic’s **Claude Certified Developer – Foundations Exam Guide**, v1.1, effective December 7, 2026. Practice includes the three published illustrative samples and the independent Timo set. The 70-item mock uses Timo’s set. Exam mode gives the rationale from the question’s source. The notes paraphrase the five prep course modules, and the Sotnyk PDF is an independent checklist. See **Conflicts & caveats** for source details and version-sensitive differences.
