# majid0110.github.io

Personal research portfolio of Majid Khan: generative models for physiological signals.

Live at https://majid0110.github.io

## Files

| File | Purpose |
|---|---|
| `index.html` | The whole portfolio: hero, research, paper, projects, experience, background, FAQ, contact |
| `style.css` | Design tokens (spacing, radius, text styles) and all styling |
| `script.js` | Mobile menu, scroll reveals, tagline word reveal, current nav item, contact form |
| `404.html`, `privacy.html` | Not found page and privacy notice |
| `assets/` | Self hosted Geist fonts and the Phosphor icons used on the site |
| `favicon.svg`, `og.png` | Tab icon and social sharing image |

## Editing

- Text styles are named classes (`heading-2`, `body-6`, `caption-4`, …). Use them instead of setting font sizes by hand.
- Spacing only uses the `--sp-*` tokens in `style.css`.
- The contact form posts to Formspree (`xlgwqjqd`).
- If you add a new Phosphor icon, copy its rule from the full `@phosphor-icons/web` regular stylesheet into `assets/phosphor/style.css`, which only contains the icons in use.

No build step. Push to `main` and GitHub Pages deploys it.
