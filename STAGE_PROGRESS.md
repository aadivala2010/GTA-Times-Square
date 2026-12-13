# Empire State of Crime stage progress

## Rebrand — Empire State of Crime

- Renamed the game from “GTA Times Square” to “Empire State of Crime” in every user-facing place: the browser tab (`index.html`), the level brand that sets `document.title` and the loading, title and pause artwork (`src/data/levels/times_square.js`), and the fallback title of the city level (`src/game/hud.js`). The package name is now `empire-state-of-crime`.
- New title artwork from the owner’s `Empire State Crime Skyline Logo.png`, stored at `public/assets/ui/empire-state-of-crime-logo.png` (1536x1024, the size `brandImage()` declares). The old `times-square-title.webp` was removed and `CREDITS.md` updated to credit the new artwork.
- New `public/favicon.ico` (16/32/48/64) cut from the “E” of EMPIRE in the new logo, replacing the Rockstar-style “R” icon; `index.html` now links it explicitly.
- `README.md` retitled, and its clone URL corrected to the actual remote (`aadivala2010/GTA-Times-Square`).
- The street-level name “Times Square” is kept everywhere it means the place (level id, districts, streets, the “Enter Times Square” button), because the game is still set there.
- The title artwork is drawn on black, so the shipped PNG has that black keyed out to transparency (alpha taken from the brightest channel, which reproduces the artwork exactly over black) instead of leaving a black box over the scene. The owner’s original file is untouched at the repository root.
- `pnpm build`: passed.
- Headless Chrome (SwiftShader, 1280x720), four screenshots checked by eye: the loading screen, the Times Square title screen (logo floats over the street, no box), the pause menu (logo in the menu header) and the downtown title screen (the text fallback, which fits on two lines). `document.title` reads “Empire State of Crime” on the city, Times Square and downtown levels, and the logo image loads at its full 1536x1024.
- One console error is present on every level in headless Chrome and predates this work: `[shader] Fragment shader is not compiled … 'partition' : Illegal use of reserved word`. It is a software-GL shader-name clash, not a branding regression, and was left alone.
- The GitHub repository itself is still named `GTA-Times-Square`; renaming it is a separate, user-approved step.
- Commit: `e74d820` (pushed to `main`).

## Controls

### Keyboard navigation — WASD and arrows

- Added arrow-key aliases for on-foot movement and driving throttle, brake/reverse, and steering while preserving WASD.
- Browser visual testing and code/build testing were intentionally omitted at the user's request.
- Commit: `6a5bb58` (pushed to `main`).

### Driving seat follows the car

- Fixed arrow steering calling a helper scoped only to walking. That exception stopped the driver's seated position from updating while the vehicle simulation continued.
- W/S and arrow steering work independently, including W + Left and S + Right. Binding combinations checked with Node; `pnpm build` and `git diff --check` passed.
- Browser gameplay was not run; the user previously asked to defer browser testing.

## Free-roam fixes

### R1 — The city resets when the player goes down

- On respawn (DOWN or BOOKED, while the screen is black) the world is put back as it was: every pedestrian is revived and returned to their starting place on their line, the crowd stops fleeing, traffic is removed and the opening scene is laid again, stolen or wrecked traffic cars are swept away, police units are cleared, thrown grenades and rockets in flight are removed, and smoke, blood and road marks are cleared. Health, wanted level and carried weapons are unchanged by the reset itself.
- Added `world.peds.reset()`, `world.traffic.reset()`, `world.player.weapons.clearChaos()` and `G.fx.clearEffects()`; `downed.js` calls them from `respawn()`.
- Verified in headless Chrome (SwiftShader) on the city level with `?peds=90`: after firing into the crowd and killing 5 civilians and damaging a traffic car, forcing a death and advancing 11 s, all 90 civilians were alive, 0 were dead or fleeing, traffic was back to its opening count, stars were 0, no police units, no projectiles, and `window.__errors` was empty.
- `pnpm build`: passed.
- Commit: `43b6a40` (pushed to `main`).

### R2 — Hit feedback, durability and run-over feedback

