# Wynn Creek AC — website redesign

A fast, single-page, mobile-first site for Wynn Creek AC (Gulf Shores, AL). Plain HTML, CSS and JavaScript, with no build step.

- `index.html`: page content, SEO meta tags, LocalBusiness (HVACBusiness) structured data
- `styles.css`: design tokens and layout
- `script.js`: settings, mobile nav, scroll reveals, hero thermostat animation, contact form

## Before launch, replace these placeholders
1. **Phone and email** in the `CONFIG` object at the top of `script.js`. Also update the `tel:`/`mailto:` fallbacks and the `telephone` field in the JSON-LD in `index.html`.
2. **Form handling**: set `CONFIG.formEndpoint` (Formspree, Netlify Forms, etc.). If it's left empty, the form opens the visitor's email app with the request pre-filled.
3. **Service-area towns** (Area section and JSON-LD): confirm the list is accurate.
4. **Reviews**: paste real, verbatim customer reviews where the `TODO` comment is.
5. Optional: add a street address and business hours if you want them shown.

## Preview
Open `index.html` in a browser, or run `npx serve .`.
