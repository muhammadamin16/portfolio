# Beyond the Screen

Run `npm run dev` and open the root URL without a hash. Scroll in either direction. The top controls set the lighting. Auto uses the device clock. The bottom controls set snow, rendering quality and sound. Skip Intro jumps to the existing HTML homepage. Return to Mountains at the bottom rewinds to the terrace.

## Assets and rendering

- `src/Journey.jsx` keeps the existing portfolio mounted throughout the trip. Lenis and ScrollTrigger drive a pair of Catmull–Rom curves in `src/world.js`. When the lid is upright and the view is perpendicular, the viewport is scaled into the projected display. Tall or wide screens have black margins inside the laptop until the camera reaches the display.
- `node laptop.mjs` regenerates the original indexed GLB. Its Hinge node rotates at the back of the chassis. The keyboard and logo are rendered separately. The small local model uses no external decoder.
- `src/alpine.js` and `src/pine.js` generate the scenery, wood grain, snow and trees locally. These are stylized procedural substitutes for scanned scenery. Mist uses layered sprites and exponential fog. Light halos and an environment map approximate indirect lighting. High uses a depth-based focus, ambient occlusion and bloom pass when floating-point color buffers are supported.
- `src/sound.js` synthesizes the music, wind, forest and device cues with Web Audio. No recordings or third-party models are bundled.
- Reduced motion, direct section links, project URLs and WebGL failures bypass the trip. The SEO build still writes the page descriptions, verification file, sitemap, robots and structured data independently of Three.js.

## Verification

Run `npm run build`, `npm test`, and `node tests/winter.mjs`. Set CHROME_PATH to a Chromium executable. Set SHOTS=1 and TEMP to a writable directory for screenshots. TEST_DIST=1 lets `npm run test:browser` use the local build without a preview server. Run `eslint src laptop.mjs tests` with ESLint 10 available. Browser checks use software WebGL and emulated viewport sizes. They do not benchmark a phone or verify physical audio output.