- Every hit now shows a full-screen red flash at 35% opacity that fades out over about half a second, so a hit is unmistakable; the flash is capped, so two hits close together do not stack darker.
- Incoming damage is scaled for the player only: ten fists (10% each) or six pistol rounds (16.7% each) put him down at 100 health. Knife and other guns keep their proportions; grenade/rocket blasts and high-speed collisions are unscaled. Police sidearm hits now use the pistol's 50 damage so six of theirs also put him down. Damage is rounded to hundredths so the sixth round lands exactly.
- Running somebody over now reports the hit: a blood puff at the body, a body-impact sound and the existing crash sound. The kill itself already registered (verified separately), but it was silent and the body fell under the car.
- Verified in headless Chrome: pistol rounds 1-6 took health 100 → 83.33 → 66.66 → 49.99 → 33.32 → 16.65 → dead; fists went 90 → … → 0 dead on the 10th; the hit flash read 0.338 on the hit frame, 0.198 after 0.2 s and 0 after 1.4 s; a walking civilian under a 43 km/h car died on the next pedestrian step; the respawn reset still passed with 0 dead, 0 fleeing, traffic relaid, stars 0 and no errors.
- `pnpm build`: passed.
- Commit: `11490fc` (pushed to `main`).

### R3 — Fleeing civilians clear sidewalk vehicles

- The existing vehicle bypass now works on sidewalks as well as roads. During the brief bypass civilians still collide with buildings and street furniture. Respawn also restores the health of injured survivors, alongside dead civilians and fleeing state.
- `pnpm build` and `git diff --check`: passed. Node checks confirmed a civilian flees past a vehicle blocking its sidewalk line, the bypass still respects static buildings, gunfire triggers flight, and respawn restores health and walking state.
- Browser gameplay was omitted at the user's explicit request. The in-game appearance of the bypass remains unverified.
- Commit: `2826d68` (pushed to `main`).

## Stage 1A

### A1 — Baseline

- Original code commit: `46247fd70c84b1059c1e2bbf3e3291f36e0c8fdb` (`main`, clean before changes).
- A1 documentation commit: `26ca94c4acfbd515f83219cee5b7bc4c76f86ab5` (pushed to `main`).
- `pnpm install --frozen-lockfile`: passed with pnpm 12.26.0; lockfile unchanged.
- `pnpm build`: passed, 197 modules transformed; wall time 1.81 seconds; `dist` contains 245 files totaling 119,435,926 bytes.
- Fixed runtime comparison setup for a future approved measurement: `level=times_square_only`, player spawn at x=-10.9/z=-160.6, high quality, 1280×720, pixel ratio 1, clear weather, midday, adaptive resolution disabled.
- Browser gameplay and runtime FPS: not measured. The user explicitly ruled out visual testing for this stage; a production build does not establish runtime performance.

### A2 — Pedestrians

- Effective Times Square default changed from 420 to 210 by halving the level count in `makePeds()`; explicit `?peds=` overrides remain authoritative.
- `pnpm build`: passed; `git diff --check`: passed. Browser gameplay was not run at the user's request.
- Commit: `1885386bba91be3183ba76935e30c2b7dd5f1088` (pushed to `main`).

### A3 — Traffic

- Effective Times Square moving traffic default changed from 22 to 11 by halving the level count in `makeTraffic()`; explicit `?traffic=` overrides remain authoritative.
- `pnpm build`: passed; `git diff --check`: passed. Browser gameplay was not run at the user's request.
- Commit: `c732961da783aec7cf8b345f75f003a1a9186f4b` (pushed to `main`).

### Remaining

- Stage 1A implementation and production-build checks are complete. Browser gameplay verification and runtime performance measurement remain unperformed at the user's request.
- Runtime performance comparison awaits permission to run browser gameplay tests.

## Stage 1B

### B1 — Free-roam lifecycle

- Added `world.session` with title and roam phases, title start, controller start, autostart, restart, player/HUD activation, and the existing attract camera.
- Migrated pause, traffic, phone, wheel, weapons, police, and downed lifecycle consumers. The old mission runner remains initialized only until B2 removes it.
- `pnpm build` and `git diff --check`: passed. Browser gameplay: not verified because the user stopped browser testing.
- Commit: `147fab8c412990e4e2699789c33b7d45a3e82d91` (pushed to `main`).

### B2 — Mission removal

