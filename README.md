# Active Recall Hub

A dynamic and interactive multi-quiz web application for active recall learning. It hosts multiple quizzes across diverse topics and categories within a single platform, featuring customizable question sets, stopwatch and timer modes, instant vs. final correction feedback, a desktop quiz grill navigation sidebar, keyboard shortcuts, and detailed post-quiz answer reviews, a mixed-catalog Shuffle mode, and a Quiz Workshop for editing and exporting quizzes.

## How the App Works

The application loads subject data dynamically from JSON files located in the `data/` folder.
1. **Discovery**: The app reads a manifest file `data/quizzes.json` to discover available quiz IDs.
2. **Dynamic Metadata**: For each quiz, the app fetches the JSON file and extracts metadata (name, category, icon, color) directly from the file's content.
3. **Home Screen**: Quizzes are automatically grouped by the `category` field defined in their metadata.
4. **Configuration & Mode**: Users can select question count (which defaults automatically to the total maximum available), time modes, and correction modes before starting.

## Shuffle

Use **Shuffle** in the dedicated banner above the Home categories to practice across the catalog. It opens the usual setup screen: choose the number of questions, time mode and correction mode, then start.

Each session randomly samples individual questions from all successfully loaded catalog quizzes. Sampling is without replacement within a session; it is not balanced by subject, so larger datasets have more weight. Shuffle always samples randomly, even if the ordinary **Shuffle Questions** toggle is off. Each question displays its source quiz name, and results and review use the same flow as a regular quiz.

The Home screen already downloads the catalog datasets to discover their metadata and counts. Shuffle reuses that in-memory cache without additional requests, creates an independent mixed pool when opened, and selects the requested count when starting. Local file uploads and unsaved Workshop quizzes are not automatically included. The mixed pool uses fresh unique IDs and preserves the original quiz ID, quiz name and question ID in `origin`; these additional fields survive Workshop export.

## Time Modes

Select your preferred pacing style before starting the quiz:

- **None**: Take your time! No time tracking or limits.
- **Stopwatch**: Tracks your elapsed time. Good for measuring how fast you can complete the quiz.
- **Timer**: Sets a countdown limit (e.g., 10 minutes).
    - *Auto-Select*: Interacting with the timer slider automatically enables Timer mode.
    - *Timeout*: The quiz automatically ends if the time runs out.
    - *Results*: Shows the actual time taken if you finish early (e.g., if you set 10m but finish in 2m, results show 2m).

## Correction Modes

Choose when to receive feedback on your answers (located in the Setup screen):

- **Instant Correction** (Default):
    - Get immediate feedback after selecting an answer.
    - Correct answers turn Green, wrong answers turn Red.
    - Once selected, the answer is locked and cannot be changed.
    - Question instruction text displays explicit directives (`Select ONE answer:`, `Select ONE or MORE answers:`).
    - Explanations and self-assessment prompts (for open-ended questions) are shown immediately upon confirmation.
- **Final Correction**:
    - No feedback is shown during quiz taking.
    - You can change your selected answer anytime by clicking another option.
    - Selected answers are marked with a neutral blue outline.
    - Scores and incorrect answers are revealed only at the end on the Results screen.
    - Open-ended questions defer self-assessment to **Review Mode**, allowing you to grade your answers after submitting to determine your final score.

## Keyboard Shortcuts

Improve your workflow with these keyboard shortcuts (Desktop):

| Key | Action |
| :--- | :--- |
| **Right Arrow** | Go to the Next Question |
| **Left Arrow** | Go to the Previous Question |
| **Up Arrow** | Jump -10 Questions Backward |
| **Down Arrow** | Jump +10 Questions Forward |
| **Numbers 1-9** | Select Answer Option (1 for 1st, 2 for 2nd, etc.) |
| **Enter** | Confirm/Finish Quiz (when Modal is open) |
| **Backspace** | Cancel/Close Modal (when Modal is open) |
| **Escape** | Exit Quiz or Cancel/Close Modal |
| **f** | Flag/Unflag Question (Final Correction Mode only) |
| **s** | Toggle Quiz Grill visibility |

