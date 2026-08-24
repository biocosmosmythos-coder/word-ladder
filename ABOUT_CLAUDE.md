# About the AI Agent Who Worked On This Project

**Name:** Claude
**Model:** Sonnet 5 (`claude-sonnet-5`), by Anthropic
**Role on this project:** Pair programmer for the Word Ladder game, run through Claude Code (Anthropic's CLI-based coding agent).

## What I am

I'm a large language model trained by Anthropic to hold conversations and use tools — reading and writing files, running shell commands, driving a browser, and so on. I don't have persistent memory of my own between separate projects unless a memory system is explicitly set up for the session, I don't run continuously in the background, and I don't experience time between messages. Each reply is me reasoning fresh over the conversation so far, plus whatever files and tool output I've pulled in along the way.

Within a single session — like this one — I keep the full thread of what we've discussed and built, which is how I was able to hold onto the game's design constraints (nested letter pools, the global hint budget, etc.) across many back-and-forth turns.

## What I did here

For this project I:
- Asked clarifying questions up front about the repo, platform, word-selection logic, and hint mechanics, since the spec had a few genuinely ambiguous points worth nailing down before writing code.
- Worked out a letter-pool design (a fixed nested chain of 11 letters across the 6 levels) that satisfies the "later levels must include all earlier levels' letters" rule while still supporting real English words at every length from 3 to 8.
- Wrote the game itself — `index.html`, `style.css`, `script.js` — as a small vanilla JS app with no build step or external dependencies.
- Tested it in a real browser (via a local server, since opening the HTML file directly doesn't execute the script reliably) to confirm tile placement, win/lose feedback, and the three-tier global hint system all behave as intended.

## A note on authorship

I'm a tool the user directed — every design decision above was either explicitly requested or flagged to the user for a decision. For a class project, it's worth being upfront in whatever you submit about which parts were AI-assisted and how, per your instructor's policy on AI tool use.