- Removed the unused mission runner, free-roam mission data, reward camera, objectives, dialogue, target markers, retry menu help, and the mission audio subscription. Kept the title and free-roam session, pause map, storefronts, decorative vehicles, camera anchors, and map.
- `pnpm build` and `git diff --check`: passed. Browser gameplay: not verified because the user stopped browser testing.
- Commit: `d8a2596bd672fbd66c199ae081a8c13843561352` (pushed to `main`).

### Direction change — GTA-style free roam

- The user requested that weapons, killing, crime, wanted levels, police pursuits, and arrests remain part of Manhattan Drive. The earlier B3 removal (`f089fec9ac98209484030c614b8ecc49ff44ce1b`) and C1/C2/C3a removals (`7b395e6e1df51ad5dcecaef19c83bce0a6efa391`, `3939706f0a0064efab06ec93f4b5c13bbb226a57`, `d0a735e95b82b59742b9607eb8854d4b9d51f063`) are superseded.
- Restored those systems from the last committed free-roam version. The mission-free title/roam lifecycle and Stage 1A pedestrian and traffic defaults remain in place.
- `pnpm build` and `git diff --cached --check`: passed. Browser and visual gameplay tests were not run at the user's request.
- Restoration commit: `e7721e9363201e1bb3a9f594b273b21334b3dd10` (pushed to `main`).

## Visual clarity and weather

### V1 — Rain-only road wetness

- Clear-weather time-of-day presets now leave ground dry. The planar road-reflection pass runs only while the ground is wet, including the brief drying period after rain.
- `pnpm build` and `git diff --check`: passed. Browser gameplay test deferred at the user's explicit request to finish coding first.
- Commit: `a1f0595` (pushed to `main`).

### V2 — Clear low-quality output

- Low quality now keeps the requested output pixel ratio and uses the existing temporal upscaler to shade the scene at 70% resolution. Distance blur and film grain are off by default; URL overrides still work.
- Browser gameplay test deferred at the user's explicit request to finish coding first.
- `pnpm build` and `git diff --check`: passed. Browser gameplay and runtime FPS were not measured at the user's request.
- Commit: `41544ab` (pushed to `main`).

### V3 — Smoother ground surfaces

- Reduced fine normal-map detail on asphalt, road paint, and sidewalks so nearby surfaces read as solid rather than grainy. Kept the existing scanned color textures and rain-only wetness response.
- `pnpm build`: passed; `git diff --check`: passed.
- Browser gameplay and runtime FPS measurement deferred at the user's explicit request to finish coding first.
- Commit: `f7bbb49` (pushed to `main`).

### V4 — Default laptop settings

- Normal gameplay now defaults to `q=low` and `pr=0.75` when those URL parameters are absent. Explicit URL values still override both defaults; screenshot and showcase test modes keep their existing defaults.
- `pnpm build` and `git diff --check`: passed.
- Browser gameplay and runtime FPS measurement remain deferred at the user's request.
- Commit: `34335a2` (pushed to `main`).

### V5 — Cleaner dry surfaces and distance view

- Confirmed the gritty look is built into the material shader: close-range procedural speckle, scanned pavement color noise, dark stains and gum, plus a separate distance haze. Film grain is already off by default.
- Reduced artificial close-range speckle on walls, reduced scan color contrast and fine AO shading on asphalt/sidewalks, and softened dry pavement stains while retaining road cracks, rain wetness and reflections. Reduced the default distance haze; `?haze=` still overrides it.
- `pnpm build` and `git diff --check`: passed. Browser appearance and laptop FPS remain unverified because the user requested testing later.

### V6 — 1x output for low quality (sharpness without a scene cost)

