# Project Overview

**Active Recall Hub** is a high-performance, dynamic quiz application built with vanilla JavaScript. It offers a premium, interactive experience for testing knowledge across various subjects without the overhead of heavy frameworks. The app features real-time feedback, multiple timing modes (Stopwatch/Timer), an interactive **Review Mode** with open-ended self-assessment, a resizable desktop **Quiz Grill**, and a specialized **Quiz Workshop** for seamless content creation and validation. A dedicated **Shuffle** banner offers practice across the loaded catalog.

---

# Key Features

- **Catalog & Shuffle**: Metadata-driven category shelves and a separate Home banner for mixed practice. Shuffle opens the standard setup, samples individual questions across all successfully loaded catalog quizzes, and displays their source names.
- **Multiple Question Types**: Single Choice (`multiple`), Multiple Choice (`multiselect`), True/False (`boolean`), Matching Pairs (`match`), and Open-Ended (`open`).
- **Flexible Modes**:
  - **Correction Modes**: *Instant* (immediate feedback & explanations) vs. *Final* (changeable answers, deferred scoring).
  - **Timing Modes**: *None*, *Stopwatch*, and *Timer* (with custom duration and auto-timeout).
- **Desktop Quiz Grill**: Drag-to-resize navigation sidebar utilizing CSS custom variables (`--grill-width`) and responsive zero-width collapse.
- **Finish Confirmation Modal**: Smart submission alert with dynamic unanswered question counter (`#modalUnansweredWarning`) tailored for light & dark modes.
- **Open-Ended Self-Assessment**: Integrated self-grading UI (**Incorrect** `✗` on left, **Correct** `✓` on right) active during Review Mode in *Final* correction mode.
- **Review Mode & Score Syncing**: Real-time review progress tracking (`x / N`), hidden clock during review, and automatic score/stat recalculation on review exit.
- **Quiz Workshop**: Built-in text/JSON editor and validator for all five question types. Supports lossless imports, metadata and extra fields, visual preview, Play, Copy and Save. Imported IDs are preserved; reordering is explicit.

---

# Technical Stack

| Layer | Technology | Description |
| :--- | :--- | :--- |
| **Runtime** | Web Browser | Client-side execution (ES6+) |
| **Logic** | Vanilla JavaScript | Modular class-based state management |
| **Structure** | HTML5 | Semantic markup with multi-screen containerization |
| **Styling** | Modular CSS | Variable-driven Design System with Dark Mode support |
| **Typography** | Google Fonts | Inter (wght 400-800) |
| **Data** | JSON | Data-driven architecture via manifest discovery |

---

# Workflow & Rules

### Commands & Development
- **Local Dev**: Run `python3 -m http.server 8000` and open `http://localhost:8000`. No build or package installation is required.
- **Validation**: Run `node --test tests/workshop.test.mjs` with Node 22+. The suite checks production parsing, README examples, all catalog datasets, invalid inputs and lossless round trips.
- **Deployment**: Serve the repository as a static site over HTTP(S). No build step or backend is required; keep relative asset and data paths intact.
- **Data Updates**: Add JSON quiz files to `/data/` and update `data/quizzes.json`. Prefer `{metadata, questions}` with an ID matching the filename, name, icon, color, bg, language (`IT` or `EN`) and category. Use supported types only and unique non-negative integer question IDs. Preserve explanations, sources and additional metadata. See the technical references below for the complete schema and Workshop format. README.md is for end users; keep implementation, deployment, and validation details in these two context guides.

### Coding standards
- **Patterns**:
    - **Architecture**: `QuizApp` is a class; `WorkshopManager` is an IIFE exposing a public API over private state. Preserve these patterns and avoid adding unrelated globals.
    - **Configuration Object**: Use the centralized `CONFIG` object from `assets/js/modules/config.js` for screen IDs, paths, and selectors.
    - **Global Mapping**: Explicitly bind class methods to the `window` object via `bindGlobalEvents()` for access from the HTML.
