# Updates

- [x] 2025-12-26 04:33 CST codex/gpt5 — Precision grasp improved: loosened pinch thresholds, removed “supporting curl” requirement, and made Grasp win label priority; also suppresses grasp when model is confident `Closed_Fist`.
- [x] 2025-12-26 04:23 CST codex/gpt5 — Grasp detection refined: no longer treats `Closed_Fist` as grasp; now focuses on precision pinch (thumb near index/middle tip) plus supporting finger curl, and shows Grasp as primary label when active.
- [x] 2025-12-26 04:16 CST codex/gpt5 — Task 1: Add grasp detection (Grasp chip + meta) using a simple landmark heuristic (curled fingers + thumb near palm) with `Closed_Fist` fallback; service worker cache list updated.
- [x] 2025-12-26 03:12 CST codex/gpt5 — Task 1: Full-screen camera preview with overlay UI, auto-start camera with permission fallback, big FPS with Menu toggle, and per-hand wrist coordinates display.
- [x] 2025-12-24 13:48 CST codex/gpt5 — Task 1: Webapp camera two-hand gesture detection with bottom status overlay (fist/open/V/thumbs up/OK), top-right FPS, service worker caching + refresh, and error toast.