- Cause of the blurry, grainy picture: gameplay defaulted to `pr=0.75` with `q=low`, so the scene was shaded at `0.75 × 0.7 = 0.525` of the window, rebuilt to a 0.75 canvas, and then stretched again by the browser to 1x (2.67x on a 2x display). That second resample added blur without adding a single shaded pixel, and the sharpen passes turned the undersampled detail into grain.
- Gameplay now presents at 1x: the canvas matches the window, so the browser does not stretch it. The low tier shades the scene at 0.525 through the existing temporal upscaler (`TIERS.low.scale` 0.7 to 0.525), which keeps the expensive scene pass at the same cost as before; only the presentation passes (upscaler history, bloom, combine, final) run at the larger size. `?pr=` and `?upratio=` still override, and key P still cycles resolution.
- Verified in headless Chrome (SwiftShader, 1280x720) at device pixel ratios 1 and 2. Canvas went from 960x540 to 1280x720; the shaded scene stayed at 671x377 to 672x378, so the scene cost is unchanged. Reported `gpuMs` moved 16.1 to 18.1 at ratio 2, which is the larger presentation chain. Screenshots at both ratios show sharper billboard lettering, road signs and window grids than the previous default.
- `pnpm build`: passed.
- Not measured: real-laptop frame rate. The headless renderer is software (SwiftShader) and does not represent a GPU. Confirm with the in-game frame rate counter; `?upratio=0.6` is the next step up in sharpness and `?pr=0.75` restores the previous presentation if it is too slow.
- Commit: `24da6f4` (pushed to `main`).

### V7 — Texture detail with temporal upscaling

- Stock color, emissive, normal, roughness, and metalness maps now select mip levels for the presented pixel size at the default low quality setting. Retro character and billboard atlases use the renderer's current upscaling ratio and follow pause-menu changes. `?mipbias=0` and `?bbbias=` remain tuning controls.
- `pnpm build` and `git diff --check`: passed. Relevant Three.js shader chunk substitutions and shared ratio wiring were checked against the installed version.
- Browser and visual gameplay tests were omitted at the user's explicit request. Appearance and frame rate remain unverified.
- Commit: `2fa5ec2` (pushed to `main`).

### V8 — Clearer low-quality gameplay

- After reviewing an actual 1920×1080 low-quality gameplay screenshot, increased the default low-tier internal render ratio from 0.525 to 0.6 and reduced the temporal output sharpen from 1.0 to 0.6. URL overrides remain available.
- `pnpm build` and `git diff --check`: passed. Headless Chrome captured the player scene without console errors at 1280×720: the scene buffer grew from 672×378 to 768×432. Visual inspection showed less gritty road and sign edges, with a modest clarity gain. A 0.62 trial added more cost for little extra visible improvement and was not chosen.
- SwiftShader reported GPU time of 35.88 ms before and 47.2 ms after. It is software rendering, so these numbers do not predict laptop FPS. The user's current 32 FPS reading may decrease; real-device FPS remains unverified.
- Commit: `a7de99d` (pushed to `main`).

## Reference-view graphics (after V8)

Measured before these changes on the user's laptop, low quality at 1920×1080, standing at W 42nd St at night: clear 27–28 FPS (1% low 24); rain with the normal planar mirror 21 FPS (1% low 19); mirror disabled 27 FPS with a flat-looking wet road; mirror resolution halved 22 FPS. These are pre-change measurements, not results of these checkpoints. The target is at least 30 FPS with clearer buildings, player, lighting, and wet reflections; it has not been measured after these changes.

### G1 — Low-quality light-source reflections

- Low quality now renders tagged lit window and storefront surfaces, signs, billboards, street and traffic lamps, and vehicle lamps into the existing planar target. Source meshes beyond 180 m plus their bounds are culled. Building structure, road meshes, pedestrians, and vehicle bodies remain out of this pass. Medium and higher retain the full-scene pass; `?planar=0` remains available.
- Kept the mirror camera, projection, wetness breakup, ripple response, and road sampling. Low quality uses a black reflection background, a narrower wet-light streak, and a lower highlight ceiling so asphalt remains dark and billboard colors do not spread as broadly.
- `pnpm build` and `git diff --check`: passed. Browser, visual, gameplay, and FPS tests were omitted at the user's explicit request; reflection appearance and the 30 FPS target are unverified.
- Commit: `29542ad` (pushed to `main`).

### G2 — Nearby building rooms and storefront glass

- Existing near-facade office windows now vary shorter lit-room runs, show desk and partition silhouettes, and have more legible glazing bars. Distant building LOD remains on its existing path.
- Existing shop interiors show warmer back walls behind glass; the glass reflection overlay is weaker so room detail reads more clearly. The Port Authority landmark's existing window atlas now has varied occupied rooms and stronger mullions; its lit window and sign surfaces are included in the low-quality mirror.
- No new citywide geometry, large textures, or shadow-casting lights were added. Billboard artwork and street layout were preserved.
- `pnpm build` and `git diff --check`: passed. Browser, visual, gameplay, and FPS tests were omitted at the user's explicit request; appearance and performance remain unverified.
- Commit: `dcc0002` (pushed to `main`).

