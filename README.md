# Existential graphs: an interactive tutorial

A demo web app for learning Peirce's existential graphs (Alpha and Beta): a dark sheet of assertion on which you build graphs, a step-by-step tutorial, a gallery of examples, and a Prove mode that only lets you apply Peirce's inference rules.

## Run

Open `index.html` in a browser (no server or build needed), or open the single-file bundle `dist/index.html` (regenerate it with `python3 build.py`).

## Files

- `SPECS.md`: the original request, the default decisions taken (table D1-D14, meant to be revised), the EGL text notation and the content schemas.
- `docs/background.md`: background notes on the graphs, with sources.
- `js/model.js`: logic (parser, layout, formulas, truth tables, inference rules). API in its header comment.
- `js/app.js`, `css/style.css`, `index.html`: interface.
- `js/tutorial.js`, `js/examples.js`: content (data only).
- `tests/`: `node tests/model.test.js` and `node tests/content.test.js`.

## Known limitations

- Beta lines are modelled abstractly (decision D5 in `SPECS.md`): a line is one object with an outermost point and hooks. You cannot draw a line as a free curve, and "extending a line into a cut" is implicit.
- Graph equality checks in tasks are structural (same graph up to rearrangement and renaming of lines). Logical equivalence is only checked for Alpha.
- The idiomatic formula is a heuristic reading. The literal one is always the exact transcription.
- Bare lines can be added and erased freely in Prove mode, which assumes a non-empty universe, as Peirce does.
- Gamma graphs are out of scope.
