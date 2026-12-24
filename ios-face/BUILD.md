# Building a face
- `faces/<face>/assets.js` draws the bitmaps with the helpers in `kit.js` (S=1, 466x466, fonts FaceRound/FaceSans = Google Sans Flex, OFL). Start with `ready.then(()=>{ ... done() })`; use `asset(name.png, canvas)` and `frames(set, [canvas...])`.
- `node export.mjs <face>` writes `faces/<face>/assets/` plus one zip per frame set.
- fmc.tools editor: the first file input in the layer panel (complementary) adds an image layer, the second adds a hand layer. Upload to them with file_upload; never click a control that opens a native picker.
- Number layer: set source, digits, leading zeros, then feed the frame-set zip to the "Replace all frames" input. W/H are per digit.
- Hand layer: full-screen rotating art is 466x466 at x=0 y=0 with pivot 233,233; for a smooth sweep use source 0x12 (the "smooth sweep" switch sets it). NEVER 0x0f: the editor preview sweeps, but the hand stood still on the real Watch Pro 2. 0x72 (ticking) is known to work on the watch (Reactor HUD).
- Progress ring: size, stroke, start/end degrees, source, empty/full, "use a ring bitmap"; turn accent tint off.
- Motion path (Watch Pro 2): the whole 466x466 frame moves; sweeps in on wake, stops at the source value.
- Conditions can show or hide a layer by any source. No image over 466 px. Keep full-screen layers few.
