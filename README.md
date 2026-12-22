# selimhan.dev

My personal site. The whole look is one real-time 3D scene: a huge low-poly word standing in fog,
drawn at a deliberately low resolution so every edge stays crunchy. Each page swaps the word. You
can orbit the camera and move, turn and spin the word yourself.

TypeScript and three.js, no UI framework. The effects below are a few small shader patches and a
post pass, not a game engine.

## How it renders

**Low internal resolution.** The scene is rendered into an off-screen target only about 440 pixels
tall, with antialiasing off and the device pixel ratio forced to 1. The width follows the canvas's
aspect ratio. A full-screen pass copies it to a canvas of the same size, and CSS
(`image-rendering: pixelated`) scales that up to the window with nearest-neighbour sampling. Every
pixel ends up as a hard square of screen pixels, and the GPU does a fraction of the usual work.

**Vertex snapping.** The built-in three.js materials are patched through `onBeforeCompile`. Right
after projection, each vertex's position is rounded to the render target's pixel grid:

```glsl
vec2 grid = uSnapRes * 0.5 / uSnapAmount;   // pixels per unit of normalised device coordinates
vec2 ndc  = gl_Position.xy / gl_Position.w; // perspective divide
gl_Position.xy = floor(ndc * grid + 0.5) / grid * gl_Position.w;
```

Snapping happens per vertex, but the triangles between vertices still rasterise smoothly. So as the
word turns, its corners jump from pixel to pixel and the faces wobble slightly. The floor is a
64 × 64 grid of quads, not one big quad, so it wobbles as well. When the canvas resizes, the snap
grid is updated with it.

**Post pass.** The scene renders into a half-float target in linear colour. A single fragment shader
then converts to display gamma (`pow(c, 1/2.2)`). It can also add a vignette and an ordered dither:
a 4 × 4 Bayer matrix nudges each pixel before the colour is rounded to `L` levels per channel.

```glsl
float d = bayer4(gl_FragCoord.xy) - 0.5;   // per-pixel threshold in (-0.5, 0.5)
c = floor(c * L + d + 0.5) / L;            // round to L levels, nudged by the threshold
```

The vignette and dither are switched off in the current defaults. They're one setting each in
`config.ts`.

**Letters.** Every letter is its own `TextGeometry`, extruded from the font's outline with only two
segments per curve and no bevel. That gives round letters visible facets. Each letter is centred on
its bounding box so it pivots around its own foot. The word is then recentred so rotations pivot
around its middle, and lifted by its centre-to-bottom distance so it stands on the floor. The
material is flat-shaded Phong with no specular highlight, so each facet is lit as one flat colour.
A seeded random generator can bend letters slightly out of line, the same way every time.

**Floor, fog and light.** The floor texture is a 32 × 32 canvas of random noise, tiled 240 × 240
times across a 9000-unit plane. Close up, it's magnified with nearest filtering, so the texels stay
hard squares. In the distance, trilinear mipmaps average them out. Unfiltered, the far floor
sparkles as the camera moves, which is tiring to look at. Linear fog in the sky's colour (230 → 900
units) melts the floor into the sky, so there is no visible horizon. The scene is lit by a
hemisphere light and one directional light.

**Lens.** On narrow canvases (phones, or the scene beside a wide page), a fixed vertical field of
view would crop the word. So the camera guarantees a minimum *horizontal* field of view instead,
and widens it further the narrower the canvas gets:

```
h    = min(110°, 88° + max(0, 1.5 − aspect) · 25°)
vfov = max(70°, 2 · atan(tan(h / 2) / aspect))
```

**Swapping words.** On navigation, the old word sinks into the floor (0.45 s) and the new one rises
(0.7 s), both eased with smoothstep. If a hover preview ends mid-swap, the swap reverses from where
it is, without rebuilding the geometry.

**Colour dial.** Sky, fog and floor are rotated around the hue wheel together in HSL, so their
relationship stays fixed at every position. Dark mode drops their lightness and saturation and
keeps the hue. The letters are never recoloured.

**Resizing.** Setting a canvas's size clears it. The scene therefore redraws inside the
`ResizeObserver` callback, before the browser paints, so animated layout changes never show a blank
frame. Sizes that haven't changed are skipped, so the render target is only reallocated when the
pixel size really changes.

## Run it

```sh
cd web
npm install
npm run dev     # http://localhost:5173
npm run check   # typecheck, lint, format check, tests
npm run build   # production build into web/dist
```

Fonts in `web/public/fonts` are typeface.json files from the three.js repo; their licences sit next
to them.