- **Naming**: Use `camelCase` for JavaScript variables/functions and `kebab-case` for CSS classes.
- **State Management**: Quiz state lives in `QuizApp.state`; Workshop state is private to its closure. Initial state factories are in `modules/state.js`. `QuizApp.catalogQuestions` separately caches catalog datasets.
- **Performance**: Use `async/await` for IO. Home already fetches full catalog files; `QuizApp.catalogQuestions` caches them for Shuffle. Do not refetch the catalog when starting mixed practice.

### Documentation & Commits
- **Commits**: Concise, imperative, and descriptive (e.g., `feat: add open-ended question type`).
- **Comments**: Focus on the *why*, not the *how*. Preserve existing JSDoc-style documentation.
- **Context Guides**: Keep CLAUDE.md and GEMINI.md identical. Describe current behavior rather than a change log. Preserve unrelated working-tree changes and stage only task-related files.

---

# Design System & UI

### Styling System
The project uses **pure CSS variables** defined in `variables.css` for theme consistency. 
- **Palette**: Primary `#6366f1` (Indigo), Success `#10b981`, Error `#ef4444`, Warning/Partial `#f59e0b`.
- **Dark Mode**: Automatic support via `prefers-color-scheme` media query and semantic CSS color tokens (`--bg-body`, `--bg-card`, `--partial-bg`, `--partial-text`).
- **Layout**: Flexible CSS Grid and Flexbox for responsiveness across mobile and desktop.

### User Interface
- **Micro-animations**: Subtle transitions on button hovers, modal pops (`@keyframes modal-pop`), and screen switches.
- **Icons**: Mix of native emojis and optimized SVG paths for UI actions.
- **Components**: Custom-built toggles, range sliders, status badges, and modal overlays.

---

# Architecture

```text
/
├── index.html              # Main application shell (multi-screen container)
├── README.md               # User-facing documentation
├── GEMINI.md               # AI collaborator context guide (identical to CLAUDE.md)
├── CLAUDE.md               # AI collaborator context guide (identical to GEMINI.md)
├── data/
│   ├── quizzes.json        # Discovery manifest
│   └── [id].json           # Self-describing quiz data (metadata + questions)
└── assets/
    ├── js/                 # Logic layer
    │   ├── app.js          # App entry point & main class
    │   ├── workshop.js     # Workshop entry point & closure-based manager
    │   └── modules/        # Modularized logic components
    │       ├── config.js   # Global configuration & constants
    │       ├── state.js    # Session state management
    │       ├── ui.js       # DOM manipulation & screen management
    │       ├── events.js   # Event listeners & global bindings
    │       ├── dataLoader.js # Fetching & parsing logic
    │       ├── workshopFormat.js # Shared schema validation and lossless text parsing
    │       └── utils.js    # Helper functions
    └── css/                # Styling layer (Design System)
        ├── variables.css   # Single source of truth for design tokens
        ├── layout.css      # Core grid and container definitions
        ├── components.css  # Atomic UI elements (btn, toggle, slider)
        ├── screens.css     # Navigation-level styling
        ├── workshop.css    # Specialized tool styling
        └── ...             # Support styles (base, utilities, etc.)
```

---

# Lessons Learned

- **Navigation Protection**: The `beforeunload` listener prevents data loss during active quizzes or unsaved workshop sessions.
- **Dynamic Discovery**: Quizzes are self-describing; the app reads `metadata` directly from quiz JSONs, allowing for zero-code subject additions.
- **Shuffle Sampling**: `startShuffle()` clones cached catalog questions and removes cached option order. Fresh IDs avoid collisions; `origin` retains quiz ID, quiz name and original question ID. Sampling occurs in `startQuiz()` and remains random even with the ordinary shuffle toggle off. Larger datasets contribute proportionally more questions; local uploads and unsaved Workshop content are excluded.
- **Workshop Preservation**: Keep explicit IDs, metadata and extra question fields through edit/export/reload. Validate all questions before Play or export; invalid edits must not export stale valid content.
- **State Separation**: Isolating `allQuestions` (pool) from `questions` (current session) ensures sampling and shuffling don't mutate source data.
- **Grill Resizing Specificity**: Controlling the Quiz Grill width via a CSS variable (`--grill-width`) prevents inline styles from overriding `.grill-hidden` collapse rules.
- **Open-Ended Review Self-Evaluation**: In *Final Correction* mode, open questions defer self-assessment (`evaluating`) to Review Mode, allowing users to self-grade answers and update final scores upon exiting review.
- **Results Syncing**: Invoking `showResults()` when leaving Review Mode (`exitReview()`) ensures that newly self-graded questions dynamically update score percentages, ring charts, and stats rows.


