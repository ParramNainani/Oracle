# Oracle Roundtable — Landing Page

A single-page, scrollable landing experience featuring:
- Header + sticky navigation
- Hero with animated visuals
- Speakers section with tabs
- Agenda timeline
- Express Interest form with client-side validation
- GSAP animations with ScrollTrigger

## Quick Preview (Windows PowerShell)
Static HTML — no build step required.

```pwsh
# From this folder
Start-Process .\index.html
```

Or use a lightweight dev server for proper ScrollTrigger behaviors across hash navigation:

```pwsh
# Option 1: Python (preinstalled on many machines)
python -m http.server 5173
# then open http://localhost:5173

# Option 2: Node (if installed)
npx serve -l 5173
```

## Customization
- Update event text, dates, and agenda in `index.html`.
- Visual theming via CSS variables in `assets/css/style.css`.
- GSAP animations and interactions in `assets/js/main.js`.
- Replace Unsplash image URLs with approved speaker headshots.

## Integrating Form Submission
Currently the form simulates a successful submission and displays confirmation UI.
When ready, wire `#interest-form` to a backend or form service (e.g., Formspree/Netlify/Oracle stack) by performing a `fetch` in `main.js`.

## Notes
- Oracle brand color is applied as an accent; no logo assets included.
- All animations are performant and hardware-accelerated where possible.