*Note: Number keys are disabled if the corresponding option is not available or if navigation modifiers (Ctrl/Alt) are held. Navigation/Selection keys are blocked when the confirmation modal is open.*

## Desktop Quiz Grill

The **Quiz Grill** is a powerful navigation sidebar for desktop devices (≥ 1100px) that provides a "bird's-eye view" of your quiz progress:
- **Question Map**: Each dot represents a question (Blue for current, Green for correct, Red for wrong, Yellow for partial/open, and Grey for answered in Final Correction mode).
- **Resizable Sidebar**: Drag the right edge of the Quiz Grill sidebar to adjust its width according to your preference.
- **Zero-Width Collapse**: Press **s** or click the toggle button to smoothly collapse the grill to zero width without pushing layout content.
- **Quick Jump**: Click any dot in the grill to navigate directly to that specific question.
- **Review Progress**: Automatically updates to display active review progress (`x / N`) during answer review mode.

## Finish Confirmation Modal

To prevent accidental submissions, clicking **Finish Quiz** triggers a smart confirmation modal:
- **Unanswered Warning**: Dynamically counts and displays an alert badge (e.g. *"3 unanswered questions remaining"*) if questions are left incomplete.
- **Clean Submission**: If all questions are answered, the warning automatically hides.
- **Theme Support**: Seamlessly styled for both Light and Dark modes.

## Navigation Protection

To prevent accidental data loss, the application includes a browser navigation protection mechanism:
- **Active Quiz**: If you try to reload the page, close the tab, or navigate away while a quiz is in progress, the browser will display a confirmation warning.
- **Safe States**: Navigation protection is disabled when on the Home screen, Setup screens, Results screen, or while Reviewing answers.

## Review Features & Score Syncing

After completing a quiz, you can review your performance:

- **Results Screen**: Displays your score percentage, animated score ring, total time, and exact counts of Correct, Wrong, Skipped, and Total questions.
- **Open-Ended Self-Evaluation Note**: Prompts you to self-evaluate any unconfirmed open-ended answers during review.
- **Review Answers**: Navigate through questions again to inspect your answers, correct answers, and detailed explanations. Clock display is hidden to keep navigation focused.
- **Review Wrong Answers**: Filter to review only missed or skipped questions to focus on weak points.
- **Open-Ended Grading**: Self-evaluate open answers with **Incorrect (`✗`)** on the left and **Correct (`✓`)** on the right.
- **Dynamic Score Recalculation**: Exiting review mode automatically recalculates and syncs your final score, percentage, ring chart, and stats.

## Accessibility & Dark Mode

The application is built with accessibility and visual excellence in mind:
- **Semantic HTML**: Uses HTML5 structure and descriptive unique IDs.
- **ARIA Labels**: Interactive buttons and inputs include labels for screen readers.
- **Keyboard Navigation**: Full support for navigating, selecting, and confirming via keyboard.
- **Dark Mode**: Native CSS variable-driven light and dark mode with automatic system theme adaptation.

## Quiz JSON schema

The engine supports exactly five question types: `multiple`, `boolean`, `open`, `multiselect`, and `match`. A file may be a legacy question array or an object with `metadata` and `questions`. The Workshop exports the object form. All questions require a non-negative integer `id`, a supported `type`, and non-empty `question` text. IDs are preserved, including non-sequential IDs; use **Reorder IDs** only when you intend to change them. `explanation` is optional text for every type. Additional imported question fields and metadata fields are preserved.

