# Element Weaver Docs

Design and technical documentation for **Element Weaver**, a cozy VR tile-matching game built with Wonderland Engine.

## Contents

- [Game Design Document](GDD.md): the core concept, rules, scoring, UI, architecture and current status.
- [Visual Design Guide](visual-design.md): current tile artwork and proposed table, surroundings, UI and feedback.

## Viewing the docs locally

The docs are a [docsify](https://docsify.js.org) site; the Markdown is rendered in the browser, so there is no build step. Serve the folder with any static server:

```powershell
npm run docs
```

Then open <http://localhost:3000>.

## Adding a page

Add a Markdown file to `docs/`. `npm run docs` regenerates `_sidebar.md` from the files in the folder each time it starts.
