# Changelog

## 1.0.6 — 2026-12-19

- Cancel the remainder of a pending multi-file selection when the queue is cleared during preview loading.
- Revoke late object URLs and avoid adding stale files after Clear All.


## 1.0.5 — 2026-12-19

- Cap total processed output at 500 MB to protect browser memory when converting large batches.
- Clarify separate input and output batch limits in the UI and documentation.


## 1.0.4 — 2026-12-19

- Wrap per-image action buttons on narrow screens to prevent horizontal overflow.
- Remove a redundant system-font fallback.


## 1.0.3 — 2026-12-19

- Guard asynchronous preview loading against queue removal/clear races and release late object URLs safely.
- Disable batch processing until all selected previews finish loading.


## 1.0.2 — 2026-12-19

- Preserve animated GIFs even when the browser provides no MIME type, using the file extension as a fallback.


## 1.0.1 — 2026-12-19

- Respect iOS safe-area insets in standalone home-screen mode.


## 1.0.0 — 2026-12-19

- Private in-browser resizing and conversion to WebP, JPEG, and PNG.
- Quality control, custom dimensions, and common fit-within presets.
- Batch selection by file picker, drag and drop, or clipboard paste.
- Original/result preview switching and per-file size-savings reporting.
- One-click ZIP export with safe, unique UTF-8 filenames.
- Animated GIF preservation, with optional still-frame conversion.
- Offline-capable installable PWA, including iOS home-screen metadata.
- Browser-memory safeguards, accessible controls, and automated regression tests.
