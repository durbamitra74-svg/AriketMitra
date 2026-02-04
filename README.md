# ExamGuard AI demo

A single-page prototype for a secure, adaptive exam environment.

## Run locally

> Camera access requires **HTTPS or localhost**. Use the local server below so the preview works.

```bash
python -m http.server 8000
```

Then open: `http://127.0.0.1:8000/`

## Notes

- The demo is static HTML/CSS/JS, no backend required.
- Camera preview is disabled on insecure origins to prevent confusing errors.
- Anti-cheat warnings are simulated in the UI for demo purposes.