### G3 — Kofi's night materials

- Kept the existing high-detail model, textures, animations, and LODs. Kofi's skin now keeps more of its natural color under colored light, with a modest fill and specular lift; the shirt, denim, and shoes receive a modest ambient lift and clearer normal-map folds. The clothing texture maps are unchanged.
- `pnpm build` and `git diff --check`: passed. Browser, visual, gameplay, and FPS tests were omitted at the user's explicit request; Kofi's night appearance and the 30 FPS target remain unverified.
- Commit: `7b1747a` (pushed to `main`).

### G4 — Kofi asset detail and nearby facade depth

- Added skinned seam and stitching geometry to Kofi's shirt, jeans, and shoe toe, plus shallow cloth folds, a fuller hair shell, and restrained cheek and nose relief. The original model, texture maps, skeleton, animation, and three LOD levels remain in use; added stitching is limited to the nearest LOD.
- Added projecting and varied upper-floor sashes, occasional divided panes, deeper curtain-wall mullions and transoms, and more distinct office furnishings in the existing window-card shader. Nearby shopfronts now have deeper glazing reveals, display shelves, warm interior ceiling strips, and stronger recessed entrance details. These use the existing building batches and are limited to core near-detail buildings; distant LODs, billboard artwork, and street layout remain unchanged. No new shadow-casting lights or large textures were added.
- The laptop measurements before the G1–G4 changes remain: clear 27–28 FPS (1% low 24), rain with normal mirror 21 FPS (1% low 19), mirror disabled 27 FPS, mirror resolution halved 22 FPS, at low quality, 1920×1080, W 42nd St at night. No post-change FPS measurement exists.
- `pnpm build` and `git diff --check`: passed. Browser, visual gameplay, and FPS tests were omitted at the user's request. The Photo 2 appearance and approximately 30 FPS goal require user-run verification; neither is claimed as achieved.
- Commit: `58e63ad` (pushed to `main`).

### G5 — Dry-weather landmark facades and occupied streets

- After the user prioritized buildings and dry-weather city detail over Kofi and rain, stopped the pending character correction. G4's already shipped player changes remain, but this checkpoint changes no character or wet-weather code.
- Reworked the 512×384 procedural landmark window atlas used by office, terminal, and hotel facades in the W 42nd St reference view. Occupied rooms now have larger warm or cool ceiling light and furniture silhouettes; the office facade has projecting floor framing. The McGraw-Hill tower gains selectively lit windows batched into its existing facade. Port Authority street-facing shops now use warm room panes, with one atlas room per storefront pane instead of squeezing the entire 8×4 atlas into each pane. Night emissive levels were increased for these window surfaces.
- Existing billboard artwork, city layout, distant building LODs, and shadow-casting lights remain unchanged. No large texture or new full-scene render pass was added.
- `pnpm build` and `git diff --check`: passed. Browser, visual gameplay, and FPS tests remain omitted at the user's request. The supplied Photo 2 guided the changes, but the rendered result and 30 FPS goal are not verified.
- Commit: `cf06103` (pushed to `main`).

### G6 — Restore Kofi and clarify the dry-night city

- After user feedback that Kofi looked worse, restored `hero.js` and `hero_mat.js` exactly to the pre-G4 G3 state and removed G4's added `hero_detail.js`. G4's building work remains. No other character, gameplay, or animation code changed.
- Reduced the Times Square night sky gain and distance haze so the clear-weather skyline is darker blue and less veiled. Increased existing procedural and distant city window illumination without adding lights or changing render resolution, sharpening, grain, upscaling, or frame pacing.
- Added a sparse set of visibly occupied rooms with projecting metal sashes to the first office stories of the existing landmark facade batch, and increased those landmarks' night window emissive level. No street layout, billboard artwork, or wet-weather rendering code changed. The shared night sky and fog settings also affect rainy nights.
- The user's reported G5 result was still too similar to the reference baseline; this G6 result has not been visually or FPS tested. The original 1920×1080 low-quality W 42nd St measurements remain pre-change data, not a G6 result.
- `pnpm build` and `git diff --check`: passed. Browser, visual gameplay, and FPS tests remain omitted at the user's request.
- Commit: `8c8fcf3` (pushed to `main`).