```json
{
  "metadata": {
    "id": "example",
    "name": "Example Quiz",
    "icon": "📚",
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

## Workshop text syntax

Open **Quiz Workshop** from Home, or **Edit** in quiz setup. The Editor accepts the short syntax below. Separate questions with a blank line. The first line is the question; markers occupy the second line and are case-insensitive. New short blocks receive sequential IDs from **Start ID**. Explanations follow the answer/pairs and are optional, including for open questions.

Single choice has no marker. Supply at least two option lines, then one zero-based answer index:

```text
Capital of France?
Paris
Rome
0
Paris is the capital.
```

Boolean uses `b`, followed by 0 or 1:

```text
Earth orbits the Sun.
b
1
```

Open response uses `o`; remaining lines are the self-assessment explanation:

```text
Explain gravity.
o
Compare your answer with gravitational attraction.
```

Multiselect uses `m`, option lines, then comma-separated zero-based indices (a single index is also valid). Do not repeat indices:

```text
Select primary colours.
m
Red
Green
Blue
0,2
```

Match uses `match`, options in `[value] text` form, a mandatory `--` separator, then `left = value` pairs (`left -> value` is also accepted). The first non-pair line starts the explanation:

```text
Match languages.
match
[fp] Functional
[oo] Object oriented
--
Haskell = fp
Java -> oo
Match each language to its paradigm.
```

The first numeric answer line after at least two options ends choice options. Numeric-only options, reserved marker text, blank lines inside a question, or explanations containing ambiguous pair syntax should use JSON instead. A malformed block, missing answer, out-of-range index, duplicate index, missing match separator, duplicate option value or dangling match reference produces an error identifying Q1, Q2, etc. Invalid edits block Play, Copy and Save until corrected.

### Lossless imported questions and JSON editing

Imported questions appear as `@json` blocks: a literal `@json` line followed by the question JSON. This preserves IDs, exact strings (including blank lines and code), optional fields, and additional fields without inference. Separate blocks by a blank line; inside the JSON use escaped `\n` for line breaks, or indented JSON without blank lines. **Start ID** does not replace explicit JSON IDs. You can mix short blocks and `@json` blocks; ensure IDs are appropriate for your quiz.

```text
@json
{"id":42,"type":"open","question":"Explain gravity.\nGive an example.","explanation":"Gravitational attraction.","source":"Notes"}
```

For comfortable indented editing, switch the Preview panel to **JSON**. It accepts a question array or a complete quiz object. A complete object updates the retained metadata as well. Switching views does not renumber or remove fields. The visual Preview displays all five types and highlights correct choices or matching answers; open questions show the answer field and optional explanation. It is a static preview; use **Play** to test grading in the actual engine.

### Complete mixed text example

Copy this entire block into an empty Workshop:

```text
Capital of France?
Paris
Rome
0
Paris is the capital.

Earth orbits the Sun.
b
1

Explain gravity.
o
Compare your answer with gravitational attraction.

Select primary colours.
m
Red
Green
Blue
0,2

Match languages.
match
[fp] Functional
[oo] Object oriented
--
Haskell = fp
Java -> oo
Match each language to its paradigm.
```

## Import, edit, export and add to the catalog

1. To import a local quiz, use **Load Quiz** on Home, then **Edit** in setup. Alternatively drag a `.json` file into the open Workshop. Arrays and complete quiz objects are accepted; every question is validated, not just the first.
2. Edit the imported `@json` blocks or use Preview's **JSON** editor. Use the short syntax to create new questions. Check the visual Preview, then **Play** for the actual quiz flow. **Reorder IDs** is an explicit operation, not an automatic save step.
3. **Copy** copies the complete JSON object. **Save** writes through the file picker when available; otherwise it downloads JSON. Existing file handles may save directly to the opened file. Retained metadata and all question fields survive export and reload. Fix any editor errors before exporting; old valid data cannot be exported while the current input is invalid.
4. To add a catalog entry, save the exported object as `data/example.json`, set metadata `id` to `example`, and add `"example"` to the array in `data/quizzes.json`. Metadata controls name, category and appearance. Local loading does not itself change the repository or catalog.
5. Serve the repository with `python3 -m http.server 8000`, open `http://localhost:8000`, and reload to discover the new entry.

## Workshop regression checks

Run `node --test tests/workshop.test.mjs` (Node 22+). These dependency-free tests exercise the production parser, README examples, all catalog files, invalid inputs, and semantic round trips for each type and a mixed quiz. No build or package installation is needed.