---

# Quiz Data Contract

`assets/js/modules/workshopFormat.js` owns `validateQuestions`, `parseWorkshopText`, and `serializeWorkshop`. `dataLoader.js` wraps validation for imported quiz files and handles catalog fetching. Keep these paths consistent instead of introducing separate Workshop schemas.


The engine supports exactly five question types: `multiple`, `boolean`, `open`, `multiselect`, and `match`. A file may be a legacy question array or an object with `metadata` and `questions`. The Workshop exports the object form. All questions require a non-negative integer `id`, a supported `type`, and non-empty `question` text. IDs are preserved, including non-sequential IDs; use **Reorder IDs** only when you intend to change them. `explanation` is optional text for every type. Additional imported question fields and metadata fields are preserved.

```json
{
  "metadata": {
    "id": "example",
    "name": "Example Quiz",
    "icon": "Q",
    "color": "#6366f1",
    "bg": "#eef2ff",
    "language": "EN",
    "category": "Examples"
  },
  "questions": [
    {"id": 1, "type": "multiple", "question": "Capital of France?", "options": ["Paris", "Rome"], "answer": 0, "explanation": "Paris is the capital."},
    {"id": 2, "type": "boolean", "question": "Earth orbits the Sun.", "answer": 1},
    {"id": 3, "type": "open", "question": "Explain gravity.", "explanation": "Compare your answer with gravitational attraction."},
    {"id": 4, "type": "multiselect", "question": "Select prime numbers.", "options": ["2", "4", "5"], "answer": [0, 2]},
    {"id": 5, "type": "match", "question": "Match languages.", "options": [{"value": "fp", "text": "Functional"}, {"value": "oo", "text": "Object oriented"}], "pairs": [{"left": "Haskell", "answer": "fp"}, {"left": "Java", "answer": "oo"}], "explanation": "Match each language to its paradigm."}
  ]
}
```

| Type | Additional required fields | Evaluation |
| --- | --- | --- |
| `multiple` | `options`: at least two non-empty strings; `answer`: one integer index, from 0 to options.length − 1 | Selected original option index must equal answer; display options may be shuffled. |
| `boolean` | `answer`: integer 0 (False) or 1 (True); no options required | Exact equality. |
| `open` | None; `answer` is not required | User writes text and self-assesses Correct/Incorrect against the optional explanation; final correction defers grading to review. |
| `multiselect` | `options`: at least two non-empty strings; `answer`: non-empty array of distinct valid integer indices | Exact set equality, independent of selection order. |
| `match` | `options`: non-empty array of objects with unique non-empty string `value` and non-empty `text`; `pairs`: non-empty array with non-empty `left` and `answer` referencing an option value | Every pair must match. Several pairs may reference the same option. |

There is no five-option limit in the engine or Workshop parser. Prefer distinct option text because the engine maps shuffled choices back by their text. Question text and explanations can contain newlines and fenced code; use JSON for faithful multiline editing. No extra grading fields are required for these types.

For catalog metadata, use `id` matching the filename, `name`, `icon`, `color`, `bg`, `language` (`EN` or `IT`) and `category`. Legacy arrays get fallback metadata from the filename. Imported metadata is retained on export; editing the filename does not rewrite its identity or display name. Edit metadata by pasting the complete object into the JSON editor.