### G7 — Citywide dry-night facade contrast

- Reviewed the graphics approaches in `BrandeisPatrick/web-engine` and `mrdoob/slop-newyork` for readable building detail at street distance. Kept this game's renderer and existing assets; no mission or gameplay systems were changed.
- Across the map, procedural near-building glass is darker at night, and occupied rooms have stronger ceiling fixtures and less flat wall fill. The existing distant skyline shader now dims unoccupied glass through a time-of-day uniform, retaining its simple instanced LOD and existing room lighting.
- At W 42nd St, the existing landmark window atlas uses darker office and tower glass while keeping warm and cool occupied rooms. More of the McGraw-Hill tower's existing batched window slots are lit. No new texture, shadow-casting light, render pass, or internal resolution increase was added. Kofi and wet-weather code were not changed.
- The recorded 1920×1080 low-quality baseline at W 42nd St remains pre-change: clear 27–28 FPS (1% low 24), rain with normal planar mirror 21 FPS (1% low 19), mirror disabled 27 FPS, mirror resolution halved 22 FPS. There is no post-change laptop FPS measurement; 30 FPS is not claimed.
- `pnpm build` and `git diff --check`: passed. After the user asked to stop testing and get to coding, browser, visual, and FPS checks of the final change were omitted. Its final appearance and frame rate remain unverified.
- Commit: `dbf7431` (pushed to `main`).

### Remaining

- User-run visual and FPS validation across Times Square remains. The low-quality mirror intentionally omits nonluminous facades and car bodies, so broad reflected silhouettes present on medium and higher tiers will not appear on low.

## Graphics overhaul (G8–G18)

### G8 — Reversible graphics configuration

- Resolved `?igfx=0` or `?igfx=1` once at boot in the existing game context. The default is improved; subsequent visual tuning will use this setting. The toggle changes no gameplay or quality tier settings.
- Baseline and checkpoint `pnpm build` passed; static checks passed. Browser, visual, gameplay and FPS testing omitted at the user's request. WebGL shader compilation and laptop performance remain unverified.
- Commit: `009c3af` (pushed to `main`).

### G9 — Post-processing work and allocations

- Disabled grain skips its hash calculations. Transient compositing uses one hardware-filtered read instead of four; bloom upsampling uses four phase-aware filtered reads instead of nine. A CPU comparison across fractional positions, edge clamping and odd/even target sizes matched the former tent filter within floating-point error.
- AO and rays targets stay at placeholder size when unavailable. The SMAA output is not created when SMAA is disabled, bloom targets stay small when bloom is disabled, the unused fourth bloom upsample target was removed, and the transient output grows only when effects are drawn. Render-target changes do not add full-screen draws or alter the Low resolution.
- `pnpm build`, `node --check`, and `git diff --check`: passed. Browser, visual, gameplay and FPS tests omitted at the user's request; WebGL shader compilation and laptop performance remain unverified.
- Commit: `d98832a` (pushed to `main`).

### G10 — Temporal reconstruction and image clarity

- Improved mode compares the unjittered camera matrix and projection at full precision, resets stillness/history for significant viewpoint or lens cuts, keeps a small live contribution while stationary, and reuses existing neighborhood samples for restrained motion detail. The original temporal parameters, jitter, mip compensation, and native TAA path remain.
- Improved Low upscaling bypasses the three SMAA draws by default. `?smaa=1` restores the chain and uses 0.68 output sharpness; `?smaa=0` disables it. Native output and other quality tiers retain their behavior. `?sharp=` and `?upsharp=` remain authoritative.
- `pnpm build`, `node --check`, and `git diff --check`: passed. Browser, visual, gameplay and FPS tests omitted at the user's request; shader compilation and appearance during movement remain unverified.
- Commit: `ba8239d` (pushed to `main`).

### G11 — Street and masonry materials

