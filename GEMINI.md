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
- **Deployment**: Static hosting (GitHub Pages). No build step required.
- **Data Updates**: Add JSON quiz files to `/data/` and update `data/quizzes.json`. Prefer `{metadata, questions}` with an ID matching the filename, name, icon, color, bg, language (`IT` or `EN`) and category. Use supported types only and unique non-negative integer question IDs. Preserve explanations, sources and additional metadata. See README for the complete schema and Workshop syntax.

### Coding standards
- **Patterns**:
    - **Class-Based Architecture**: Use the `QuizApp` (and `WorkshopManager`) classes to encapsulate logic. Avoid global variables outside the main instances.
    - **Configuration Object**: Use the centralized `CONFIG` object from `assets/js/modules/config.js` for screen IDs, paths, and selectors.
    - **Global Mapping**: Explicitly bind class methods to the `window` object via `bindGlobalEvents()` for access from the HTML.
- **Naming**: Use `camelCase` for JavaScript variables/functions and `kebab-case` for CSS classes.
- **State Management**: Access all session-specific data via `this.state` within the class instance.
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
    │   ├── workshop.js     # Workshop entry point & manager class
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
