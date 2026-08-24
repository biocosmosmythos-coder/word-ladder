# Word Ladder

A 6-level word-guessing game where every level's answer literally contains every letter of the previous level's answer, plus exactly one new one.

- **Play:** https://biocosmosmythos-coder.github.io/word-ladder/
- **Source:** https://github.com/biocosmosmythos-coder/word-ladder

## Rules

- 6 levels. Level *n* has an answer word of length *n + 2* (3 letters up to 8) and a letter tray of *n + 5* tiles (6 up to 11) — always exactly 3 decoy letters mixed in with the real ones.
- Click letters into the boxes to spell the answer; a full guess checks itself automatically, no submit button needed.
- Every letter that appeared in an earlier level's answer is required to appear in every later answer too — so vocabulary keeps compounding as you climb (e.g. `GET → GATE → GREAT → GATHER → GATHERS → SHORTAGE`). Tiles you've already used to solve a previous word are highlighted a different color in the tray so they're easy to spot again.
- You get 3 hints for the *entire game* (not per level). Each level's own hint sequence is: 1st hint removes a decoy letter, 2nd reveals the answer's first letter, 3rd reveals its second letter — but the 3-hint budget is shared across all 6 levels, so using one early means one fewer available later.
- A new game randomly picks one of several pre-verified word chains, so replays vary.

## Run locally

No build step, no dependencies. Either:

- Open [index.html](index.html) directly, or
- Serve the folder with any static server, e.g.:
  ```bash
  python -m http.server 8123
  ```
  then visit `http://localhost:8123`.

## Project structure

| File | Purpose |
| --- | --- |
| [index.html](index.html) | Page structure |
| [style.css](style.css) | Theming and layout (light/dark aware) |
| [chains.js](chains.js) | The word chains — verified against a real dictionary, see below |
| [script.js](script.js) | Game logic |
| [scripts/validate-chains.js](scripts/validate-chains.js) | Node script that checks `chains.js` satisfies the letter-nesting rule |

## How the word chains were built

Hand-picking 6-word chains where each word is a strict superset of the last (in real English, for lengths 3 through 8) turned out to be hard to do reliably by eye. Instead, the chains were mined from a real dictionary and a word-frequency list with a small search script, then verified programmatically against the exact rule the game enforces — see [`scripts/validate-chains.js`](scripts/validate-chains.js), which also runs automatically in CI on every push (see below) so a future bad edit to the word list fails the build instead of silently shipping a broken level.

## CI/CD

Two GitHub Actions workflows run on every push to `main`:

- **Validate** ([.github/workflows/validate.yml](.github/workflows/validate.yml)) — runs the chain validator and a JS syntax check.
- **Deploy to GitHub Pages** ([.github/workflows/deploy.yml](.github/workflows/deploy.yml)) — publishes the site.

## AI assistance

This project was built with Claude Code (Anthropic). See [ABOUT_CLAUDE.md](ABOUT_CLAUDE.md) for a note on what that involved.