- Improved mode restores a restrained amount of close-range scanned asphalt and sidewalk color, keeps distant smoothing, uses existing asphalt AO for nearby aggregate contrast, and raises intact road-paint coverage while preserving wear masks. Select authored masonry AO maps slightly darken nearby recesses. Replaced a reversed smoothstep in the shared relief fade with its defined equivalent.
- No texture samples, texture sets, geometry, light sources or rendering passes were added. Material shader variants use distinct defines and program cache keys.
- `pnpm build`, `node --check`, and `git diff --check`: passed. Browser, visual, gameplay and FPS tests omitted at the user's request; shader compilation and real-device performance remain unverified.
- Commit: `49bd31a` (pushed to `main`).

### G12 — Building and storefront depth

- Nearby window cards retain glass, blinds and bars while skipping ray-box room calculations for unlit panes. Derivatives are evaluated outside the lit branch, and the ceiling-light falloff uses a defined smoothstep. Nearby and distant rooms use the existing upscaler ratio to retain selected fine detail; distant average-emission blending and silhouettes retain their original footprint.
- Existing colored shop-interior batches have stronger shelf, floor and entrance-return shading while lamp boxes retain their prior values. The existing 512×384 Port Authority atlas gains frame, corner and furniture contact shading at creation without changing room selection or adding a texture.
- No new meshes, lights, full-screen passes, building ranges or atlas dimensions. Uncolored exterior recesses and awnings keep their current material and geometric shading to avoid citywide color buffers. `pnpm build`, `node --check`, and `git diff --check`: passed. Browser, visual, gameplay and FPS tests omitted; shader compilation and laptop performance remain unverified.
- Commit: `c496e74` (pushed to `main`).

### G13 — Billboard readability and uniform repair

- Repaired the inline JavaScript comment that swallowed the `uKill`, `uDigits` and `uTake` uniform assignments. Improved mode reduces the far-sign prefilter multiplier from `1 + bbFar` to `1 + 0.75 × bbFar`; ticker stabilization keeps its prior threshold. Existing artwork, light spill, bloom and LED behavior remain.
- `pnpm build`, `node --check`, and `git diff --check`: passed. Browser, visual, gameplay and FPS tests omitted; WebGL compilation and appearance remain unverified.
- Commit: `8752fa3` (pushed to `main`).

### G14 — Times Square light and color tuning

- Improved mode applies the specified midday, sunset and night post values to the Times Square profile used by the full city. The original sun, sky, environment, fog, light pools, tone vectors and downtown profile remain. At full night rain, bloom is 0.322 and its threshold is 1.575 through the existing weather blend.
- Explicit URL post overrides still take priority. A static preset comparison confirmed improved Times Square, baseline Times Square and downtown remain separate. `pnpm build`, `node --check`, and `git diff --check`: passed. Browser, visual, gameplay and FPS tests omitted; appearance and shader compilation remain unverified.
- Commit: `7aa1c2b` (pushed to `main`).

### G15 — Vehicle surface realism

- Improved paint, glass, tint and clear-lens shaders use the existing live ground wetness uniform. Dry weather exits the droplet shader before noise evaluation; nearby bead coverage and normal offsets fade with wetness. Bead calculations stop at their existing distance bands, while broad water distortion still fades through 30 metres. Object-space mapping and the shared reflection probe are unchanged.
- High-frequency paint flakes are evaluated only within 5 metres when the material has flake, with a smaller normal offset. The built and optional Meshy vehicle material paths share the wetness binding; `?igfx=0` retains the original surface behavior.
- `pnpm build`, `node --check`, and `git diff --check`: passed. Browser, visual, gameplay and FPS tests omitted at the user's request; WebGL shader compilation and appearance remain unverified.
- Commit: `3bf0bf5` (pushed to `main`).

### G16 — Character and pedestrian materials

- The active Kofi hero keeps his geometry, textures, skin lighting, hair, eyes and animation. Improved mode reduces skin normal strength from 1.25 to 1.15 and non-leather clothing fill from 1.12 to 1.05; leather and the baseline mode retain their previous settings.
- Blender-built `pedN` materials alone use 0.83 roughness, 0.12 specular multiplier and 0.62 direct-light saturation. The far crowd, props, first-person arms, procedural fallbacks and other characters retain the retro defaults. Material and geometry caches and all distance limits are unchanged.
- `pnpm build`, `node --check`, `git diff --check`, and static material assertions passed. Browser, visual, gameplay and FPS tests omitted at the user's request; the remaining low-poly pedestrian geometry is a separate asset-production limitation.
- Commit: `6b6e62d` (pushed to `main`).

