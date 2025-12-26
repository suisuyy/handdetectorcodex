# Common Mistakes

- Editing `doc/tasks_for_AI.md` (new tasks + post task sections are human-only unless explicitly permitted).
- Adding new HTML/JS/CSS/SVG files without updating `sw.js` `CORE_ASSETS` (offline cache) and `scripts/build.py` (build output).
- Using browser prompts like `alert()`/`prompt()` instead of the toast UI (`app/ui/toast.js`).
- Using external images for the game; game art should be inline SVG strings in `game/sprites.js` (`sprites` object).
- Letting modules grow too large; keep responsibilities tight and files roughly `<150–200` lines when practical.
- Forgetting mobile safe-area spacing (`env(safe-area-inset-*)`) for bottom/edge overlays.

