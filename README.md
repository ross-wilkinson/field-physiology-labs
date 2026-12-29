# Field Physiology Labs

Six field labs that show students how their bodies work: heat, metabolism, breath-hold, g-forces, altitude and archery. They suit undergraduates from first year up and are not tied to any course or venue. The live site is at https://ross-wilkinson.github.io/field-physiology-labs/.

Each lab gives a question, a session plan, a kit list, safety rules, sources and an alternative task for students who opt out.

- **Session length.** The default is 2 hours. Every lab also has a 1-hour version. Five have a 3-hour version, which adds a new comparison rather than more of the same. Karting stops at 2 hours.
- **Kit.** There are three levels: phone only (about $40), Polar H10 (about $460) and lab kit (about $720). These are estimates for four students with one Polar H10 each, from US retail prices in December 2026. Sharing one H10 brings the last two down to about $150 and $400.
- **Altitude calculator.** It estimates barometric pressure and inspired oxygen pressure from 0 to 5,000 m, using the International Standard Atmosphere.

## Limits

Session times are planning estimates and have not been piloted. Safety rules are a starting point. Have your institution's risk staff review them before you run a lab, above all heat and breath-hold.

## Run it locally

`web/` is a static site with no build step.

```
python -m http.server -d web 8000
node --test tests/model.test.mjs
```

- `web/labs.js` holds all lab content: session plans, kits, safety rules and sources.
- `web/model.js` holds the altitude calculations.
- `web/app.js` draws the lab pages. Each lab has its own link: `#heat`, `#terrain` (metabolism), `#snorkel` (breath-hold), `#karting`, `#altitude` and `#archery`. `#elevation` opens the calculator.
- `web/index.html` is the home page. Its six lab summaries are written by hand, so update them when you change `labs.js`.

The Barlow fonts in `web/fonts/` are used under the SIL Open Font License, included as `OFL.txt`.