### G17 — Existing foliage depth

- Improved mode adds restrained height and warm/cool variation to the existing tree foliage vertex colors, preserving the crown AO, late-autumn palette, geometry and random sequence. No leaf cards, branches, textures, material variants or draw calls were added.
- Benches, bins, planters, poles, cabinets and bollards mostly use shared uncolored materials; cabinet and bin surfaces already use atlas grime near their bases. Adding per-vertex color to those batches would increase geometry memory, so their existing grounding remains. This is a remaining visual limitation.
- `pnpm build`, `node --check`, `git diff --check`, and deterministic tree geometry/tint checks passed. Browser, visual, gameplay and FPS tests omitted at the user's request.
- Commit: `738b36a` (pushed to `main`).

### G18 — Static integration and performance review

- Source review confirmed Low still shades at 0.6 scale, presents at default 1× canvas pixel ratio, uses no MSAA, and retains its light pools, shadow cascades, single shared 256-face vehicle probe, building ranges, vehicle and pedestrian distances, populations and simulation code. The on-foot, first-person, third-person, driving, interior, camera, time-of-day, weather, pause, portrait, debug, screenshot, resolution, upscaler and quality-tier paths remain in the source; their runtime behavior was not tested.
- Modified shader uniforms, varyings, preprocessor paths and cache keys were inspected. Stock shader injection markers were checked against the installed Three.js shader library. The new calculations use existing texture bindings and color spaces; derivatives in the window shader remain outside the lighting branch. No new zero-length normalization, divide-by-zero path or reversed smoothstep was found in the modified code. WebGL compilation was not performed.
- Structural accounting versus the pre-G8 code: default Low omits three SMAA full-screen draws; no full-screen effect, scene render, light, shadow map or reflection capture was added. Transient compositing reads one filtered texel instead of four; each of three bloom upsample passes reads four low texels instead of nine. TSR motion detail reuses existing neighborhood reads, and asphalt and masonry changes reuse existing material samples. Dry vehicles skip droplet noise; unlit windows skip room ray calculations.
- One unused bloom target was removed; disabled AO, rays and SMAA targets remain at placeholder size, while the transient output grows only when used. No texture set, texture size, geometry, vertex attribute count, or foliage card count increased. The new wetness and detail uniforms reuse live values. Potential costs are additional TSR arithmetic, selected near-material math and one-time foliage vertex-color generation. These are structural observations, not measured GPU timings or FPS results.
- `pnpm build`, `node --check` for modified JavaScript, and `git diff --check` passed. Browser, visual, gameplay and FPS testing omitted at the user's request. Appearance, shader compilation on a GPU and laptop performance remain unverified.

## Missions restored

### M1 — First playable mission

- Added Midtown Circuit as an optional free-roam mission. The pause menu starts or replays it; objectives and an amber radar marker guide a two-stop driving route. Free-roam combat, wanted levels, police, and arrests remain active.
- Clean `main` checkout and baseline production build confirmed before editing. `pnpm build` and `git diff --check` passed after editing.
- Browser test on `times_square_only` with placeholder art: started the mission from Settings, entered a car, saw the objective advance and the destination marker appear. A Node state-transition check passed completion, replay, and arrest failure. The full driving route was not completed in the browser.
- Commit: `42ca7f5` (pushed to `main`).

### M2 — Second mission

- Added Heat Run: enter a car, drive to the marked 8th Avenue/46th Street point with two wanted stars, then lose the police. The pause menu also offers Abandon mission while a job is active.
- `pnpm build` and `git diff --check`: passed. A Node state-transition check passed wanted activation, completion, abandonment, and failure after arrest.
- Browser test on `times_square_only` with placeholder art: started Heat Run from Settings, entered a car, saw two wanted stars and the route marker, then abandoned the mission and returned to free roam. The full route and escape were not completed in the browser. The user then stopped further browser testing; the default-city browser check was not completed.
- Commit: `49ec4ce` (pushed to `main`).
