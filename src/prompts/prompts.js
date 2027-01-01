// The design prompt behind each hero in the collection, in page order.

export const PROMPTS = {
  silk: {
    number: "01",
    title: "Silk Page",
    summary: "The whole hero is a sheet of silk pinned at the top edge. Grab it, pull it, and watch it fold, shine and swing back to rest.",
    tags: ["WebGL", "Cloth simulation", "Canvas texture", "Drag interaction"],
    prompt: `Build a full-viewport hero section for a luxury silk label called "AURELLE" where the entire hero is a hanging sheet of silk.

CONCEPT
The page itself is the fabric. It is pinned along the top edge like a curtain and hangs flat against a deep bordeaux wall. The user grabs anywhere and pulls: the silk lifts toward them, folds, catches the light, and swings back to rest when released. It should feel slow, heavy and smooth, like playing with hanging cloth.

LAYOUT (painted onto the cloth)
- Nav: "Shop / Atelier / Journal" left, letter-spaced serif wordmark "AURELLE" centered, "Search / Bag (2)" right, hairline under it.
- Left: rose eyebrow "SPRING 27 — THE SILK EDIT", huge high-contrast serif headline "Worn like" with an italic rose "water." under it, a two-line paragraph, a dark pill button "Shop the edit", an underlined "View lookbook →" link, then 4 colour swatches with the product name and price.
- Right: tall arch-shaped image (draped silk still life tinted by the selected swatch), a round "New season" badge overlapping its edge, a small "fig. 01" caption.
- Palette: ivory cloth #f7f0ea, ink #3b0d1b, rose #b0566b. Fonts: Bodoni Moda + Jost.

HOW IT WORKS
- Draw the whole layout onto a 2D canvas at device pixel ratio and use it as a WebGL texture, so the text and image fold with the fabric.
- Cloth = a grid of particles with Verlet integration and structural, shear and light bend constraints (about 14 solver iterations). The top row is pinned.
- Perspective projection so that at rest the mesh maps 1:1 to the screen: perfectly flat and crisp.
- Shading: diffuse that equals 1.0 when flat, plus a broad satin glow, a tight specular highlight and a grazing-angle sheen. The back side of the fabric shows a plain silk colour. A second pass draws a soft shadow of lifted silk onto the wall.
- Behind the silk, revealed only when lifted: large italic "Silk remembers every touch." and a small fabric spec line.

INTERACTION
- Pointer down picks the exact spot on the deformed cloth (screen-space triangle hit test) and grabs a small cluster around it, lifting it toward the viewer.
- Limit how far the grabbed point can go from the top hem so the silk never over-stretches.
- Moving the cursor across without clicking pushes air: the fabric ripples under the cursor.
- Release keeps the fling velocity. After about 1 s untouched, ease the silk firmly back to flat so folds never get stuck.
- Release the grab on any pointerup, window blur, lost pointer capture or tab switch.
- A click on a swatch recolours the arch image and the product line. Clicking a button sends a small ripple through the cloth. The cursor shows pointer over buttons and grab elsewhere.

POLISH
- Gentle idle breeze at the bottom hem and a soft "breath" on load.
- Pause when off-screen, respect prefers-reduced-motion, and include screen-reader copy of the real content.`,
  },

  flashlight: {
    number: "02",
    title: "Flashlight",
    summary: "The hero sits in total darkness. Your cursor is a lantern that lights up whatever it points at.",
    tags: ["CSS mask", "Pointer follow", "SVG illustration", "Ambient motion"],
    prompt: `Build a full-viewport "flashlight mode" hero for "Blackpine", a company that runs lantern-lit night walks through a forest to a cabin.

CONCEPT
The whole section is dark. The cursor is a warm lantern: wherever it points, a soft circle of light reveals the page underneath (headline, buttons, a forest and a glowing cabin). Everything outside the light falls back into near black.

LAYOUT
- Nav: small pine icon + "Blackpine" wordmark, links "Night walks / The cabin / Journal", outlined "Book" pill.
- Left: eyebrow "— LANTERN WALKS · SINCE 2017", huge serif headline "The woods" (pale silver gradient) with "keep a light on." under it in italic gold gradient, a short paragraph about Thursday–Sunday walks from 9 pm, a gold gradient pill "Book a night walk →" and a round play button "Watch the trailer".
- Right ~60%: a real night photograph of a cabin glowing in the woods (object-cover). Fallback: a night-forest SVG illustration with a starry sky, moon, three depths of pine silhouettes, an A-frame cabin with warm glowing windows and chimney smoke, a trail of flickering lanterns, drifting fireflies, and a hidden blinking owl ("hoo's there?").
- Bottom: three small stats (4.9 from 2,300 walkers / 12 km of lantern trail / 1 cabin, always lit).
- Fonts: Instrument Serif + Manrope. Colours: near-black, warm browns, gold #f7d08a → #b8631f.

HOW IT WORKS
- Render the same scene twice: a near-black copy at ~6% opacity (shapes barely there) and a full-colour lit copy on top.
- The lit copy uses mask-image: radial-gradient(circle var(--r) at var(--x) var(--y), …) with a soft multi-stop falloff.
- A requestAnimationFrame loop eases the light toward the pointer and writes --x, --y and --r as CSS variables. No React re-renders.
- Add a warm screen-blended glow around the light and a subtle film-grain overlay.

INTERACTION
- The light trails the cursor smoothly with a slight flame flicker in its radius.
- Holding the mouse down brightens the lantern (radius grows about 1.6×), and it eases back on release.
- After a few seconds idle, or off the section, or on touch devices, the light wanders slowly over the headline by itself.
- Buttons stay clickable even in the dark. A small "Move your light · hold to brighten" hint fades after the first move.

POLISH
- Pause the loop when off-screen and respect prefers-reduced-motion (no flicker).
- Use a seeded random for the generated trees and stars so server and client markup match.`,
  },

  pour: {
    number: "03",
    title: "Pour Scroll",
    summary: "Every scroll pours more cold brew into the page. The liquid rises with waves, bubbles and a crema line until the whole hero is submerged.",
    tags: ["Scroll-driven", "Sticky stage", "Wave simulation", "clip-path"],
    prompt: `Build a scroll-driven "pour" hero for "Morrow", a cold brew coffee brand. Scrolling pours coffee into the page until it is full.

CONCEPT
The hero is a cream page with a pinned (sticky) stage. Coffee already sits at the bottom of the page, its surface just above the first menu row (measured from the DOM). Each scroll pours more in: a stream of coffee falls from the top of the screen, splashes, and the liquid level rises with live waves, bubbles and light shafts. Everything the liquid covers turns into an "underwater" version of the page. At the end of the scroll the hero is completely submerged.

LAYOUT
- Nav: drop icon + "Morrow" wordmark, links "Shop / Subscribe / Our beans / Find us", outlined "Cart" pill with a count badge.
- Left: small pill "• New: Oat and honey cold brew", a huge tight extra-bold grotesk headline "Steeped long, poured" with an italic serif "cold.", a paragraph, a filled "Shop the brew" pill, an outlined "Subscribe and save 15%" pill, then "4.9 from 3,200 reviews · Free delivery over $40".
- Right: a rounded photo card of an iced coffee with a milk swirl, a white label "Original Black / with a splash of oat milk", and a rotating circular badge "SMALL BATCH • STEEPED 20 HOURS •" around a "20h STEEP" disc.
- Bottom: "PICK YOUR POUR" menu rows with a round thumbnail, big name, tasting notes, pack size and price (Original Black $18, Oat and Honey $21, Vanilla Bean $20).
- Fonts: Bricolage Grotesque (extra bold) + Instrument Serif italic. Dry palette: cream #fbf3e4 / espresso ink #1d130c. Wet palette: coffee gradient #c98a4b → #381a07 with cream text.

HOW IT WORKS
- The section is 300vh tall, with a 100svh sticky stage inside. Scroll progress maps the fill level from the first menu row to overfilled.
- Render the layout twice, stacked: a dry copy, and a wet copy on top (coffee gradient background, cream text, soft-light light shafts swaying).
- Clip the wet copy with clip-path: polygon() built every frame from the wave surface, so text changes colour exactly at the waterline.
- Surface = layered moving sines + a tilt spring (slosh) + a 1D height-field ripple simulation.
- The level eases toward the scroll target with lag. While it is still catching up, draw a pour stream on a canvas (coffee gradient, wobbly edges, width based on how much is left to pour) from the top of the screen down to the surface, with splash droplets and ripples where it lands.
- Draw a crema band and a bright meniscus line along the surface. Bubbles rise from the bottom (more while pouring) and pop with a tiny ripple at the surface.

INTERACTION
- Scroll down to pour, scroll up to drain.
- Moving the cursor across the waterline makes ripples.
- The badge spins slowly and faster with scroll.
- Clicks land on the real (dry) buttons. The wet copy is inert and aria-hidden.

POLISH
- Pause when off-screen, cap DPR at 2, and keep the polygon at about 70 points.
- With prefers-reduced-motion: no stream, waves or bubbles, and the level follows scroll directly.`,
  },

  pond: {
    number: "04",
    title: "Pond Ripple",
    summary: "The page is the surface of a koi pond. Wherever the cursor lands, the water ripples and bends everything under it, type included.",
    tags: ["WebGL2", "Wave simulation", "Refraction shader", "Procedural koi"],
    prompt: `Build a full-viewport "pond ripple" hero for "Tsukiyu", a hot spring retreat in Minakami, Japan. The whole hero is the surface of a dark koi pond.

CONCEPT
Wherever the cursor lands, the page ripples like water. Rings spread out, bounce and fade, and everything underneath bends through them: the pond floor, the swimming koi, and the headline itself. Koi glide slowly underneath. A click drops "food", sends a big ring out, and the koi turn and swim over to it.

LAYOUT (white type on the water)
- Nav: letter-spaced serif "TSUKIYU" on the left; "Baths / Rooms / Dining / Journal" and an outlined "Reserve" pill on the right.
- Left, vertically centred: eyebrow "HOT SPRING RETREAT, MINAKAMI", a large light serif headline "Sink into" with an italic "still water." below, a two-line paragraph, a white "Book a soak" pill and a "See the baths →" link.
- Footer line: "SPRING WATER AT 42°C, OPEN 6:00 TO 23:00" on the left, "36.79° N 138.97° E" on the right.
- Fonts: Cormorant Garamond + Figtree. Water: deep teal #22605b → #04100f with a vignette.

HOW IT WORKS
- Three layers composed in one WebGL2 fragment shader:
  1. Pond floor: teal radial gradient, soft dark stones, grain and a vignette, painted once.
  2. Koi: drawn each frame onto a 2D canvas over the floor and uploaded as a texture.
  3. Type: painted once on a transparent canvas at device pixel ratio (premultiplied alpha) so it stays crisp.
- Ripples: a CPU height-field wave equation (about 300 columns, two steps per frame, damping 0.984), uploaded every frame as an R16F texture.
- The shader takes the height gradient and offsets the UVs of the floor, koi and type (refraction), adds animated caustics on the floor, and adds specular glints plus a faint crest highlight from the ripple normals.

KOI
- Each fish is a 14-point follow-the-leader spine. The head moves forward with a lazy wander and a side-to-side wiggle. A travelling sine wave makes the tail swing harder toward the end.
- Body width tapers from shoulder to tail with a rounded snout. Add colour patches (kohaku, gold and orange-ink palettes), a back sheen, darker flanks, flapping pectoral fins, a translucent forked tail and eyes.
- Each fish casts a soft offset shadow on the floor and leaves tiny wake disturbances in the water.
- Fish that drift too far off-screen steer back toward the pond.

INTERACTION
- Cursor entering the water makes a drop. Moving leaves a trail of small drops along the path, stronger when moving faster.
- Click: a large drop, plus "food" that pulls the koi in at higher speed for about 4.5 s.
- Ambient: a random small drop every 1.5–4 s, like water dripping from the trees.
- The cursor turns to a pointer over the buttons.

POLISH
- Pause when off-screen, re-build on resize, and add screen-reader copy of the real content.
- Fallback without WebGL2: a still pond with the type.
- With prefers-reduced-motion: koi hold still and there is no ambient rain or caustic motion.`,
  },

  trail: {
    number: "05",
    title: "Photo Trail",
    summary: "A quiet white page with one big name. Move the cursor and travel photos drop behind it in a trail, settle for a beat, then sink and fade away.",
    tags: ["Cursor trail", "Web Animations API", "Element pool", "Real photography"],
    prompt: `Build a full-viewport "photo trail" hero for Iona Reyes, a travel and landscape photographer based in Porto.

CONCEPT
A calm, almost empty white page with the photographer's name set huge in the middle. Move the cursor across it and photographs drop behind it like a trail of prints dealt onto a table. Each one pops in, holds for a moment, then sinks and fades. The faster and further you move, the longer the trail. The portfolio becomes something you play with.

LAYOUT
- Top bar: a pulsing green dot with "Booking autumn 2027" on the left; "Work / Journal / Contact" on the right.
- Centre: a huge high-contrast serif name "Iona" with an italic "Reyes" (clamp ~84–270px, tight tracking), and a small grey line "Travel and landscape photographer" under it.
- Footer, three columns: "Selected stories (20)" on the left; a grey "Move your cursor" hint in the centre that is replaced by a live caption of the latest photo ("No. 04 — Lago di Braies, Italy"); "Porto, 2015 to now" on the right.
- Fonts: Playfair Display (roman + italic) + Inter. Background pure white, ink #111.
- 20 portrait-cropped landscape photos (lakes, waterfalls, deserts, peaks, coast, forest, night sky).

HOW IT WORKS
- A fixed pool of ~16 absolutely positioned card divs (no React re-renders). Each drop reuses the next card round-robin, sets its background-image to the next photo, and gives it a higher z-index so new photos land on top. Photos also sit above the name.
- Drop a new card whenever the cursor has travelled more than max(70px, 5.5% of the width) since the last drop.
- Animate each card with the Web Animations API:
  0% scale .55, a little extra rotation, transparent, slightly bright →
  16% full size, drifted up to 60px in the direction of travel, tilted by horizontal speed →
  50% hold →
  100% sunk 70px, scale .82, opacity 0 (1.9s, cubic-bezier(.2,.7,.2,1)).
- Card size: clamp(150px, 15vw, 260px) wide, 1:1.27 ratio, soft long shadow.
- Preload and decode every photo on mount so no card shows up blank.

INTERACTION
- Any pointer movement draws the trail. Leaving the section resets it.
- Until the user moves, the hero traces a slow figure-eight once when it scrolls into view, to show what happens.
- The footer caption updates with each photo's number and place.

POLISH
- Pointer-events none on the trail so links stay clickable. touch-action pan-y so the page still scrolls on phones.
- With prefers-reduced-motion: no movement, cards simply appear and fade.`,
  },

  sunset: {
    number: "06",
    title: "Sunset Scroll",
    summary: "Scroll down and the sun sets over a Mediterranean bay. Golden hour turns to dusk, then a starry night with falling stars, while the villa lights up window by window.",
    tags: ["Scroll-driven", "SVG illustration", "CSS variables", "Colour keyframes"],
    prompt: `Build a scroll-driven "sunset" hero for "Villa Ponente", a boutique hotel of white rooms on a cliff above a quiet bay. Scrolling sets the sun until it is night.

CONCEPT
A flat, layered illustration of a bay at golden hour fills the screen. As you scroll, time passes: the sun sinks into the sea, the sky moves from gold and lilac through purple dusk into a deep blue night, stars and a crescent moon appear, shooting stars fall, and the villa's windows light up one by one. A small clock in the corner counts from 20:02 to 21:48.

SCENE (SVG, viewBox 1600×1000, xMidYMid slice)
- Sky gradient (4 stops), the sun with a big soft glow clipped at the horizon, layered pill-shaped clouds with a lit top edge, a few birds.
- Sea with a dashed sun reflection under the sun and twinkling glints across the water.
- Left: rolling hills with a warm rim light, cypress trees and bushes. Distant headland with a lighthouse.
- Right: a Santorini-style villa (stacked white cubes, blue dome with a cross, arched windows, a pool strip, string lights, pink bougainvillea).
- A sailboat bobbing in the middle of the bay.
- Night extras: ~110 twinkling stars, 10 bigger sparkling cross-stars, 5 falling stars on staggered loops, and a glowing crescent moon rising.

HOW IT WORKS
- The section is 320vh tall with a sticky 100svh stage. Progress p (0→1) is eased toward the scroll target every frame for a smooth feel.
- Every colour in the SVG is a CSS variable (fill / stop-color via style). Keep a palette table with three keyframes per variable: golden hour (p=0), dusk (p=0.45), night (p=1). Interpolate in RGB and write the variables on the stage, so there are no React re-renders.
- Driven values: --sun-y (sinks below the horizon by p≈0.72), --glow, --refl (reflection fades), --birds, --stars, --moon / --moon-y (rises), --lights (lighthouse beam, boat lantern and reflection, pool glow, string lights), --cloud-x (slow drift).
- Each villa window has its own random "light up" threshold between p 0.58 and 0.9. It fades in a warm pane plus a soft halo.
- Copy colours interpolate too: dark plum ink on the bright sky, cream on the night sky. The "Check dates" button flips from dark to light.

LAYOUT
- Nav: italic serif "Villa Ponente", "Rooms / Dining / Terrace", outlined "Book a stay".
- Centre top: huge light serif "Stay for / the last light" ("last light" italic), the line "Fourteen white rooms on a cliff above a quiet bay.", and a "Check dates" pill.
- Bottom-left: "TONIGHT, 20:02", updating live with scroll.
- Fonts: Fraunces (light + italic) + DM Sans.

MOTION
- CSS animations: star twinkle, sparkle (scale + rotate), falling stars (translate along a 20° path with a gradient tail; per-star start, end and timing via CSS variables), sea glints, a gentle boat bob and a sweeping lighthouse beam.
- Pause updates when off-screen. With prefers-reduced-motion, turn off ambient animations and follow scroll directly.`,
  },

  follow: {
    number: "07",
    title: "Follow Text",
    summary: "A giant 3D \"HELLO THERE\" on electric blue. Every letter turns on its own to look at your cursor, casting soft shadows on the wall behind it.",
    tags: ["three.js", "3D type", "Look-at rotation", "Soft shadows"],
    prompt: `Build a full-viewport "follow text" hero for "wink", a brand and motion studio in Rotterdam. The headline is real 3D type, and every letter turns to look at the cursor.

CONCEPT
On an electric-blue background, "HELLO / THERE" is set in chunky white extruded 3D letters that cast soft blurred shadows onto the blue wall behind them. Each letter rotates on its own centre to face the cursor, so the word ripples and fans as you move. Click and a wave of 360° flips spreads out from where you clicked.

LAYOUT (HTML over the canvas, white)
- Nav: ring logo + "wink", "Work / Studio / Journal", a white "Say hello" pill with blue text.
- Sub-row: "BRAND & MOTION STUDIO" on the left, "ROTTERDAM, SINCE 2017" on the right (small caps, tracked).
- Centre: the 3D words, filling ~82% of the width.
- Footer: "Identity, motion and 3D for brands people look twice at." with "Go on, move your mouse." under it on the left; an outlined "Start a project →" pill on the right.
- Background #2445f5. UI font: Geist / any clean grotesk.

HOW IT WORKS (three.js)
- Convert a heavy display font (Archivo Black) to a three.js typeface JSON. One TextGeometry per letter: depth 0.42, bevel thickness 0.06 / size 0.035 / 5 segments. Translate each geometry to its own bounding-box centre so it rotates in place, and lay letters out with the font's advance widths plus a little tracking, in two centred rows.
- MeshStandardMaterial off-white (roughness 0.5) lit by a RoomEnvironment PMREM (low intensity), a hemisphere light (white sky / blue ground, so the sides pick up a blue tint) and a directional light from top-left-front with VSM soft shadows (radius ~14). A ShadowMaterial plane just behind the letters catches the shadows on the blue.
- Raycast the pointer onto an invisible plane in front of the letters (z ≈ 3.2) to get a 3D target. For each letter, point a dummy Object3D at the target with lookAt and slerp the letter's quaternion toward it (0.1 per frame) for a smooth, slightly lazy follow.
- The letter nearest the cursor leans forward a little (Gaussian falloff on distance).
- Fit the camera distance so the words fill the width (or height on tall screens), and update on resize.

INTERACTION
- Move: the letters track the cursor.
- Idle for 3 s or pointer off the section: the gaze drifts on a slow Lissajous path, so it stays alive on touch devices too.
- Click: each letter does a 360° Y flip (ease in-out, 950 ms) delayed by its distance from the click point, flipping away from it.
- Intro: letters drop in one by one with an ease-out-back bounce.

POLISH
- Cap DPR at 2, pause when off-screen, dispose geometries, materials, PMREM and the renderer on unmount.
- With prefers-reduced-motion: letters face forward, no intro and no drifting gaze.`,
  },

  book: {
    number: "08",
    title: "Book Flip",
    summary: "The hero is an open recipe book. Every scroll turns a real, curling page to the next of six family recipes.",
    tags: ["Scroll-driven", "CSS 3D", "Page curl", "Container queries"],
    prompt: `Build a scroll-driven "book flip" hero for "Domenica", a cookbook of recipes from a Sunday table. The hero is an open hardback book, and each scroll turns a page like a menu.

CONCEPT
A warm cream page with a hardback cookbook lying open in the centre: rust cloth cover peeking around the edges, a stack of page edges, a shaded spine. The left page is the recipe, the right page a framed food photograph. Scrolling turns the page. The leaf lifts from the right, curls as it travels over the spine and lands on the left, revealing the next recipe. There are six spreads in total.

SPREADS (left page / right page)
- Left: "Nº 02  PRIMI" label with a rust italic "Serves 4, 30 min", a big serif dish name ("Spaghetti") with a rust italic sub-title ("alle vongole"), an italic family line, "YOU WILL NEED" with ingredient rows (name left, rust italic quantity right, hairline rules), "METHOD" with three numbered steps, and an italic page number.
- Right: a framed photo (70% of the page height), a "TAVOLA II" label, a short italic tip ("Never cheese with clams. Not even once."), and the page number.
- Recipes: Penne all'arrabbiata, Spaghetti alle vongole, Carbonara come a Roma, Tagliatelle ai funghi, Ravioli burro e salvia, Tiramisù della casa (Dolci). Pages 12–23.
- Fonts: DM Serif Display (titles), Newsreader (book text, italics), Karla (labels). Paper #fbf4e8, ink #2b1d14, rust #b4532a.

PAGE CHROME
- Nav: italic "Domenica." with a rust dot, "RECIPES FROM A SUNDAY TABLE", "Recipes / Stories / Pantry / The family", a rust "Order the book" pill.
- Left column: "IN THIS BOOK", a numbered list of the six recipes. The current one is highlighted, and clicking one scrolls to it.
- Right column: "VOLUME ONE", an italic blurb, "Hardback, 312 pp".
- Footer: current course ("Primi"/"Dolci"), a mouse icon with "Scroll to turn the page", and live page numbers "16 · 17".

HOW IT WORKS
- The section is about N×85vh tall with a sticky 100svh stage. Progress P = scroll fraction × (N−1), eased each frame.
- Static pages underneath: the left page of spread 1 and the right page of the last spread. On top, N−1 leaves, all hinged at the spine (transform-origin left). Each leaf's front is the right page of spread k and its back is the left page of spread k+1 (backface-visibility hidden, back rotated 180°).
- Leaf k turns with t = smoothstep(0.14, 0.86, P − k) → rotateY(−180°·t), so pages rest flat between turns.
- Page curl: split each leaf into two hinged strips (inner 56%, outer 44%). The outer strip rotates an extra sin(πt)·32° so it lags and the paper bends. Each strip renders the full page content clipped and offset, so the text lines up across the bend on both faces.
- Shading overlays on every face fade in with sin(πt). There is gutter shading near the spine and a highlighted spine strip on top.
- z-index: unturned leaves stack with the lowest k on top, turned leaves with the highest k on top. Keep the leaves' parent flat (not preserve-3d) so z-index decides the order, and put perspective on that direct parent.
- All page typography is sized in cqw (container-type: inline-size on the page), so the book scales cleanly to any screen.

INTERACTION
- Scroll to turn forward, scroll up to turn back.
- Click the right half of the book for the next recipe and the left half for the previous one (smooth-scrolls to that spread).
- The table of contents, course name and page numbers stay in sync with the spread you're on.

POLISH
- Pause when off-screen. With prefers-reduced-motion, follow the scroll directly without easing.`,
  },

  glass: {
    number: "09",
    title: "Liquid Glass",
    summary: "A colourful music app where the floating nav and Play button are made of liquid glass. Everything you scroll underneath bends, magnifies and splits into colour at the edges.",
    tags: ["SVG displacement", "backdrop-filter", "Chromatic aberration", "Sticky overlay"],
    prompt: `Build a "liquid glass" hero for "hum", a music streaming app. The menu bar and a floating Play button are made of real refracting glass, so the whole colourful page bends as it scrolls underneath them.

CONCEPT
A dark, colourful music app page scrolls normally. Floating above it are two clear glass pills: the nav at the top and a big "Play" button at the bottom. They don't frost or blur. They refract: content bends inward around the rounded rim, the middle magnifies slightly, and edges split into faint RGB fringes, like a lens. When you scroll fast, the glass squashes and stretches like liquid.

PAGE (scrolls under the glass)
- Giant heavy grotesk headline "All music," with "in colour." in an orange→pink gradient, plus "Every song, every mood, mixed live for you. No ads, ever."
- "Trending this week" with "See all": 4 square covers with uppercase labels on the image (SUNDOWN, AFTERGLOW, ORBIT, SALT), title and artist under each. Mix real photos (concert lights, ocean) with CSS-drawn art (a striped sunset sun, pink/blue concentric rings, a giant typographic "VOL TWO").
- "Made for you": a wide pink→orange→yellow banner "DAILY MIX 01 / Night Bus Home / 48 songs picked from what you played this week" with two tilted photo cards on the right.
- 4 more covers, a giant gradient "PLAY IT LOUD" (cyan→blue→violet→pink), then "New releases" with 5 smaller covers.
- Dark base #0c0a1d with big blurred purple, pink, blue and orange glows. Font: Inter Tight (800–900 for display).

THE GLASS
- For each glass element, generate a displacement map on a canvas sized to it: a rounded-rect signed distance field. Inside a bezel near the rim, push the sample inward along the edge normal (strength ∝ t², where t = 1 at the rim), plus a small push toward the centre for magnification. Red channel = x, green = y, 128 = none. Regenerate on resize.
- Apply it as an SVG filter through backdrop-filter: url(#id): feImage (the map) → three feDisplacementMaps at slightly different scales (1.0 / 0.9 / 0.8 × ~60px) → isolate R, G and B with feColorMatrix → recombine with screen blends for chromatic aberration. Then saturate(1.55) brightness(1.06).
- Glass styling: 4–5% white fill, a 1px inner hairline, bright top-left and softer bottom-right inner highlights, a top gloss gradient, a soft drop shadow, and a specular highlight that follows the pointer.
- backdrop-filter: url() only renders in Chromium. Detect it (navigator.userAgentData brands) and fall back to blur(14px) saturate(1.8) elsewhere, keeping the -webkit- prefixed property in step.

LAYOUT OF THE GLASS
- A sticky 100svh overlay (pointer-events none, with a negative bottom margin so the page starts under it) holds the nav (top, centred, ~640px wide, 66px tall: equaliser logo + "hum", "Discover / Radio / Library", a gradient avatar) and the Play pill (bottom centre).

INTERACTION
- Play toggles to Pause and the equaliser bars in the logo start dancing.
- Scroll velocity drives a damped spring that squashes the glass horizontally and stretches it vertically, then lets it settle back.
- Covers zoom gently on hover. The pointer specular glows on the glass.

POLISH
- With prefers-reduced-motion: no wobble. Pause the wobble loop when the section is off-screen.`,
  },

  shatter: {
    number: "10",
    title: "Glass Shatter",
    summary: "A dark luxury jewellery hero that is really a pane of glass. It takes three hits: the first two crack and crush it like hard glass, the third breaks it into flying shards that reveal the next page waiting underneath.",
    tags: ["Canvas 2D", "DOM snapshot", "Spiderweb crack", "Reversible timeline"],
    prompt: `Build a "glass shatter" hero for ORIEL, a fine-jewellery brand. The whole hero is a sheet of glass: hit it and it cracks exactly where you clicked; on the third hit it breaks, and the next page is already waiting underneath.

CONCEPT
Two full-screen pages are stacked. On top: a dark, editorial hero. Underneath: a light collection page. It behaves like hard glass, not paper: the first two clicks only damage it, and the third breaks the page apart into real shards that carry the hero's own pixels (photo, headline, buttons) as they tumble away, revealing the collection.

TOP PAGE (the glass)
- Near-black background (#050506). Right 2/3: a real photo of a diamond bracelet on black with its reflection, faded into the background with a left and bottom gradient.
- Nav: letter-spaced serif "O R I E L" left; Rings, Necklaces, Earrings, Bespoke, "Bag (0)" right.
- Gold tracked eyebrow "THE MIDNIGHT EDIT". Huge Cormorant Garamond headline "Cut to" / italic gold "outlast us.". Line: "Old-mine diamonds, set by hand in recycled platinum at our Antwerp atelier."
- Cream button "Shop the collection →" and an underlined "Book a private viewing". Tiny hint that changes per hit: "Hit the glass. It takes three." → "Harder." → "Once more."
- Footer: "Free insured delivery · Lifetime cleaning · Made in Antwerp" left, serif "No. 07 Lumen Rivière  €8,400" right.
- A faint glare follows the cursor so it reads as glass before you break it. Normal arrow cursor.

PAGE UNDERNEATH
- Cream (#f6f3ec). Same nav in dark. Gold "COLLECTION / 18 PIECES", serif "Everyday gold." with "gold." in italic gold. Pill filters: All (active, black), Necklaces, Rings, Pearls, Bracelets (they filter).
- A 4-up grid of real product photos (rose-gold bracelet tagged NEW, pearl strand in its box, diamond halo pendant, pink sapphire ring), serif names with prices and a small grey material line. Images zoom slightly on hover.

HITS 1 AND 2 (damage, no hole)
- Each hit draws a spiderweb crack from the click point on a canvas over the live page: rays grow out in about 380 ms, some stop short, and ring segments appear behind the front (dense near the centre, sparse outward). Hit 1 reaches about 60% of the screen; hit 2 reaches further.
- The impact point is crushed: about 150 tiny white and dark triangles in a 50–60 px frosted spot, short radial splinters, and a soft white stress glow with a flash.
- A few chips spray out and fall under gravity. The whole pane jolts (a 220 ms translate plus a tiny scale-up so the edges never show).

THE BREAK (hit 3)
1. Snapshot: on pointerdown, paint the top page into an offscreen canvas at devicePixelRatio (max 2), with no libraries: walk the DOM; fill background colours and borders; draw images with their object-fit/object-position maths; draw text word by word using Range.getClientRects() for position and measureText font ascent for the baseline (letter by letter for tracked text). Gradients are tagged with data attributes and drawn with canvas gradients. Bake the earlier cracks into the snapshot so the falling shards carry them. Draw the canvas, then hide the DOM in the same frame so the swap is invisible.
2. Crack web: from the click point, 16 jittered rays and 9 rings whose radii grow as (k/K)^1.65 out to the farthest corner. The cells between rays and rings become shards: tiny near the impact, large at the edges. Cut bigger cells again (diagonals, centre fans, cross-splits) so the edges look random.
3. Timeline (one closed-form function of time T, so it can play backwards):
   - 0–380 ms: white hairline cracks grow outward along the rays, then the rings appear behind the front; a white flash at the impact.
   - At once, the innermost shards burst out.
   - After the crack, the rest release in a wave from the centre outward. Each shard flies outward from the impact plus upward, under gravity (2600 px/s²); it spins, grows as it "comes toward" you, and tumbles in 3D (fake it with a scale by cos φ around a random axis).
   - When a shard faces away, draw its back as silver or smoked glass. Add a white glint as it turns edge-on, a white edge stroke, and a soft offset shadow on the page below.
   - Cracks are only drawn where glass is still attached. Shards fade after about 1.3 s.
4. Rendering: draw every still-attached shard with one combined clip path and a single drawImage. Each flying shard gets its own transform, a clip, and drawImage of just its bounding box.

AFTER
- A "↺ Put the glass back" pill fades in. It plays the same timeline in reverse over 1.5 s: shards fly back, cracks retract, then the live DOM returns and the old cracks fade off.
- Keyboard: Enter or Space on the focused hero breaks it. With prefers-reduced-motion, just cross-fade.`,
  },
};
