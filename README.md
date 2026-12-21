# selimhan

Personal site. A huge low-poly word floats in purple fog, rendered like an old game, and you can
grab it and spin it. Every page swaps the word: `projects`, `about`, `contact`.

Later: an ssh version of the portfolio (`ssh selimhan.dev`) and a backend.

## Layout

```
web/     the website (Vite + TypeScript + three.js, no framework)
```

## Run it

```sh
cd web
npm install
npm run dev        # http://localhost:5173
```

Press **`** (backtick) on the page for the dev dials: font, fog, floor, light, resolution,
wobble, dither. "copy settings" copies every value as JSON.

## Checks

```sh
cd web
npm run check      # typecheck + lint + format check + tests
npm run build      # production build into web/dist
```

## Fonts

`web/public/fonts` holds typeface.json fonts from the three.js repo (Helvetiker / Optimer /
Gentilis from MgOpen, Droid under Apache 2.0); see the licence files next to them.