## Catalog loading and updates

1. Save the complete quiz object as `data/example.json` with metadata `id: "example"`.
2. Add `"example"` to the array in `data/quizzes.json`.
3. Serve the site and reload. Check the quiz card, setup, question rendering, and Shuffle inclusion.

Home fetches the manifest, then loads its quiz files sequentially to read metadata and question counts. `fetchManifest()` falls back to `['f1', 'cs', 'cnts', 'pds']` if the manifest request fails; `fetchQuiz()` logs failed loads and returns `null`. Successfully fetched files populate `catalogQuestions`; Shuffle is enabled after catalog loading when the cache is nonempty. Catalog parsing reads metadata and questions; it does not run the full import validator, so validate datasets before publishing.

Adding a file without updating the manifest does not register it. Local imports and Workshop exports do not modify the manifest or the catalog cache.

# Workshop Format and File Lifecycle

## Short text parser

Separate questions with blank lines. The first line is question text. An optional case-insensitive marker on the second line selects the type:

| Type | Marker and remaining lines |
| --- | --- |
| `multiple` | No marker; at least two option lines, one zero-based answer index, then optional explanation. |
| `boolean` | `b`; answer `0` or `1`, then optional explanation. |
| `open` | `o`; remaining lines are the optional explanation. |
| `multiselect` | `m`; option lines, comma-separated answer indices, then optional explanation. A single index is allowed. |
| `match` | `match`; `[value] text` options, mandatory `--`, then `left = value` or `left -> value` pairs. The first non-pair line begins the explanation. |

The first numeric answer line after at least two options ends choice options. Use JSON for numeric-only options, reserved marker text, blank lines within a question, or ambiguous matching explanations. New short blocks receive sequential IDs from Start ID. Parser errors identify the question as Q1, Q2, and so on.

## Lossless editing

`serializeWorkshop()` emits each question as an `@json` line followed by its JSON, with blank lines between blocks. Explicit IDs, additional fields, and exact strings survive round trips. Use escaped newlines within JSON strings. Short blocks and `@json` blocks can be mixed; Start ID does not overwrite explicit IDs.

JSON View accepts a question array or a complete `{metadata, questions}` object. A complete object also updates retained metadata. Switching views must not renumber questions or discard fields. Reorder IDs is an explicit action. Changing the filename does not rewrite metadata identity or display name.

The visual preview supports all five types and shows correct answers; Play uses the actual quiz engine. Validate every question before Play, Copy, or Save. Invalid current input must disable those actions rather than exporting previously valid state.

## Import and export

Home's Load Quiz opens a local file and prepares quiz setup; Edit transfers it to Workshop. Workshop also supports file drops. `wrapQuestionsWithMetadata()` packages exports and preserves explicit imported metadata. Copy exports the complete quiz object through the clipboard. Save uses an existing file handle when available, otherwise `showSaveFilePicker` when supported, with a download fallback. File picker and clipboard behavior depend on browser capabilities and permissions; test the fallback paths too.

Quiz progress and Workshop content are held in memory, without persistent session storage or a server database. The `beforeunload` guard covers active unfinished quizzes and Workshop work; it is not an autosave mechanism.

# Verification and Documentation Boundaries

- Run `node --test tests/workshop.test.mjs` after parser, data, or documented format changes. The suite validates README text examples, catalog files, malformed inputs, and lossless round trips. Its README fixtures expect at least six text examples and a final example containing all five types; keep these examples valid or update the fixtures deliberately.
- For UI or quiz flow changes, serve locally and check the affected screens, mobile and desktop layouts, light and dark themes, keyboard focus, and enabled/disabled states as relevant. The parser suite does not verify browser interaction or visual layout.
- Keep user instructions and practical Workshop examples in README.md. Keep schema constraints, architecture, setup, and maintenance instructions here and in GEMINI.md.
- After editing either context guide, synchronize the other and verify with `cmp CLAUDE.md GEMINI.md`.
