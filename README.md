# IMPACTUS — Website

Make your work known. IMPACTUS helps students, graduates and early-career professionals build practical experience,
make it visible and access real career opportunities. Powered by Excelerate · part of V-Empower Ventures.

Plain HTML / CSS / JS — no build step.

## Pages (each nav tab opens its own page)
| Nav tab | File | Content |
|---|---|---|
| Home | `index.html` | Hook, the visibility problem, NACE + LinkedIn stats, "who would you invite?" (Jordan vs Morgan) exercise |
| Our IMPACT | `impact.html` | 3 stages: Build your portfolio → Activate your digital presence → Land your career opportunity; explainer video (`#watch`) |
| About us | `about.html` | Excelerate reach (270K+, 190+), the gap, V-Empower Ventures |
| FAQ | `faq.html` | Accordion |
| Join us | `join.html` | Register-interest form (not connected — nothing is sent or stored) |
| Check my readiness (button) | `check.html` | 6-question self-check with a score per stage |

Shared styles: `css/site.css`. Shared behaviour: `js/site.js`.
Old addresses (`program.html`, `how-it-works.html`, `success-stories.html`, `apply.html`) forward to the new pages.

## Things to plug in
1. **Register-interest form** — `join.html` / `js/site.js` currently shows "Registration is not open yet." Connect a form endpoint when registration opens.
2. **Dates, pricing and the guarantee terms** — FAQ says these will be confirmed before launch.

## Explainer video
`assets/video/impactus-explainer.mp4` (1:49, 1280×720): original motion graphics in the site's style, an offline neural
text-to-speech voice-over (Kokoro, voice "af_heart") and an original synthesised music bed. Script follows the site copy.

## Run / publish
Open `index.html` in a browser. Published with GitHub Pages from `main` / root.
