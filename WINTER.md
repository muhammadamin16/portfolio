# Beyond the Screen

Run `npm run dev` and open the root URL without a hash. Scroll in either direction. The top controls set the lighting. Auto uses the device clock. The bottom controls set snow, rendering quality and sound. Skip Intro jumps to the existing HTML homepage. Return to Mountains at the bottom rewinds to the terrace.

## Assets and rendering

- `src/Journey.jsx` keeps the existing portfolio mounted throughout the trip. Lenis and ScrollTrigger drive a pair of Catmull–Rom curves in `src/world.js`. On phones, the portfolio fills the projected display width. The camera reveals more of the page as it moves closer.
- The loader waits for the laptop, spruce meshes, logo, fonts and an initial rendered frame. If scene loading fails or takes over 20 seconds, visitors get the regular portfolio. A separate 25-second timer releases the initial HTML if the JavaScript bundle fails to start.
- `node laptop.mjs` regenerates the original indexed GLB. Its Hinge node rotates at the back of the chassis. The keyboard and logo are rendered separately. The small local model uses no external decoder.
- Run `blender --background --factory-startup --python spruce.py` with Blender 5.3 to regenerate `public/spruce.glb`. The near and far meshes use vertex colors and spatially grouped instances. The build uses the checked-in GLB and requires no Blender installation.
- `src/alpine.js` generates stylized scenery, wood grain, snow, tracks and contact shadows locally. Mist uses layered sprites and exponential fog. Light halos and an environment map approximate indirect lighting. High uses a depth-based focus, ambient occlusion and bloom pass when floating-point color buffers are supported.
- `src/sound.js` synthesizes the music, wind, forest and device cues with Web Audio. No recordings or third-party models are bundled.
- Reduced motion, direct section links, project URLs and WebGL failures bypass the trip. The SEO build still writes the page descriptions, verification file, sitemap, robots and structured data independently of Three.js.

## Verification

After a build, `node tests/mobile.mjs` delays the forest request to check the loader, then exercises the camera and screen projection at 393×668, 320×568 and 844×390 with touch and a device pixel ratio of 3.

Run `npm run build`, `npm test`, and `node tests/winter.mjs`. Set CHROME_PATH to a Chromium executable. Set SHOTS=1 and TEMP to a writable directory for screenshots. TEST_DIST=1 lets `npm run test:browser` use the local build without a preview server. Run `eslint src laptop.mjs tests` with ESLint 10 available. Browser checks use software WebGL and emulated viewport sizes. They do not benchmark a phone or verify physical audio output.
