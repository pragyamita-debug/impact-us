# IMPACTUS — Website

Make your work known. IMPACTUS helps students, graduates and early-career professionals build practical experience,
make it visible and access real career opportunities. Powered by Excelerate · part of V-Empower Ventures.

Plain HTML / CSS / JS — no build step. Published with GitHub Pages.

## Pages
| Tab | File | What's on it |
|---|---|---|
| Home | `index.html` | "This could welcome your first career opportunity" + photo, the visibility problem, survey numbers as flipping tarot cards, "who would you invite?" (Jordan vs Morgan), the IMPACTUS Playbook flip-book (first-visitor guide), explainer video |
| Our IMPACT | `impact.html` | Three stages (portfolio → digital presence → career opportunity), video |
| About us | `about.html` | Scroll-in headlines, photos, 270K+ / 190+, V-Empower Ventures |
| FAQ | `faq.html` | Six questions |
| Join us | `join.html` | Register-interest form — **not connected yet: nothing is sent or stored** |
| Check my readiness (button) | `check.html` | Six-question self-check |

Old addresses (`program.html`, `how-it-works.html`, `success-stories.html`, `apply.html`) forward to the new pages.

Styles: `css/styles.css` + `css/home.css` (design system, flip-book) + `css/impact.css` (new content) + `css/theme.css` (colour theme: orange → pink → violet gradients, plum dark bands, #fcf9ff background, #151515 text — loaded last).
Scripts: `js/main.js` (nav, reveal, flip-book, video) + `js/impact.js` (tarot cards, word reveal, hiring exercise, quiz, form) + `js/globe.js` (rotating globe backgrounds: home hero, home problem band, Our IMPACT hero, About "spans the globe").

## Explainer video
`assets/video/impactus-explainer-v4.mp4` (2:31, 1280×720): original motion graphics in the site's style over a rotating dotted globe with connection arcs, offline neural
text-to-speech voice-over (Kokoro, voice "af_heart") and an original synthesised music bed. Script follows the site copy.

The video plays on Home (right under the headline, from the start), Our IMPACT (from the three stages, 1:20) and
About us (from "spans the globe", 2:07). Chapter buttons under each player jump to: Start 0:00 · The problem 0:04 ·
Survey numbers 0:17 · Who would you invite? 0:36 · Our IMPACT path 1:20 · About us 2:07 · Are you ready? 2:20.
When the video changes, give it a new file name (e.g. `-v4`) so browsers don't keep showing the cached old one.
