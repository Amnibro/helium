# Helium Forge

Gala and Azure share the original Figura face, swept hairline, low mahogany ponytail and matching tie. The red skirt has a woven border. Both outfits adjust the arm swing for clearance. Use `./Muse kit Muse.json output --web` for smaller browser models with fewer hair strands. Keep the full models for sculpting.

Build levels, animate the cast, test your game with **F5** and choose **Export** for a desktop game or a web page. **Esc** restores your scene after play. The editor and standalone player use the same scene file.

## Character motion

Open [Sunbell Downs](Sunbell.forge), press **F5** and use **F4** to see the stride from the side. Change the lead with **1**, **2** or **3**. Compatible cast rigs use the Courier's idle, walk, run and pivots from Sunward Crossing. Movement advances the feet by distance. Each actor keeps its own phase. Select the character and choose **Character → Gait** to switch between `sunward` and `classic`. Add `gait:classic` to a model to use the procedural gait. Remove it or set `gait:sunward` to restore the default. Other skeletons keep their procedural motion. Explicit clip bindings and keyed poses take priority.

The editor embeds [the motion data](../../lib/edit/kits/sunward.bin). To regenerate it with the original Sunward Crossing project, compile [sunpack.gold](sunpack.gold) and run `sunpack /path/to/Sunward/game/art/sunward/courier.glb hc/lib/edit/kits/sunward.bin` from the Helium root. The packer checks clip durations and extracts only the pelvis offsets and 52 local joint rotations at the authored 30 Hz. Recompile the editor and player after changing the bank.

## Gala

Open [Gala](Gala.forge) for red satin and floral lace or [Azure](Azure.forge) for the white bodice and blue skirt. Both have the original Figura Muse face, eyes, lashes, brows and low mahogany ponytail. They use the Sunward Crossing skeleton and its seven clips. Press **F5** to play a sample. In Wayfinder, **F4** cycles through full length, portrait, profile and chase views.

- The Courier’s native `idle`, `walk` and `run` clips blend by speed. On a character model use `anim:idle walk:walk pace:1.34 run:run dash:4.1` to set the clips and their authored speeds in meters per second. The walk and run share a stride phase.
- Gravity and a light breeze act on the ponytail and eight skirt panels even at rest. The red gown wraps around both legs. The blue skirt keeps its open front. Forge settles the pose before the first draw and after a teleport. The head anchors the hair and the waist anchors the skirt. Pausing preserves the current pose. Previously saved scenes using `gala.glb` retain the Figura gown and its separate rig.
- Press **F4** for the side view and release **W** mid-stride. For a repeatable run, two turns and a stop, use `FORGE_FAST=3 FORGE_HEIGHT=1080 FORGE_CAST=3 FORGE_TURNS=1 FORGE_TRIAL=317 FORGE_PACED=1 FORGE_SHOT=Gala.png ./Wayfinder Gala.forge`. The test waits for GPU completion every frame. Add `FORGE_QUEUE=1` for the player’s one-frame overlap. The final frame drains the queue.
- On Linux with multiple distinct Radeon GPUs, Forge checks load and available video memory before opening the editor or the Native 60 player. It can select the less busy GPU through Mesa. Set `FORGE_GPU=default` to skip automatic selection. Explicit `DRI_PRIME` and `MESA_VK_DEVICE_SELECT` settings take priority.
- To rebuild the legacy Figura gown, compile [galabake.gold](galabake.gold) with the Figura library at `343c5155`. Copy Forge’s `lib/edit/courier.amni`, `lib/edit/sunward.amni` and `lib/edit/kits/sunward.bin` into the matching folders in a temporary copy of the Figura library. From an empty output folder, run `galabake <absolute path to tools/figura/data>` with the matching Figura inputs. Compile [galapack.gold](galapack.gold) with Forge and system zlib, then run `galapack <output folder> kit/gala.glb` from the editor folder.

### Character creator

Open **Creator** in the Forge toolbar or press **F3** in the editor, Gala or Azure. In a new level use **Views → Place Muse in red** or **Place Muse in blue**. Sunward has **Character creator** on the title and pause menus. F3 also works during a journey.

- In **Sculpt**, hover over the face to identify any of 22 features. Drag the feature itself. Start a drag with **Ctrl** for fine adjustments or **Shift** to change depth. In profile, horizontal drags change depth automatically. Drag the background to rotate. Scroll or use **+** and **−** to zoom.
- Tune 50 facial controls across 12 regions. **Both** mirrors edits. Choose **Left** or **Right** to adjust paired features independently. When symmetry is off, a direct grab selects the side you touch. **Reset** clears the selected group.
- In **Hair**, try 18 styles and select a color. In **Eyes**, choose a replacement iris to adjust iris and pupil size. **Original** restores the textured Figura eyes.
- In **Eyes**, choose **Natural**, **Smile**, **Focus** or **Surprise** to preview an expression. Try **Blink**, choose **Follow** and move the pointer around the face, or **Pause** to inspect a look. These controls are for preview. Saving preserves the underlying sculpt. In the game, Muse blinks, shifts her gaze and breathes harder as she runs. Her ponytail responds to turns, speed changes and gravity.
- Open **Run** to see your current look in motion. Switch between **Gala / Red** and **Azure / Blue** at the same point in the stride. Pause, drag the stride bar, toggle slow motion or choose **Stand** or **Walk**. Switching outfits here changes the preview. The scene keeps its own costume.
- Hold **Space** or **Hold original** to compare. Use **Ctrl+Z**, **Ctrl+Y** or **Reset all**. **Escape** discards changes. **Save look** writes the shared preset and returns to the scene.

On Linux the preset lives at `$XDG_DATA_HOME/Amniscient/Helium-Forge/Muse.json` with `~/.local/share` as the usual data directory. To keep multiple characters, set `FORGE_LOOK` to the desired JSON path in an existing writable directory before launching. Each app reads that preset as it loads Muse. To share across devices, copy the file. The creator keeps the kit assets intact. Try `FORGE_LOOK="$PWD/Braids.json" ./Wayfinder Azure.forge` from the extracted folder for twin braids and asymmetric brows. Press **F3** and choose **Run**.

### Rebuild Muse

Run `./Muse kit Muse.json output` from the extracted Linux folder with an existing output directory. The tool writes `satin.glb` and `azure.glb` there. Existing files with those names are replaced. Put a model beside its matching scene and reopen the scene to use it.

The default [Muse.json](Muse.json) restores the original Figura head. Pass a saved creator preset in its place to bake both outfits. Keep `source` set to `Figura Muse`. Sculpt values range from −1 to 1. The `style`, `dye` and `iris` indexes start at zero. Styles run through 17. An optional `right_` key overrides a paired feature on the right. Older presets mirror each paired value. A customized export is marked as baked so loading it beside a scene preserves its look without applying the shared preset twice. Keep a clean kit for editing.

The exporter checks the original `kit/figura.bin` before it writes anything. It rebuilds each surface from those coordinates and normals on every run. Clothing, materials, joint weights and motions come from the matching wardrobe templates. The standalone Muse kit supplies `.fit` templates with the identity geometry cleared. The full editor can use the playable `.glb` files as templates. Neither path reads the Courier face.

Compile [muse.gold](muse.gold) with Forge for the standalone tool. To prepare standalone wardrobe templates from a working kit run `./Muse kit --patterns output`. Include `figura.bin` with those two templates.

To rebuild the source, follow the legacy instructions through galabake and append `bind` after the Figura data path. Compile [satin.gold](satin.gold) against Sunward’s `studio/cast/fig/hc/lib` at revision `1e1b7a1`. In the editor folder run `satin <studio/cast/fig/tools/figura/data> kit/courier.glb kit/gala.glb <neutral folder> <neutral folder>/satin.glb gala` and repeat with `azure.glb azure` as the final file and mode. The Gala pass also writes `figura.bin` into the neutral folder. Use that folder as Muse's first argument. Run [muse_test.gold](../../test/edit/muse_test.gold) on the assembled kit to compare both models to the original Figura data and check heel clearance through a stride.

An optional agent connection lets you edit the current scene with text commands.

![An island camp built with ten lines of text](docs/camp.jpg)

## Start

```bash
hc hc/apps/editor/editor.amni
```

## Project library

Launch without a scene path for the library. Click the Forge logo or press **Ctrl+O** from the editor. **New** opens Templates. **Ctrl+B** opens the current project's Content Browser.

- **Samples** contains twenty-four playable scenes. Choose Kestrel Reach for a shoreline run, Sunbell Downs for a valley race, Glassroot Deep for a crystal cave or Clockwork Sky to rack focus between moving planets, Crossing to attach footsteps to moving platforms, Ascent to plant feet on stairs, Vault to edit a jump, Relay to transfer a robot's motion, Slipstream to mix pilot animations, Encore to connect animation states, Echo Lake to mix spatial sounds, Citadel to plan patrols, Cascade to test collisions, Golden Crossing to work on a bridge in Model or Reactor to edit Logic. Change the workspace to Level to start with the whole scene. Use **Play preview** on the image to try a scene without writing a new project. Stop or press Escape to return. Preview disables save slots and pauses agent edits.
- **Templates** includes fourteen starting points. Change the theme and numeric settings. **Add another level** queues the current template. Select the next template and choose **Create all levels** to link them. The preview plays the current selection. The thumbnail shows the default settings.
- **Create project** writes an independent folder with `scene.forge`. **Create and play** starts the game immediately. New projects default to `~/Helium Forge`. Set `FORGE_PROJECTS` to an absolute folder to choose another location. Pick a unique name with letters, digits, dashes, underscores or internal spaces.
- **Projects** lists recent files and project folders. Filter by title or path. Pin a title for quick access. **Open from disk** accepts a scene path or a project directory with `scene.forge`. You can also drop a scene into the library. Saving in the single Level viewport refreshes the project image.
- For a local suggestion, enter `wire a reactor circuit` or `race in the snow for 5 laps`. **Suggest project** selects a sample or template for review. The read-only agent command `projectidea` uses the same on-device classifier. No remote model call is required.

### Run the Sunpost trails

Open [Silk](Silk.forge) in Samples and press **F5** or run `./Wayfinder Silk.forge`. The camera follows Muse through the Sunbell meadow. Use **F4** during play to cycle between her face, stride, feet and chase camera. In Wayfinder, press **F9** for an unobstructed view. Use `FORGE_CAST=0` to start in chase view and `FORGE_TURN=-27` to turn the face camera by 27 degrees.

- Muse wears her high collar with a fitted bodice and a flared running skirt. Press **1** to return to her after switching runners. Add her to another scene with `+ person Muse cast:muse`.
- The face uses a portrait texture, separate eye surfaces, lash geometry, a split lip seam and a shaded mouth interior.
- Muse’s waves follow 297 groups of 17 guides. Each group follows a single curve around the collar and bodice. On compute-capable devices the close camera keeps the skinned layer under the simulated strands and lights them with a soft fill light tinted by the sky. The default uses every fourth guide in front and every twelfth at the back. Set `FORGE_FIBERS=0` for skinned hair, `FORGE_FIBERS=4` for every other guide or `FORGE_FIBERS=11` for all 5,049 guides. Higher settings increase GPU time.
- To regenerate the inputs, build [silkpack.gold](silkpack.gold) with Gold and compile its Helium output with Figura's `figura.body` and `figura.mesh` modules on the library path. Run `silkpack <studio> <portrait> <kit>` with the Atelier folder containing `body.bin` and `fit.dat` and the Muse folder containing `Muse.glb` and `Muse.hair`. The kit already contains the runtime files.

Open [Kestrel Reach](Kestrel.forge), [Sunbell Downs](Sunbell.forge) or [Glassroot Deep](Glassroot.forge) and press **F5**. You can also search Samples for `tropical coast`, `sunbell meadow` or `crystal cave`. Each course has four sunstones. Follow the radar and pass through a stone to collect it. **Enter** restarts after a win.

- Move with **WASD**, look with the mouse, hold **Shift** to sprint and press **Space** to jump. Press **1**, **2** or **3** on the ground to lead as Saffron, Fen or Bram. The underline on the roster follows the active runner.
- In the standalone player **F9** toggles the HUD. Dialogue and results still appear. Set `FORGE_CLEAN=1` for the same view in a capture. The Linux Wayfinder player starts in a 1920 × 1080 window. Use `FORGE_HEIGHT` to change its initial height.
- Press **F4** in Wayfinder to cycle through chase, face, stride and shoe views. Use `FORGE_CAST=1`, `2` or `3` to open directly on the corresponding detail view. These close cameras follow the active runner. Scenery can obstruct them when the runner leaves the trail.
- **F7** toggles Native 60. Wayfinder starts in Native max unless an export profile or environment override selects a different mode. It targets 60 frames per second at the current drawable size and lets the CPU prepare one frame while the GPU finishes the previous one. It keeps the scene at native resolution, prioritizes skinned characters, metals and water for full shading, traces screen-space reflections, reduces fog and shadow sampling and disables screen-space bounce light. On desktop with texture streaming off and no upload cap, Native 60 also prepares the placed materials and alternate foliage meshes during level loading. Larger levels can take longer to start and use more texture memory. The target depends on the scene and hardware. Use `FORGE_FAST=0` to start in Standard mode.
- Press **F8** for Sprint mode. It caps the 3D view at 700,000 pixels. On desktop at quality 2 it also reduces shadow cascades and sample counts for shadows, fog, ambient occlusion and focus blur. Start here with `FORGE_HEIGHT=1080 FORGE_FAST=2 ./Wayfinder`.
- Press **F10** for Performance mode. It caps the 3D view at the pixel count of 1280 × 720. Start here with `FORGE_FAST=1 ./Wayfinder Glassroot.forge`. Both modes cap quality at 2 and keep reflections, focus and the full-resolution HUD. They disable screen-space bounce light. Press the active key again to restore Standard quality. Custom `HELIUM_GFX_TUNE` settings take precedence.
- Each companion uses `wing:side,back,speed` in the leader's facing direction. The first two values are lateral and trailing offsets in meters. A negative trailing value puts the companion ahead. The optional last value is the maximum catch-up speed in meters per second. The previous leader curves around the new leader during a handoff. Nearby runners leave each other space. Use these companions on open ground. They sample floor height and can cross walls or steep ledges.
- Give each runner a unique name. Bind an action such as `key.2:lead=Fen` to hand control to a nearby companion. Test `Fen.leader==1` to show the selected runner. The follow camera accepts `framing:height,pitch,fov` with target height as a fraction of the character, initial pitch in radians and optional vertical field of view in degrees.
- Parent a `build:satchel ghost` to a cast member to mount it between the shoulders. The climber rig also accepts `build:ponytail ghost` on the head and `build:outsole ghost fitting:Left` or `fitting:Right` on the shoes. Three chains of seven links track the head in world space. Their motion drives the ponytail skin and loose locks. The solver limits penetration near the head and shoulders. Extreme turns or unfamiliar costumes can cause clipping. Use the child transform to fit other rigs.
- The run uses 88 samples from [CMU subject 09, trial 01](https://mocap.cs.cmu.edu/search.php?subjectnumber=9) with separate left and right tracks. At 11.4 mph (5.1 m/s) a stride takes about 0.74 seconds. Two-bone inverse kinematics holds the loaded ankle. During recovery the thigh and knee follow separate measured angles for each side. The arm and torso tracks interpolate between recorded poses. Authored contacts still use the Rig workspace. Pivots, slopes and moving surfaces can introduce slip.
- To regenerate the run, build [stridepack.gold](stridepack.gold) with Gold and compile the resulting Helium file. In an empty directory run the executable with [09_01.bvh](https://github.com/una-dinosauria/cmu-mocap/blob/master/data/009/09_01.bvh) as its argument. Compare `stride.txt` to `hc/lib/edit/kits/stride.txt`. The importer expects this clip's hierarchy, frame count and channel order. See [credits](kit/CREDITS.txt).
- The climbers and pilot have a speed-sensitive face rig. They blink, shift their gaze, tense the brows and cheeks, and part their lips as breathing accelerates. Exertion decays after a stop. Chest motion follows the same breathing cycle on compatible clothing. These are procedural expressions on the existing meshes.
- The skin material uses detail derived from [PPD’s CC0 photograph](https://pixnio.com/textures-and-patterns/human-skin). To rebuild `kit/dermis.png`, build [skinpack.gold](skinpack.gold) with Gold and compile the resulting Helium file. In a separate folder run the executable with the [original JPEG](https://upload.wikimedia.org/wikipedia/commons/7/75/Image_skin_texture.jpg) as its argument. The JPEG SHA-256 is `03947d566743beed2fe2357be32a1c3d195ab293d000c910d351e436daa17733`.
- A shoe entering or leaving the active water surface emits a heel-to-toe pressure wave. Falling boxes create corner waves and spheres create a circular wave. Spray breaks into jets of droplets. Smaller drops lose horizontal speed faster. Larger drops produce secondary rings when they land. The simulation uses the mean water plane and keeps the latest 17 impacts. The renderer combines up to eight wave sources.

The Gold scene generator is [trails.gold](trails.gold). It writes all five levels into its working folder. Use a separate folder to preserve edits. The standalone player supports a headless run with `FORGE_FAST=3 FORGE_HEIGHT=1080 FORGE_SHOT=finish.png FORGE_TRIAL=735 FORGE_COURSE=1 FORGE_RELAY=1 FORGE_PACED=1 ./Wayfinder Kestrel.forge`. This replays a steering test with two companions and three changes of leader. The report excludes level loading and the first 47 warmup frames. It includes the simulation, rendering, HUD and GPU completion. The paced report includes waits and counts missed deadlines. The frame times measure work between waits. Omit `FORGE_PACED` to measure throughput. The default benchmark waits for the GPU on every frame. Add `FORGE_QUEUE=1` to overlap CPU work with one previous frame on the GPU, as in interactive play. This reports time per iteration including the previous fence wait. The last iteration drains the queue. Recording disables pacing and overlap. Use `FORGE_SIDE=79` to rotate the camera around the target by 79 degrees for a gait check. For a capture, point `FORGE_FRAMES` at an empty folder. The player saves one PNG per 60 Hz simulation step. Set `FORGE_RAW=1` with `FORGE_FRAMES` to record headerless `Run-0.rgba`, `Run-1.rgba` and subsequent RGBA8 frames without PNG compression. At 1080p allow 475 MiB per second of footage. `FORGE_SKIP` and `FORGE_EVERY` adjust the capture range and sampling interval.

### Lighting the trails

Kestrel Reach uses morning light over a sloping beach. Sunbell Downs follows a stone path through wildflowers to the lake. Glassroot Deep uses blue point lights, pools and overhead shafts inside the cavern. The same materials and lens settings work in play mode and the editor. Use the following properties in the level text.

| Property | Effect |
|---|---|
| `grade:.13` or `shore:.51` on terrain | Slope the trail along Z, or lower the seabed beyond a curving shoreline at the given local X. These features run before brush strokes. |
| `clouds:.51,197,.00071 skygain:.57` | Set cloud cover, density and scale. Adjust sky brightness independently of lighting on the terrain. |
| `sheltered:1` | Skip directional sun shadows in an enclosed level. Local lighting stays active. |
| `north:-49 sunlight:5.7` | Rotate the sun path and the sky lighting together in degrees. Set the light intensity independently of the time of day. |
| `fog:.003,.05,177 mist:.47,.57,.73 shafts:1.3,.57,.37` | Set fog density, falloff and distance. Choose a linear RGB ambient color, sun scattering strength, directionality and noise. |
| `ao:1 occlusion:.83,1.71 contact:.17 grounding:.89` | Tune ambient occlusion radius and strength, short sun shadows and contact shading under the feet of the player and companions. Ankle position and lift drive the contact marks. The marks fade as each foot rises. |
| `ssgi:1 indirect:1.3,7` | Set the amount and reach of screen-space bounce light. Disable `gi` when using this option. Quality 2 traces fewer rays than quality 3. |
| `ssr:1 reflection:33,.57,.13` | Set the trace distance, roughness cutoff and surface thickness for screen-space reflections. Reflected objects can disappear at the frame edge or behind another object. |
| `wet:.27 pools:.17,1.33,.09` | Set dampness, puddle coverage, patch size and ripple strength. |
| `subjectfocus:1.17,1.19,.47` | Focus at the viewport aim point. In follow mode the aim point follows the runner. The values set the f-stop, extra sharp distance behind the target in meters and bokeh brightness. Camera sequences keep their own lens controls. Set the first value to zero to restore world depth of field. |
| `caustics:1.3` | Enable light patterns below the water surface at quality 2 and up. |

On a water actor with `waves`, use `absorb:.77,.19,.13` for red, green and blue attenuation per meter and `scatterrgb:.013,.177,.231` for the color returned from deep water. Use `swell:1.43,.073,1` for wave frequency, amplitude and speed. `foam:.77,.43` controls shore foam and whitecaps independently.

For detail on a flat path place `+ build Border @0,0,0 build:meadow ghost seed:7`. The generated section is about 23 ft (7 m) long. The `meadow`, `strand` and `talus` variants use different stones, grass and flowers. Rotate and move them to follow the ground. The seed controls the arrangement. These decorative meshes do not conform to arbitrary slopes.

### Protecting work

Switching projects with unsaved changes offers **Save and continue**, **Keep recovery copy and continue** or **Cancel**. The desktop editor checks for unsaved changes every 17 seconds outside Play and open editing transactions. It also attempts a recovery copy on normal exit. Open **Projects** and choose **Recover unsaved changes** to inspect a draft. Save explicitly to update the scene and retire its recovery copy. A recovery file is a single local snapshot of scene data. It excludes external asset files and undo history.

The project index is `.forge-projects` in the library folder. The recovery and image files for `scene.forge` sit next to the scene as `.scene.forge.recovery` and `.scene.forge.preview.png`.

## Starting a game

Press **F5** in the editor to play and **Escape** to stop. Your scene goes back to how it was when play ends.

In **New**, type `Race cars in the snow for 5 laps` and press **Suggest project**. Check the proposed game, theme and settings before pressing **Create project**. The same request in the command field starts with `idea` and prints `new racer theme=snow laps=5` for review.

Suggestions run on your CPU. Forge builds a small word classifier from the game titles and [English examples](../../lib/edit/kits/ideas.txt). It uses Helium's signed 8-bit linear layer to rank games and themes separately. A second pass reads supported counts such as laps, gems and houses. Unknown words are ignored. A tie or a weak match asks for a clearer goal. It can select built-in games and settings. It cannot invent a new mechanic. There is no network request or API fee for this step. A separate agent can still bill for its own model use.

Forge listens for agents on `http://127.0.0.1:41770/mcp`, on this computer only. To connect Claude Code:

```bash
claude mcp add --transport http forge http://127.0.0.1:41770/mcp
```

The agent gets one tool named `forge`. **Pause agents** in Output Log stops it at any time.

## Mix a spatial scene

Open [Echo Lake](Echo.forge) and choose **Audio** or press **Shift+A**. Press **Space** to audition the camp. Select **Locator** and click **Solo** to hear its pulse. Clear Solo and orbit or pan the viewport. The camera is the listener. Press **Play** and guide the ranger to the pulsing beacon to finish the scene.

- **Place a source.** Drop a WAV or Ogg Vorbis file into the editor. The left panel also places built-in sound effects at the camera target. Select a source in the scene, mixer or timeline. Drag its arrows to move it. Use **F** to focus and **Delete** to remove the source and its children. Quick Find supports **Shift+Enter** on sound actors.
- **Edit timing.** Drag a waveform horizontally to move its start. Click or drag the ruler to seek. **Space** starts or pauses and **Escape** rewinds. **Repeat** loops the preview region. **Loop** repeats a single clip. Change **Pitch** to adjust playback speed. Each waveform shows that source's normalized peaks scaled by volume. The L and R meters show the mixed signal.
- **Mix and position.** **M** mutes a source in the scene. **S** solos it for audition. Adjust Master, the four buses and individual source gains during audition. The transport keeps moving. **Spatial** follows the actor hierarchy during Play. The inner radius marks full volume. Attenuation levels off at the dashed outer radius. The curve shows the source gain at the listener before the bus and master. Use **Stereo** to pan without distance effects. Set the room's wet gain and the source's reverb send to hear reflections.
- **Render a WAV.** Choose a duration of 3, 7, 15 or 30 seconds. **Export WAV** renders the full unmuted mix from the current camera to the next free `Mix-N.wav` beside the scene. Each file is 48 kHz, 24-bit stereo. Export ignores Solo and the playhead. It holds source positions still and excludes gameplay events. Cancel before completion to discard the render.
- **Save.** Changes to scene sources and the mixer support undo. Save the scene to keep them. Solo, preview duration and the playhead are temporary. Mono and stereo clips decode in memory. Use smaller files for faster previews.

### Local sound suggestions

Press **Ctrl+K**, enter `rainy forest ambience` and review the Rain shower proposal in Audio. **Apply** creates one editable sound. **Discard** leaves the scene unchanged. The local classifier chooses among wind, rain, fire, beacon and thunder presets. It uses no key or provider.

The existing agent tool accepts `audioidea crackling fire` while agent edits are paused. It returns a sound command for review. To author a spatial source in scene text, use a line such as the following.

```text
+ sound Beacon @3,1,-5 synth:pulse bus:2 loop inner:3 range:21 atsec:.91 vol:.73 pitch:1.17 send:.57
```

Replace `synth:pulse` with a project clip such as `Content/Audio/Chime.wav`. Bus IDs 0 through 3 select Effects, Ambience, Voice and Score. The World actor's `mix` list stores master gain, the four bus gains, wet level, room size and damping in that order.

## Navigation and patrols

Open [Citadel](Citadel.forge). Choose **Routes** or press **Shift+0**. Press **Space** to rehearse the harbor patrol. Press **Space** again to pause, **F10** to step and **Escape** to reset. Rehearsal runs visible patrols through the gameplay pathfinder and crowd solver without firing game scripts. Press **F5** for the full game.

- Choose a patrol in the list or click its actor. The mint overlay shows connected ground. Purple surfaces belong to other islands. Toggle **Mesh** to see the original level. The lower map faces north. The leg chart shows path distances and travel times at the selected speed. Stops, turns and nearby walkers can change actual arrival times.
- Choose **+ Scout** and click a walkable surface. To use an existing character or shape, choose **Pick actor** and click a root object without conflicting movement. **Release** removes its patrol behavior. The actor and its other properties stay in the scene.
- **A** toggles **Add stop**. Click the map or viewport to append destinations. The route returns to **H**, the actor’s starting position. Drag a numbered marker in the viewport or select a stop and use **Move**. **Up**, **Down** and **Delete** edit the order. **Ctrl+Z** undoes one change. To move the home position, move the actor in Level.
- In the local route assistant, try `patrol the perimeter`, `farthest shuttle`, `diagonal sweep` or `short local loop`. Inspect the proposed path and choose **Apply route** or **Discard**. Save the level to keep your changes.
- Agent clearance applies to the whole level. Set radius, height, maximum step and slope or choose **Small**, **Human** or **Heavy**. The mesh rebuilds from static collision geometry. Select Sentry and choose Heavy to see the route blocked when the bridge and side passages are too narrow. A red leg indicates an unreachable or invalid stop.

The world stores `nav:radius,height,step,slope` in meters and degrees. Each patrol stores `patrol:speed,x,z,...` in meters per second and world coordinates. The editor supports 17 destinations per patrol within the actor’s property limit. Waypoints use the actor’s home elevation to pick a walkable surface. Stacked floors at the same horizontal coordinates can require separate patrols. The preview covers root patrol actors. Use Play for chase, flee, scripted behavior and player interaction.

### Record a workspace walkthrough

In `EDIT_MOUSE`, mix pointer samples with `tap.Ctrl+K`, `type.scout`, `tap.Down` and `tap.Return`. Text samples turn underscores into spaces. Use `tap.Shift+Return` for a secondary action. Keyboard samples run through the editor input handlers.

For headless UI captures set `EDIT_SHOT` to the final screenshot and `EDIT_RECORD` to an existing writable directory with an absolute path. Forge creates a new numbered take in its `Renders` folder. It saves one PNG per frame at a fixed 24 fps after ten warmup frames. The capture includes the editor panels and a pointer when a mouse script is present. It has no audio.

For example, from the extracted Linux folder run `EDIT_SHOT="$PWD/patrol.png" EDIT_RECORD="$PWD" EDIT_SIZE=1478x974 EDIT_VIEW=routes EDIT_MOUSE="61,739,1 61,739,0" EDIT_FRAMES=131 ./Helium-Forge Citadel.forge`. The two mouse samples press and release **Rehearse**. To hold a movement key across frames, use `down.A` and later `up.A` in the same mouse script. Use `tap.F5` to start Play. The numbered frames start at `Editor-00001.png`. Use a copy of your project for scripts that perform edits or save files.

## Physics workspace

Open [Cascade](Cascade.forge) and choose **Physics** or press **Shift+9**. Press **Space** to launch the striker. Pause after the dominoes fall. Select **Impacts** and click a collision to inspect that instant. Drag across the graph to scrub. **F10** advances one frame. **Escape** discards the recording.

- **Bodies** lists dynamic actors. Choose **All** to include eligible static and ghost objects. Add a ball, block or domino above the camera target. Select an actor to set its mass, friction, bounce, gravity and local launch velocity. **Suggest** matches phrases such as `bouncy ball`, `slippery ice` or `low gravity` on this computer. Review the proposed settings and click **Apply** to change the actor.
- **Joint** connects a body to the world or another actor. Choose a hinge, rope, ball, weld or slide. Set the pivot and applicable axis, length, limits or motor speed. Choose **free** to remove the joint.
- **Keep poses** makes the displayed transforms the starting poses for the whole scene. Launch velocities and dynamics remain in the scene. **Bake selected** or **Bake all** replaces dynamics through the current frame with editable linear keys and opens **Sequence**. Choose **Play at game start** and **Hold end** there to play the take once in the game. **Ctrl+Z** undoes the whole operation. A bake stops before making changes if a body has a conflicting track, scripted motion, a moving parent or an external joint that depends on it. A single bake can create up to 2,077 keys.

The preview uses the gameplay solver at 60 Hz with four substeps. It runs without scripts or a player. Recording lasts up to 12 seconds and supports up to 257 dynamic bodies. The impact list keeps the first 8,192 qualifying contacts. Editing the scene, entering Play or leaving Physics clears the recording. Save after keeping poses or baking keys to preserve the result.

## Quick Find and workspace layout

Press **Ctrl+K** or click the search field at the top of the editor. Choose **Workspaces** on the second row for a grid of every editor. On narrow windows this button is a grid icon. Opening a workspace keeps the current scene. The artwork illustrates the tools.

- Type a name, a few letters in order or a combination like `scout visor`. Use **Tab** and **Shift+Tab** to change categories. Use the arrow keys to select a result and **Enter** to open it. Click a result to run it directly. **Escape** or a click outside closes Quick Find.
- **Actors** searches the Outliner by name, type, parent and properties. Select an actor to see it in Level. A saved view restores its camera. Hidden actors stay hidden. When a matching workspace is available, use its button or press **Shift+Enter**. For example, search for Scout in Citadel and choose Routes to edit that patrol.
- **Content** lists built-in and project assets. Use **Browse** to locate one in the Content Browser. The main action places an asset at the camera target or applies a material to the selection. Undo with **Ctrl+Z**. Press **Shift+Enter** to browse instead of placing an asset.
- **Commands** searches by name, description or shortcut. Try `four viewports`, `create prefab`, `storyboard` or `support`. The panel shows what the command does before you run it.

Drag across a 3D preview to orbit and use the wheel to zoom. The preview includes supported child objects. Some actors have no mesh. On short screens the actor inspector prioritizes properties.

### Personalize the editor

Click a star on a workspace card to pin or unpin it. Right-click a tab in the toolbar for the same action. The toolbar shows pinned workspaces first and fills remaining slots with recent workspaces. The current workspace always has a tab. Unpin and pin again to move a favorite to the end of the pinned list.

### Arrange the workbench

Press **F4** or click **Layout** in the status bar. Pick a preset with the mouse or number keys **1–6**. The workspace behind the controls shows the result.

- Drag the blue tools header or green inspector header to a screen edge. Drop it on the other panel to stack above, join as tabs or stack below. The strip along the bottom offers the same choices. A short stack temporarily becomes tabs.
- Drag the gold shelf header to choose the full width, the viewport width or an extension under either side. Narrow windows reserve enough room for the shelf controls. Logic uses the full height for its graph.
- Use **Tools**, **Inspector** and **Shelf** to show or hide panels. **Reset** previews the original layout. **Apply** or **Enter** saves it for this workspace. Toggle **This space** to **All spaces** first to copy these settings to every workspace. **Esc** cancels a drag. Press it again to discard the preview.

Back in the editor, drag a border to change a width, shelf height or split. Press **Esc** during the drag to revert. Click a tab to switch panels. **Ctrl+0** resets all panel layouts and keeps pins. **F11** temporarily maximizes the viewport. Quick Find also offers visibility, reset and arrangement controls under **Layout**.

Forge saves pins, placement, sizes and visibility in `.forge-layout` under the project library folder. Set `FORGE_PROJECTS` to choose a different library. Earlier layouts open with the classic panel placement. Layout edits leave scene data and undo history untouched.

### Scene Matrix

In Level press **Ctrl+J** or choose **Views** and **Scene Matrix**. Search for an actor name or type. Click an actor to select it or Ctrl-click to change the selection. **Select all** replaces the current selection with all matching actors across pages. **Selected** filters the table to the current selection.

1. Click a numeric header to choose the field and sort it. Click again to reverse the sort. **Actor** returns to scene order. On a narrow shelf the field menu switches between position, rotation and scale.
2. Choose **Set**, **Add** or **Multiply**, enter a number and press **Apply**. Only selected rows matching the filter change. The table shows visible movable actors. Coordinates are local to each parent. Position uses meters and rotation uses degrees. Multipliers are unitless.
3. A value outside the inspector limits cancels the entire operation. **Ctrl+Z** undoes a batch. **Content** returns to the asset shelf. Save the scene to keep the edits.

Try it on a copy of Echo Lake. Search for `plant`, select all matches and multiply **Scale Y** by `1.25`. Undo once to restore all five trees.

### Local drafts

Open **Local drafts** for examples or type a short request in Quick Find. Try `patrol the perimeter` in Citadel, `bouncy rubber` in Cascade or `wave hand` in Beacon. The on-device classifier matches a request to an editor. Select the proposal to review the result there. The scene changes when you use the tool's apply, placement or paint controls. For lighting choose **Relight** to apply the suggested look.

This search uses local text matching and a small quantized classifier. It sends no prompts to a provider. An unclear request can return no draft. Some tools require a compatible selection, such as a character for Rig or a patrol for Routes.

## Editor workspace

The **content shelf** shows the props, gameplay objects, shapes, people and materials included with Forge. Search across all categories or switch pages with the arrows. Click to add at the camera target or drag into the viewport to place on terrain or the ground plane. A material click changes the selected shape or model. Drag it onto a mesh to change the object under the pointer. Escape cancels a drag. Ctrl+Z undoes one placement or material change.

**Outliner** searches names, types and properties. Expand a group with its arrow. Drag an object onto a parent to keep its world transform while attaching it. Drop it on World to detach. Spline children stay with their path during tree drags. The eye changes saved visibility, including during play. Hidden objects remain in the Outliner and can still participate in simulation.

**Details** edits the selection. Expand Transform, Material, Gameplay or Advanced to adjust individual properties. Deselect to edit World Settings. Drag a slider or edit the number beside it. Use the HUD switch to inspect game overlays while editing.

| Control | Action |
| --- | --- |
| Right drag or middle drag | Orbit or pan |
| W, E, R | Move, rotate or scale |
| F | Frame the selection |
| F11 | Expand the viewport or restore the panels |
| Shift+C | Open cinematic lens controls |
| Ctrl+K | Find commands, workspaces, actors, assets and local drafts |
| Drag a panel border | Resize the Outliner, inspector or lower panel |
| Ctrl+0 | Restore default panel sizes |
| Ctrl+Space | Toggle the content shelf |
| Ctrl+B | Open or close the Content Browser |
| Output Log | Run commands, read results or pause agent edits |

The content and game previews are local renders. Rebuild them from the repository root with `hc build hc/apps/editor/previews.amni -o /tmp/forge-previews`, then run `/tmp/forge-previews hc/apps/editor/browser.png` and `/tmp/forge-previews hc/apps/editor/starters.png games`. Use the same preview binary with `hc/apps/editor/gallery.png samples` to render the sample gallery. Rebuild the editor to embed the new images.

## Model a playable mesh

Open [Span](Span.forge) and press **Shift+7** or select **Model**. Select Watchtower in the scene list. Toggle **Solo** to hide the bridge. Choose a face and drag along the gold arrow to extrude. Hold Ctrl to snap in increments of 0.05 local units. Release to apply. Undo restores the last edit. **F** frames the active mesh.

1. Create a mesh from the shelf or choose **Primitives** to convert a cube or cylinder. **Base** edits the height, side count and starting color. Operations that depend on side face numbers lock the side count.
2. Choose **Extrude** (E), **Inset** (I), **Bevel** (B), **Paint** (P) or **Bore** (H). The sliders preview changes before you apply. Enter accepts and Escape cancels. Lift, U and V use thousandths of a local unit. To recess a face, inset it first and apply a negative lift. A bore needs two matching parallel faces. Paint applies the chosen swatch when you click a face.
3. Select a history step to change its parameters. **Update** rebuilds the later steps. **Pop last** removes the newest step. Save the scene to keep the editable stack. **Export GLB** writes the applied local mesh with vertex colors under `Content/Models`. The GLB excludes the history, world transform and gameplay rules.
4. Type `hollow pipe` and select **Local draft**. Review the highlighted thumbnail and select **Add Pipe**. The CPU word classifier selects among ten editable shapes. No provider call is required. In Output Log, try `meshnew Lookout tower`, `facet Lookout 0,0,375,75,0,0,1,4` and `help mesh`. The agent command `meshidea` previews a suggestion.
5. Press **F5** in the original scene. Hold **W** through both gates to collect three crystals. Press **F** to open the crossing and Escape to return to editing.

Bases have 3 to 32 sides. Each actor supports up to 97 edits and 4,095 face slots. The editor rejects degenerate faces and checks wall clearance for recesses. Strong offsets and intersecting operations can still overlap. Static collision uses the mesh triangles. Moving physics bodies use their existing collision shapes.

## Wire a playable event

Open [Power](Power.forge) and choose **Logic**. Core starts with the **Press F** event. Play with **F5**. Press **F**, **F**, **R**, **F** to reach five and start the reactor. Each charge adds two. Each vent removes one. Overshooting the target keeps the game running. Press **Escape** to return to the graph.

1. Select a node to edit its settings. The **Read value** node fetches the current score. **Compare** checks it against **Number**. Change the number to four and use **F5** to try the shorter route.
2. Drag from a right output to a left input or release over empty space to pick a compatible node. White triangles carry execution. A branch has separate True and False outputs. Mint circles carry numbers and pink circles carry Boolean values. A data output can feed multiple inputs. Each data input accepts one source. Connect a replacement to switch sources or choose **Unlink** to restore a literal.
3. Drag a card to move it. Hold Ctrl while dragging to snap to the grid. Right or middle drag pans. Scroll to zoom toward the pointer. Use **Focus** for one node, **F** for the whole graph or **Arrange** for automatic layout. A small overview appears when nodes extend past the canvas. Drag in it to navigate.
4. Use **Ctrl+D** to duplicate a node and **Delete** to remove it. The event node has a separate **Remove event** command. Use **Ctrl+Z** to undo an edit, including conversion and removal. Saving the level keeps the links and positions with the actor. Copying an actor copies its graph.
5. Start Play from Logic and trigger the selected event. On return the last run shows execution order, branch choices and values. Use the arrows in **Last run** to step through it. **Full** restores the complete path. Moving a node preserves the trace. Changing the graph's behavior hides the previous result.
1. For an existing action list choose **Expand to node graph**. For a new draft try `Press F to win after 5 points` in **Local draft**. Review the preview and choose **Graph**. Replacing a linked event keeps it in graph form. Drafting uses the local action classifier.

Graphs accept up to 127 nodes per event. Connections must be acyclic. Use **Repeat** for a timed event. **Delay** resumes an execution path and **Do once** gates it until the next play session. An unused node stays editable. A branch uses its text condition when its Boolean input is open. The graph checks connections and field limits. Raw action text still follows the runtime action language.

Use `help flow` for the node IDs and pin numbers. The commands `flow Core key.E add 6` and `flow Core key.E link 0 0 1 0` create an increment node and connect an event to it. The command `flow Core key.E drop 1` removes it. The scene stores the event marker on the actor and the node records on child rules. Editor Play and Wayfinder share the same evaluator.

## Animate a character

Open [Beacon](Beacon.forge) and choose **Rig** or press **Shift+5**. Mira opens with the wave paused at the right elbow cue. **F5** starts the game. Press **F** to wave, **G** to bow and **R** to cheer, in order. The first flash comes from an animation key. **Escape** returns to editing.

1. Pick a character and a joint. Drag a diamond at the wrist or foot to bend two joints using inverse kinematics. Use full weight and enable Preview. Drag other joints to rotate around the selected axis. Hold Ctrl to snap to five degrees. **F** frames the character. **Solo** hides the rest of the scene.
2. Use **Space** for playback, the arrows to step and Ctrl with an arrow to jump between keys on the selected joint. **S** or **K** adds a key. Drag a key to change its frame. An occupied frame rejects the move. The Curves view plots rotation. Smooth, Linear and Hold control the transition to the next key. **Ctrl+Z** reverses a completed drag or clip replacement.
3. **Fire cue** adds a game event at the current joint and frame. A mint mark appears above the key. Choose **Edit logic** to connect actions. Mira fires `on.gesture` at frame 39. Scrubbing stays silent. Use `posecue Mira 12 39 gesture` in scene commands to assign a name or replace the name with `off` to remove it.
4. **Clip** controls duration, speed, weight and gameplay playback. Loop repeats. Once returns to regular movement. Trigger waits for a Gesture action. Hold keeps the last pose. Use `gesture=play`, `gesture=loop`, `gesture=stop` or `gesture=hold` in Logic. Copy a clip, choose another character and paste. Mirror swaps left and right.
5. **Local** ranks ten built-in gestures on the CPU. Type `wave hello` and inspect the tracks before choosing **Replace clip**. The equivalent commands are `poseidea wave`, `poseset Mira wave` and `poseset Mira off`. Replacing a clip replaces its cues too.

The scene stores rotations on up to 18 recognized humanoid joints at 30 frames per second. Playback blends those rotations over the model animation. Dragging a hand or foot keys a pose at one frame. It does not pin the limb through subsequent frames. Unmapped joints stay in their original animation. Save the scene to keep the clip. The original model file stays intact.

## Connect animation states

Open [Encore](Encore.forge) and press **Shift+M** or choose **Rig → States**. Press **F** to wave. Mira bows automatically. When the monitor shows **Base gait** again, press **G** to cheer. **F5** starts the playable scene where the same sequence earns a standing ovation. **Escape** returns to the editor.

- Use **Add state** to create a card. Drag its title to move it or drag the right port onto another card to create a transition. Select the condition between two states to edit the destination, trigger and blend duration. Use **Test blend** to preview the transition. Wheel zooms, right or middle drag pans and **Fit** frames all states.
- Pick a card to audition its animation, change playback speed or weight and set the entry state. **Base gait** follows movement. **Rig clip** follows the current clip in Bones. **Store a copy** takes an independent snapshot of its keys and cues so the next state can use a different clip. **Open on.state… in Logic** connects a state entry to gameplay.
- Try **Signals**, **Patrol** or **Greeter** on the left. Under **Local**, enter `wave then bow then cheer`. **Preview graph** runs the draft in the viewport. **Apply** replaces this character’s graph and stored clips in one undo step. **Discard** leaves the scene intact. The local gesture classifier runs on the CPU without provider calls.

**Space** pauses or resumes the preview. **Right** steps one frame. Select an item in **Preview history** to inspect the condition that fired or the state you auditioned. Use the **Space** input button to send a Space condition. **Moving**, **Near player** and **Score** simulate game inputs. Preview keeps gameplay actions silent. In Play, the controller samples horizontal motion, player distance, score and key presses. An explicit key takes priority over automatic conditions. Otherwise the first matching outgoing link runs. **Finished** triggers at the first clip boundary. **After frames** uses elapsed time at 30 frames per second, independent of clip speed.

Each graph supports 12 states and 31 transitions. Each state accepts one outgoing link per condition. The actor receives `on.state1` through `on.state12` on entry and named cues from its active clip. Transitions blend rotations over locomotion on the mapped humanoid joints. The graph is loaded at Play start. Save the scene to keep edits and card positions.

Use `motionidea wave then bow` for a read-only suggestion, `motionset Mira wave then bow` to install the sequence or `motionset Mira off` to remove the graph. The preset names are `signals`, `patrol` and `greeter`.

## Blend animations with two inputs

Open [Slipstream](Slipstream.forge) and press **Shift+B** or choose **Rig → Blend**. Drag on the empty grid to steer Mira. Watch the white cursor and **Live weights**. The colored lines connect the poses contributing to the result. **Orbit** sweeps the grid. **C** centers the preview. **Space** toggles playback. Drag the frame bar to scrub a cycle.

Press **F5** to play the flight test. Hold **A** to bank left, **W** to dive, **D** to bank right and **S** to climb in that order. The arrow keys and the gamepad stick work too. Each challenge listens for the corresponding pose to take the lead. Press **Escape** to return to editing.

1. Select a point or a row in **Sample library**. Drag points to reposition them. Turn **Snap** off for single-unit edits. **Add sample** uses the input cursor or a free position. Points must have distinct coordinates.
2. Change the animation, mirror its pose, adjust strength or hold one frame. **Rig clip** follows edits on the active rig. **Store a copy** saves a separate clip under the sample. Animated clips share a normalized cycle so different lengths stay in phase.
3. Choose **Movement input** for the player stick or movement keys. **Local velocity** uses world motion projected onto the model's local X and Z axes. **Speed** sets the scene units per second needed for full input. **Logic variables** reads `mixx` and `mixy` from -1 to 1. **Ease frames** sets the time to approach 95% of a new input at 30 fps. Zero follows the input immediately.
4. Click **Open on.sample… in Logic** to trigger game actions when a sample reaches 57% influence. It rearms below 39%. Preview never fires game events. The controller runs on a standalone model or as the **Base gait** layer of a state graph. Other states can interrupt it.

Choose a preset or type four comma-separated gestures under **Local** in left, forward, right, back order. **Preview layout** tests the draft without changing the scene. **Apply** replaces the space and any stored sample clips in one undo step. **Discard** restores the previous layout. Try `blendidea wave,cheer,bow,point` for a read-only local suggestion. Use `blendset Mira glider`, `blendset Mira lookout`, `blendset Mira signals`, `blendset Mira wave,cheer,bow,point` or `blendset Mira off` to edit the scene directly.

Each actor supports up to 17 samples. The renderer blends up to three poses in the enclosing triangle. Beyond the boundary it projects onto the nearest edge. Collinear points form a one-dimensional strip. A single point supplies the entire pose.

## Transfer animation between characters

Open [Relay](Relay.forge) and press **Shift+T** or choose **Rig → Retarget**. Coda waves on the left. Mira follows on the right. Select **Victory** in the clip menu under **Motion source**. Switch between **Original** and **Transferred** to see the change. Choose **Bake** and then **Bones** to edit the result. Press **F5** to play. Copy the signal with **F** and return it with **G**.

1. Choose the receiving character in the first menu. Choose another model in **Motion source**. An animated GLB supplies its embedded clips. A model with authored joint keys also offers **Forge keys**. Both actors keep their scene transforms when you leave the preview.
2. Use **Space** to play or pause, the arrows to step and **F** to frame the pair. Drag the timeline to scrub. Turn on **Bones** to inspect both rigs. Select a joint in the viewport, the track list or the inspector to see rotation curves. The inspector lists the target first and the matching source second.
3. To fix a glTF pairing, select the source node above the list. Assigning a node already in use swaps the two assignments. **Unmapped** skips that role. **Save map** records the pairs on the source actor. Save the scene to reuse them. Forge checks the node names, order and parents before loading the map. **Auto map** resets the preview to name matching. Save again to replace the stored pairs.
4. **Mirror** exchanges left and right. Choose **Full body** to replace the clip. A narrower mask enables **Keep tracks** by default. This preserves all target tracks without incoming keys, including their cues. The incoming clip supplies shared playback settings. The timeline extends to fit retained keys. **Strength** scales rotations.
5. For glTF, set **In** and **Out** in source frames. Choose **First frame** when the trimmed start should become neutral. **Bind pose** uses the model's rest pose. Increase **Sample step** to trade timing detail for fewer samples. Forge samples at 30 fps with a maximum of 2,700 frames. It rounds rotations to degrees and removes redundant keys. The combined result must fit 971 keys. Authored clips retain their interpolation and named cues.

**Bake** commits the preview to the target in one undo step. **Esc** resets preview choices. **Ctrl+Z** undoes a bake or a saved map. A saved clip uses ordinary joint keys and plays without the source model.

The receiver needs a skinned humanoid with recognizable hips, thighs, knees and feet. Transfer covers rotations on 18 roles. It includes rotations from intermediate source joints. Root translation, scaling, fingers, face animation and contact correction are outside this workflow. Preview changes and baking run locally with no inference requests.

Use `retarget Mira Coda Greeting` to transfer a named glTF clip or `retarget Ada Mira keys` to transfer authored keys. Each command replaces the receiver's clip. Relay uses the first command when loaded.

Build the fixture generator with `hc build hc/apps/editor/codapack.amni -o codapack`. Run `./codapack coda.glb` and compare the result against `hc/apps/editor/kit/coda.glb`. Build `hc/test/edit/retarget_test.amni` and pass an unused scene output path followed by `hc/apps/editor/Relay.forge` to test the workflow.

## Follow a moving platform

Open [Crossing](Crossing.forge) and press **Shift+P**. You can also press **Ctrl+K**, search for `moving platforms` and press **Enter**. In **Rig → Contacts**, use **Surface** (or **Bind** on smaller screens). Teal tracks the left foot. Amber tracks the right. Press **Space** to watch the plates roll, turn and rise. Press **F5** to play. Wait for seven footfalls and press **F** to signal the harbor.

1. Select a stance on the timeline. Choose **Follow** to bind the pin to the surface directly below it. Press **P** or choose **Pick surface** to attach it elsewhere. The highlighted triangle and normal show the candidate. Click to confirm or press **Esc** to cancel. Dragging a bound pin in Move mode picks a new surface.
2. Select **Sync sequence** to preview animated supports at the current clip time in a scene with Sequence playback enabled. Scrubbing restores the original scene transforms after each preview. The gold line traces the selected pin. The graph shows its height through the clip and shades the stance interval. Drag across the graph to scrub or press **Esc** during the drag to return to your starting frame. **Travel** measures length along that path.
3. Choose **Fixed** to release a pin at its current point or **Floor** to project it again. **Attach floors** binds all projected pins at the displayed frame. **Release all** fixes all attached pins at that frame. Each batch is one undo step. Use **Ctrl+Z** to restore both tracks.
4. To reuse a rig and its moving platforms, capture them in the same prefab. Each instance connects to its own supports. A missing or steep support turns its marker red and disables that correction. Pick another face to repair the link.

A foot rule can include `ride:Gyro,0,120000,-127000,0,1000000,0,90000`. The first field is the support name. Use letters, digits, hyphens or underscores. The next three fields are the point in local coordinates multiplied by one million. The following three are the local unit normal at the same precision. The last is heading in thousandths of a degree. The regular foot heading adds an offset. Renaming the support requires repairing the link.

Rigid glTF meshes, editable polygon models and built geometry use triangle intersections. Each asset shares a local acceleration tree across instances. Rebuilding a polygon mesh invalidates its tree. Skinning, morph targets and internal glTF animation are excluded. Follow stores the local point and orientation. Pick the surface again if the mesh itself changes shape. The solver moves the leg within reach. Use a root path or other gameplay movement to carry the character across a longer distance.

## Plant feet on uneven ground

Open [Ascent](Ascent.forge) and press **Shift+P** or select **Rig → Contacts**. On narrow windows the tab reads **Feet**. Press **Space** to watch the climb. Switch between **Original** and **Foot IK** to compare the uncorrected clip and the solved pose. Press **F5** and then **F** to try the climb in Play.

### Edit the footfalls

- Teal marks the left foot. Amber marks the right. Click a pin in the viewport or its row in the list to select it. Use **Move** to drag it across the ground, **Lift** to set a fixed height or **Turn** to change direction. The short line shows the heading. The dashed curve shows the swing between contacts.
- Scrub above the tracks or step with the arrow keys. Drag a block to move it through time. Drag either edge to trim it. The number fields also work on short blocks. **Esc** cancels a drag. **Ctrl+Z** undoes a completed edit.
- Choose a foot and press **K** on a free frame to pin the current pose. **Delete** removes the selected contact. Two pins on the same foot cannot share a frame. The other foot can plant at the same time.
- **Floor** projects the pin onto the highest eligible surface within 1.87 ft (0.57 m) above or 2.43 ft (0.74 m) below the probe. The solver uses terrain, planes, box tops, cylinder caps, wedge ramps and eligible triangle surfaces. It ignores hidden and ghost surfaces. **Fixed** keeps the exact point even over empty space.
- **Weight** blends each ankle toward its goal. **Swing** sets lift between this pin and the next on the same track. Set it to zero for an interval that returns to the source animation. **Fade frames** softens the edges of such intervals.
- The live monitor reports ankle error and hip drop. If a pin is out of reach, move it closer or adjust the root path. The solver can lower the hips by up to 11.4 in (29 cm) at model scale. The game keeps the skeleton's limb lengths. Contact corrections affect the pose and leave the collision capsule and root path unchanged.

### Generate a track from root motion

Choose **Generate** on a character with a path. **Even** spaces the steps evenly over the clip. **Stairs** samples the floor at each path frame. It centers the interior steps on successive supporting surfaces. Use a continuous path over at least three surfaces with five or more frames between footfalls. Gaps and crowded timing stop detection. Adjust the leading foot, lateral offset from the path and swing height. **Apply steps** replaces both contact tracks in a single undo step. Reapply after changing the path.

Generated pins start in the actor's clip coordinates. Moving the actor moves the track. Choose **Surface → Attach floors** to follow platforms at the displayed frame. Leg targets are calculated after the pose and root motion. Contacts use the rig's playback clock and reset with each loop.

### Scene format and events

A model child rule such as `+ rule LeftA >Mira foot:0,0,9,3,127,0,-37,0,1,100,173` stores the side (left 0, right 1), first and last frame, fade frames, local X/Y/Z in millimeters, heading in tenths of a degree, floor projection flag, weight percentage and swing height in millimeters. Timing uses 30 fps. Use a model with a configured rig. **on.leftstep** and **on.rightstep** fire at the first frame of each enabled contact during playback. These events report authored timing even if a surface is missing. Ascent counts nine footfalls including the paired start and finish.

## Author and extract root motion

Open [Vault](Vault.forge) and press **Shift+R** or select **Rig → Root motion**. Drag the high point with **Lift** to change jump height. Press **Space** to preview the clip. Press **F5** and then **F** to vault the barrier. Three crystals and a landing trigger complete the course. Lowering the arc can cause a collision or a missed crystal.

### Editing a path

- **Path** shows the selected model's root keys. Choose **Move** to drag across the ground plane, **Lift** to adjust height or **Turn** to rotate the character. **Snap** uses 3-inch (7.62 cm) steps and five degrees. Press **F** to frame the path. **Ground** toggles the dashed projection. **In place** isolates the joint poses.
- Scrub the graph or step with the arrow keys. **K** inserts a key on a free frame. Drag a diamond horizontally to retime it between its neighbors. **Delete** removes the selected key. **Esc** cancels a drag. The first key stays at the model origin. Keep at least one other key. **Clear root motion** leaves the pose keys in place.
- Choose **Speed**, **Height** or **Yaw** to inspect curves. The highlighted key in the inspector has a frame, displacement in the actor's local axes and a heading. Set its outgoing interval to **Linear**, **Smooth**, **Hold** or **Spline**. Spline tangents follow neighboring keys. Check the arc between keys for overshoot.
- To adjust a landing, select its key. Under **Motion warping**, choose the destination actor and the first frame to affect. Enable **Match heading** to adopt the destination's yaw. **Warp to destination** eases the correction across the interval. Keys after the interval move and rotate with the endpoint. The destination uses the actor pivot. This edit takes a snapshot and can be undone in one step.
- **Presets** replaces the path while keeping existing poses. Choose Vault, Dash, Sidestep, Turn or Orbit. Applying a preset sets gameplay to **Hold**. The preview loop and speed controls affect the editor only.

### Bringing in a moving clip

Add the source GLB and a separate skinned humanoid to the scene. Select the receiving character. In **Import**, choose the source and animation. Use **Retarget** to fix the source pelvis assignment and **Save map** if needed. Trim the source using **In** and **Out**. **Neutral** uses the first trimmed pose as the reference. **Mirror** reflects movement and swaps limbs. **Import motion** replaces both the path and the joint keys in one undo step. The receiving actor can play the saved result independently of the source.

The importer samples the mapped pelvis and its parent transforms in model space. The first sample becomes the origin. Heading is measured around the vertical axis and removed from the pose before playback. A stationary source can still supply poses through **Retarget**. The root path stores up to 257 keys at 30 fps and supports clips up to 2,700 frames. Position is stored in millimeters, heading in tenths of a degree. The editor uses feet for distance and mph for speed.

### Playback and commands

Root and joint keys share clip duration, rate and start time. **Loop** accumulates displacement and heading with every cycle. **Once** ends the pose after the last frame. **Hold** keeps it. **Trigger** waits for a Gesture action. The final world position persists. The player capsule sweeps against obstacles. Other characters use kinematic motion. Independent physics, follow, spin, patrol and path controllers can take ownership of a model. Avoid combining them with root motion. Preview displays the authored path. Play tests contacts.

Use `rootclip Mira Coda Vault` to extract a moving animation. Use `rootset Mira Turn` for a preset or `rootset Mira off` to remove the movement. A model with `rig:72,2,100,100` can use `key.F:"gesture=hold"` to start playback and `on.rootend` to handle clip completion. The event reports that the animation reached its end even if an obstacle prevented arrival.

## Build a particle effect

Open `Aurora.forge` and click **VFX** or press **Shift+4**. **F5** plays the level. Walk across the bridge to collect three keys and press **F** to activate the relay.

- In **Stack**, choose **Pulse** and click **Solo**. The burst triggers **Glitter** when its particles expire. The eye mutes a layer in the saved game. Solo affects the preview. **W** toggles the move handles. **F** frames the emitter.
- Choose a library preset and click **Add** to layer it at the selected emitter. With no emitters, Add places the first at the camera target. **Replace** changes a preset in place. **Ctrl+D** duplicates an emitter. **Delete** removes its effect and detaches dependent event layers. Undo restores the edit.
- **Spawn** controls rate, burst size, lifetime and the point, sphere or box used to spawn particles. **Motion** controls launch speed, spread, tilt, gravity, drag, turbulence and collision with visible surfaces. **Draw** controls alpha or additive blending, stretch, ribbon trails and depth fading.
- In **Lifetime**, drag the cyan radius or violet opacity points. Click a stop on the gradient to change its color. The four samples interpolate linearly across a particle's life. RGB values above one produce bright highlights.
- In **Time**, specify a start delay, active duration and repeat period in seconds. Zero duration keeps the rate active. Zero repeat triggers a burst once. Click **Timeline** and drag the ruler to seek. Seeking backward resets the simulation and advances it again. The plus and minus buttons adjust the preview span. Space pauses or resumes. Use the step button to advance one frame.
- For a second effect at each particle's death or impact, choose the source emitter and a library preset. Open **Time** and choose **On death** or **On hit**. Each source supports one child per event. On hit enables depth collision. The child controls particle count per event and inherited velocity. Event children cannot trigger another generation.

### Compose locally

Select **Local** and try `cyan comet rate 47 with pink pop on death and magic`. **Suggest** previews the stack. **Add at target** places it as a group with one undo step. Try the same request in Output Log or the local agent tool.

```text
vfxidea orange sparks with gold pop on hit and smoke
vfxadd orange sparks with gold pop on hit and smoke
help effects
```

The local signed 8-bit classifier selects from twelve presets. Join up to seven layers with `and` or `with`. Options include colors, `rate`, `burst`, `life`, `delay` and `every` with whole numbers. End a child layer with `on hit` or `on death`. The preview makes no scene edits. The GPU pool holds 65,536 particles across 32 emitter slots shared with weather and gameplay events. The Blast preset uses two slots. Depth collisions depend on what the camera can see.

## Paint a landscape

Open `Autumn.forge` and press **Shift+3** or click **Foliage**. Choose a landscape on the left. Use the map to pan, **F** to fit and **Top** for an overhead view. Press **F5** to play Ember Vale and collect the three orange gems.

- Click species to mix them. Ctrl+click a tile to use it alone. Under **Project mesh**, choose an imported static GLB or glTF file with a space-free path. Custom meshes use their own brush.
- Try `autumn forest radius 7` or `wildflower meadow` in **Local palette suggestion**. The local classifier changes your brush. Drag on terrain to add the plants. Use **[** and **]** to adjust radius. Press **Escape** to cancel a stroke.
- **Single** places one instance. **Fill** covers the selected landscape. **Shift** or **Erase** clears the checked species. **Reapply** adjusts variation, alignment and collision while retaining locations that pass the filters.
- Ctrl+click a painted instance or click its stroke on the left. Drag a path handle, mute the stroke, change its order or adjust the settings and click **Update**. **Select** lets you remove one plant or convert it into an actor. Undo restores the original instance.

The scene stores seeded strokes in landscape coordinates. Terrain edits update the height and slope under each plant. The editor and player group repeated meshes into GPU batches. Each landscape allows 17,000 painted instances. The brush targets terrain. It leaves existing scatter actors alone.

Try `foliage Vale paint fir+maple 5 79 3 17 -11,9 -9,3` in Output Log. After the species list, enter the radius, density percentage, minimum spacing, seed and one or more X,Z pairs. The scene uses meters. Use `foliage Vale fill grass+fern 1 71 1 7` to cover the surface.

## Edit from four angles

Press **Shift+Space** over the level to switch between a single viewport and four views. The blue edge marks the active view. Click in a view to work there or use its top-left menus to choose a camera and inspect the lighting. A small editor window shows one view until there is room to split again.

- Press **Alt+1** for Perspective. **Alt+2** through **Alt+7** select Top, Front, Right, Bottom, Back and Left in order. Choosing a camera that is already visible swaps its position with the active camera.
- In an orthographic view, right-drag or middle-drag to pan. Scroll to zoom around the pointer. Press **G** to hide the grid or show it with a distance scale. Select an actor and press **F** to frame it. In four views the cameras frame the same selection.
- Use the handles to move, rotate and scale the same actors across views. The side and bottom cameras hide terrain, water and scatter to expose the silhouettes. They use a simpler lighting pass. The perspective camera stays independent for play.

## Support the developer

Choose **Support the Developer** in the project library or editor status bar to see the local supporter leaderboard. In the editor you can also press **Ctrl+K**, type `thanks` and press **Enter**. **Support on Ko-fi** opens [Anthony’s Ko-fi page](https://ko-fi.com/amnibro) in the system browser. **Copy link** copies its address. Use **Close** or Escape to return to the editor. Search by display name or page through the rankings. To opt in, include “Credit me as” and a display name in your Ko-fi message. Approved names appear after a rebuild.

The editor embeds `leaderboard.txt` at build time. It lists approved display names ranked by contribution count. Tied counts share a rank. To refresh the list, copy the generated file from the Amni-Scient site’s `offline-app` directory and rebuild the editor.

## Browse project content

Press **Ctrl+B** or choose **Content**. Select **Prefabs** and drag **Forest Camp** into the valley. The level takes over as you drag. Release to place the whole camp or press Escape to cancel. Ctrl+Z undoes the placement. **Add to level** places at the camera target. Textures and materials apply to the selection.

- Drag the large preview to orbit, scroll over it to zoom and press **F** to reset. Use the left and right arrows to select adjacent results. Press Enter to use the selected item. Click an actor under **In this level** to frame it. **Select matching actors** frames all editable matches together. In Details use **Browse source** to return to the project asset. Project file matches use paths. Forge kit matches use the actor's current type and properties.
- Star a tile to add it to **Favorites**. Project favorites and the last 31 used items live in `.forge-browser` beside the level. **Refresh** or F5 rescans. The grid button cycles through two tile sizes and a list. The sort button cycles through default, alphabetical and most used.
- Search for `medieval village` or `somewhere for sitting`. **Local AI** uses a CPU word classifier with 13 built-in categories. It appends related assets to literal matches. It runs offline and sends no prompt to a provider. Switch to **Text** for literal terms alone.

### Import and organize files

**New folder** creates a directory in the selected folder or in `Content`. Use **Import** to paste a local file path or drop files into the open browser. Forge copies GLB, glTF, PNG, JPG, WebP, KTX2, WAV and OGG files into the project. glTF files with external dependencies need their referenced files alongside them or in subfolders. Forge groups these files together, reuses exact copies and gives different files with the same name separate paths.

The browser scans `Content` recursively. It also lists levels, prefabs, models and sounds beside the project file and root textures used by the current scene. Keep filenames portable with letters, digits, underscores, dashes and dots. Scanning skips hidden entries and symbolic links. Select a level and choose **Open level**. **Save and open level** saves pending edits before switching.

### Make a reusable prefab

Select one or more actors in the level, then choose **Save prefab** under Details or **Save selection** in the browser. Give it a new name. Children travel with their parents. The resulting `.prefab` stores versioned JSON with project-relative asset paths. Keep the referenced files with the project. World settings, landscape, water and scatter layers stay in the level.

Placing a prefab in the editor creates a linked group with unique actor names. Use **Ungroup** to edit the roots separately. Common internal targets such as `click:Door.toggle`, `face`, `follow` and `path` follow renamed actors. Check custom scripts and outside targets after placement. Select the group and choose **Refresh copy** or **Refresh family** to read the saved source again. On a child, select **Pose**, **Model + tint** or **Properties** to keep those local values when refreshing. Pose preserves the transform. Properties includes materials and game logic. Ctrl+Z reverses the whole refresh.
The source file must stay inside the project. The saved actor names, types and parent links must still match. Structural changes and placements from older builds can block a family refresh. Place a fresh copy if the hierarchy changes.

## Design the game interface

Open [Wayfinder](Wayfinder.forge) and choose **HUD**. It uses the Cloudpass landscape. The player can open a field guide and collect seven lights to unlock a button that lights the beacon. Follow the trail in Play with WASD. Right-drag to look around. Press G or click **Field guide**. At seven lights, press F or choose **Light the beacon**.

- Drag a widget from the palette to place it. Click a tile to add it at center. Select a widget in the tree or on the canvas. Hold Ctrl when selecting a child to move the panel. Drag handles to resize. Shift bypasses snapping. Arrow keys nudge by one design unit or ten with Shift. Escape cancels a drag.
- The eye toggles visibility. Lock a panel to protect it and its children in the designer. Duplicate copies a whole subtree. **Order** controls stacking among siblings. Higher values draw later. Buttons receive clicks from front to back. Labels and panels let pointer events through.
- Select a dot in the anchor grid to pin the widget to a corner, side or center. The current position stays fixed as the offset changes. Click the parent name beside **Order**, then pick a panel in the tree or **Move to screen root**. Children use their parent's bounds.
- Switch among **Fit**, **Desktop**, **Tablet** and **Phone**. The **Safe** guide marks an inset for checking edge spacing. **Preview** hides selection and layout aids. Portrait edits to position, size and anchor create a separate layout. **Use default** clears that override. Content, hierarchy and appearance apply across sizes.
- Start Play in **HUD** to use the selected aspect ratio. Press F9 to cycle layouts without restarting the game. When the side margins are wide enough, the controls move to the left and **Live bindings** shows current values and visibility on the right. Inspect switches to the full window. The preview uses the desktop runtime and mouse input.
- Confirm text fields with Enter or the check mark. **Preview data** tests a variable in the designer. Try `score` with value `7` to reveal the finish button. **Clear** returns to the original value. Preview data never changes saved variables or Play.
- Select **Logbook**, then **Edit logic** to open its click event in Logic. A visible **Free cursor** button releases mouse capture in first-person and follow cameras. Dialogue and end screens take priority.
- Try `health bar 7 top right`, `score bottom left` or `map upper right` in **Local widget suggestion**. **Suggest** classifies the prompt on the CPU. Choose **Add** to place the proposed widget. Edit its value and caption to match your game.

The palette includes Panel, Label, Meter, Pips, Button, Radar, Compass, Reticle and Counter. Radar plots tagged objects north up with the camera direction in teal. Compass follows the view. A meter or row of pips takes two expressions in **Value**, such as `player.hp,3`. Labels and counters interpolate expressions in braces. **Show if** accepts conditions such as `score>=7`.

These commands add a panel with a counter and a button that increments it.

```text
+ text Status widget:panel at:0,0 offset:31,31 extent:255,153 #142139
+ text Points widget:counter at:50,0 offset:0,17 extent:205,47 text:"{score} points" #ffcd57 >Status
+ text Earn widget:button at:50,100 offset:0,-17 extent:205,49 text:"Add point" click:score+1 cursor #70efd3 >Status
```

`at` specifies horizontal and vertical anchor percentages. `offset` and `extent` use design units scaled to the available area. `phone` stores both anchor percentages, both offsets, width and height for tall screens. Legacy screen text and bars keep their original rendering until converted in the widget tree.

## Sculpt a playable landscape

Open [Cloudpass](Cloudpass.forge) and choose **Terrain**. The valley starts with ten editable strokes. The first three raise hills. The next two carve a river. A flat path and four coats of paint finish the trail. Press **F5** and follow the seven gold lights. **Escape** returns to the editor.

- Click **+** in Landscape to create flat ground at the camera target. Click the relief map to pan. **Top** looks down and **Fit** or **F** frames the landscape. **Isolate** hides the other objects while you work. **Contours** draws through the scene at the selected interval. The gold lines mark every fifth interval. Both views are temporary.
- Select **Raise**, **Lower**, **Flatten**, **Smooth** or **Restore**. Drag the profile or use the falloff presets. Flatten samples the initial height unless you specify a target. Restore blends the surface back toward its procedural height.
- Paint **Rock**, **Grass**, **Soil**, **Sand** or **Snow**. These refer to the five material slots in `layers`. **Erase** restores automatic material blending. Hold Shift at mouse-down to reverse Raise or Lower, sample a Flatten height or erase paint.
- Drag on the terrain. Each point gets the strongest coverage within a drag. Release to commit one edit or press **Escape** to cancel. **Ctrl+Z** and **Ctrl+Y** undo and redo a whole stroke. Scatter placement refreshes on release. Play uses the edited mesh for collision.
- Click a stroke in the stack or **Ctrl+click** its footprint. Repeat to cycle through overlapping strokes. Drag a gold control point to preview a new route. Release on the ground to reshape the stroke or press **Escape** to discard it. Use the eye to mute a stroke and the frame icon to center it. Change its brush and press **Update** to reuse the same path. **Apply earlier** and **Apply later** change its order. **Delete** removes its entire path.

Try `raise ridge radius 7 height 3`, `flatten height 0` or `soft beach radius 3 strength 85` in **Local brush suggestion**. **Suggest** uses a signed 8-bit classifier on your CPU to choose a brush. Settings use whole numbers. A suggestion leaves the scene unchanged until you draw.

Use `help terrain` in Output Log for the command syntax. Run each line on terrain named Highlands.

```text
brush Highlands raise 5 3 .75 0,0 7,3
brush Highlands flatten 5 1 .7 @1 0,0
brush Highlands sand 2 .9 .75 0,0 9,3
```

The first number is radius in scene meters. The second is the height change for Raise or Lower and the strength from 0 to 1 for other brushes. The third is falloff from 0 to 1. Flatten also takes an `@height`. Each `x,z` is a point relative to the center along the terrain axes. Heights are offsets from the terrain origin. The terrain grid sets the smallest detail the mesh can represent. The editor limits the radius to at least one grid cell.

## Light a level

Open `Span.forge` and choose **Lighting** or press **Shift+8**. Press **C** to compare the view you opened with the live scene. Choose **Moonlight** in the shelf and drag across the viewport to move the divider. Press **Esc** to resume editing.

- **Capture A** replaces the reference with a still image of the current view. **Compare** returns to that camera. The right side stays live. Resizing the viewport refreshes the reference. The reference lasts for this editing session in Lighting.
- Click a fixture in the mixer or a colored marker in the scene. **W**, **E** and **R** switch between move, rotate and scale. **F** frames the selected light. **Guides** hides the handles and range outlines for a clean view.
- **Point**, **Spot** and **Area** create lights above the camera target. The fixture inspector changes the type, output, range, color, transform and beam or panel size. **Aim at surface** turns a spot or area light toward the next mesh or terrain pick. A miss can fall back to the ground plane. **Esc** cancels. Picking uses the editor's selection geometry.
- **S** solos one fixture. **M** mutes it. **Reset** clears both. These controls leave sunlight, emissive materials, saved visibility and Play alone. **Enabled** changes saved visibility. **All fixture power** adjusts every light together, including hidden ones. Each adjustment takes one undo.
- Select **Sky** for atmosphere, color grading and the length of a day in Play. Zero keeps the hour fixed. Drag the time strip to change the saved hour. **Preview day** advances the sun without editing the world. It uses the configured day length with a one-second minimum or a 37-second cycle when the hour is fixed. **Set time** keeps the displayed hour. **Stop cycle** restores the authored sky.
- Click a look to apply it in one undo. **Relight locally** uses the offline signed 8-bit classifier to choose from Dawn, Daylight, Overcast, Golden, Twilight, Moonlight and Noir. Try `a moonlit harbor`. The looks set sky, atmosphere and grading parameters. They preserve weather effects, camera settings, the day length, custom fog falloff and individual fixtures.

The Output Log accepts the same requests and can scale lights by name or scene layer. `lightidea` returns a short suggestion without applying it. Use `help light` for the command list.

```text
lightidea warm evening
relight warm evening
lightgain 1.25 layer:Light_Rig
undo
```

Build with `hc build hc/test/edit/lighting_test.amni -o lighting-test` and run `./lighting-test fresh-output hc/apps/editor/Span.forge` with an unused output folder and a graphics device.

## Scene layers

Open `Span.forge` in Level. Choose **Layers** beside Outliner or press **Ctrl+L**. Click **S** beside Gatehouse and choose **Frame**. **Show all** or **Ctrl+H** restores the Level view.

- The eye beside a layer hides its members in Level. **S** isolates one layer. Click **S** again to restore the previous visibility settings. Solo takes priority over hidden layers, including overlapping members. These choices stay in the current editor session. Play and other workspaces use the full scene. The Outliner eye still changes saved gameplay visibility.
- **Select** picks movable members for multi-editing. Shift adds them to the current selection. **Ctrl+A** selects the active layer while this panel is open. **Frame** fits the layer without changing the selection. **List** filters the Outliner to all members so you can inspect individual terrain, water, scatter and camera actors. Use **Clear** to leave the filter.
- Select actors in the viewport or Outliner and choose **New layer**. A selected group adds its current actor descendants. Names accept up to 31 letters, digits, dashes and underscores. Spaces become underscores. Choose **Add** or **Remove** to update a layer. One actor can belong to several layers. **Edit** lets you rename, merge into an existing layer or delete just the layer. Ctrl+Z and Ctrl+Y undo and redo each batch.
- **Smart layers** update from actor properties. Filter by title or describe the actors with `glowing objects`, `moving actors` or `collectibles`. The local CPU classifier suggests a category. Use the row controls to act on it. A pickup is an actor with a touch event that awards score or gold and removes the actor. Only populated layers appear.
- Custom memberships use `sets:Bridge,Accents` in the scene. Terrain textures keep their separate `layers:` field. If any change exceeds an actor's property capacity, the batch stops before writing. Use this editor and player together when loading scenes with the new field.

### Working from the Output Log

`layers` lists counts. `layers glowing objects` returns a short list of names and a selector. Automatic names start with `@`. These queries run locally and work while agent edits are paused.

```text
layers
layers collectibles
ls layer:@Lights
layer add Beacons Cool Warm
layer add Beacons Trim*
layer remove Beacons Warm
layer rename Beacons Signals
ls layer:Signals
layer delete Signals
```

A selector works anywhere an actor pattern is accepted. For example, `= layer:@Lights power:7` edits the brightness of all matching lights. Save the scene to keep named layers.

## Build a layout

Open [Prism](Prism.forge) with `hc hc/apps/editor/editor.amni hc/apps/editor/Prism.forge`. Press F5 and steer the explorer through all seven gold shards. Escape returns to the level. The towers, markers, sockets and shards use the same array command available in the Output Log.

In **Level**, Ctrl-click to toggle objects. Alt-click a part in the viewport to select its nearest group. Ctrl+Alt-click toggles a whole group. Shift-click adds in the viewport or extends a range in the Outliner. Drag right to select enclosed bounds or left to select overlapping bounds. Ctrl+A picks visible movable entries in the current Outliner list. Escape clears the selection.

| Control | Action |
| --- | --- |
| W | Drag an axis, a colored square for its perpendicular plane or the white center for the camera plane |
| E | Rotate around the shared pivot |
| R | Scale on one axis. Drag the center or hold Shift for uniform scaling |
| Snap | Snap position, rotation or scale. Wide windows show an increment menu beside the switch |
| F | Frame the selection or the whole array preview |
| Ctrl+G, Ctrl+Shift+G | Group selected roots or dissolve a plain group |
| Ctrl+D, Delete | Duplicate or delete the selection with its children |
| Ctrl+Z, Ctrl+Y | Undo or redo one operation |

**Multi-edit** moves the pivot, aligns outer bounds or centers and distributes three or more roots with equal gaps. Click a material in **Content** to apply it throughout the selection. Children of selected parents follow once. Moving a root also moves its pose keys. Grouping rejects transforms that would require shear. Groups with events or animation stay intact when using Ungroup.

Select an object or group and choose **Array**. Try **Suggest** with `row of 7 along Z every 2`, `grid 3 by 5 spacing 2`, `ring of 13 radius 11` or `stairs 9 rise 2 run 3`. A local classifier recognizes four layouts and reads whole numbers. Press Enter in the field to request a preview. Adjust details in the fields or drag a teal dot. The gold anchor stays fixed. A ring starts at its positive Z edge. Count includes the original placement. Forge allows up to 99 placements and 7,000 new objects per batch, including children.

**Fit** frames the preview. The editor draws mesh copies before committing. Lights and gameplay objects take effect after **Create copies**. Check any references to named objects in event text because they keep their original targets. Escape cancels a drag or closes the preview. One Undo removes a committed batch.

Run these commands on a blank level to create and group a row. For a ring, use `array Post 13 ring 11` in place of the row and alignment commands.

```
+ cube Post @0,1,11 *1,2,1
array Post 5 3,0,0
align Post* x space
bundle Post*
```

Use X, Y or Z in lowercase with `min`, `center`, `max` or `space` for alignment.

## Play Lab
Open [Watchtower](Watchtower.forge) in the editor and press **F6**. Collect three sun seals, defeat both wardens and touch the blue flame beyond the gate. Cast with F or the mouse. Use H to spend a healing herb. K saves in the project folder and L restores the checkpoint. Project previews disable saves.
- **Frames** records up to 257 frame intervals with update and scene CPU times. Drag over a bar to inspect a frame. The line marks the 60 Hz budget. **Fence** waits for queued GPU work and changes timing. **Save CSV** writes a new numbered trace beside the scene. The packet column counts cumulative bytes.
- **Logic** works with expanded visual events. Open Power, select Core and its key.F event in Logic, choose Charge and set **Break before this node**. Start play from Logic and press F. Step through the write and branch or continue. The breakpoint watches one event at a time. Rewiring the graph invalidates it.
- **Network** replays local snapshots of the player position with simulated delay and packet loss. Delay uses simulation ticks at 60 Hz. This diagnostic opens no network connection.
- **Scene** shows guard activity and distant scenery skipped during play. Use the camera presets to inspect Muse and compare her hair with and without the fine strands. Stopping play restores the previous strand setting.
Add `remember:3.7` to a character with `chase:Muse,2.3,9` to search the last seen position for 3.7 seconds. On decorative ghost actors, `drawdist:19,3` starts drawing within 19 scene units and keeps them visible to 22 units. This leaves simulation and shared assets in memory.
### Check and export
**Export → Check scene** checks model files, prefab links, material graphs, visual events and named movement targets. The Output Log lists findings. The local command is `audit`. When sharing the scene with an agent, use `delta` and put `guard ID` on the first line of the next command batch with the returned ID. Forge rejects that batch if the scene or document changed. The check covers scene data and excludes external file changes.
Desktop exports use separate folders. Native max uses `ship/desktop`, Native 60 uses `ship/native` and Performance uses `ship/fast`. Run the exported player without a scene argument to apply its `forge.profile`. The `FORGE_FAST` environment override wins. Web exports stay in `ship/web`.
## Inspect a running game

Use **F5** or **Play** to start. If the game captures your mouse, use **Shift+F1** to release or recapture the cursor. Games with a visible cursor button hide the playback bar during play. Press **Shift+F1** to show it and again to return input to the game. The playback bar shows elapsed time and the physics tick number. Cycle the speed control between full, half and quarter speed. **Restart** begins a fresh run from the editor scene.

| Key | Action during Play |
| --- | --- |
| F7 | Pause or resume the simulation |
| F9 | Cycle screen sizes in HUD play mode |
| F10 | Pause and advance exactly one physics tick |
| F8 | Switch between player control and the inspection camera |
| Escape or F5 | Stop and restore the editor scene |

In **Inspect**, click an object to check its position and movement type. Use F to frame it, right drag to orbit, middle drag to pan and the wheel to zoom. The inspector also shows the score, actor count and recent game events. Inspect while running or paused. **Return** restores the game camera. Active audio can continue while the simulation is paused.

## Workspaces

Open [Skyrail](Skyrail.forge) with `hc hc/apps/editor/editor.amni hc/apps/editor/Skyrail.forge`. Press **Play** and stay on the ferry. Press **F** once each time a relay prompts you to connect. Three connections win. Press Escape to return. Select **Ferry** and open **Sequence** to edit the route.

In a wide window open **Views** to jump to Overview, Terminal or Airship. **Save current view** adds a bookmark. Rename it in the Outliner. Select a bookmark to enable **Update selected view**. The editor opens at the first bookmark or the first camera key if there are no bookmarks. The player keeps the in-game camera. Save the scene to keep your bookmarks.

Open [Sunspire](Sunspire.forge) with `hc hc/apps/editor/editor.amni hc/apps/editor/Sunspire.forge` for the Logic and Material examples below. **Level** edits the scene. Use **Story** for conversations and quests.

### Logic

Try **Local draft** with `Press F to win after 5 points`, `On touch heal 2`, `On cue heal 3`, `On leave hide`, `Click to toggle visibility` or `Every 3 seconds spawn a coin`. Review the proposed cards. **Apply** adds a new event. **Replace** overwrites that event's actions. **Discard** keeps the original. Press Ctrl+Z to undo a change. Play uses the saved or applied graph.

The local classifier selects one of 15 built-in behaviors. It recognizes a single trigger and action plus optional whole numbers. Without a trigger it uses the selected event. It constructs actions from fixed templates and never executes the prompt. Ambiguous matches can produce an unwanted proposal. A weak match produces no draft. The classifier uses no API, model download or network connection.

Select **Star**, open **Logic** and choose **Press F**. Press Play, use F once and stop with Escape. Check marks trace the last execution through the message branch. Repeat with three presses to follow the win branch. The header shows the trigger count and score on larger screens. Editing the event hides its old trace.

Choose an event on the right. Pick an action to append it or select a card to insert after it. Drag an output pin onto the action that should run next. Drag cards to arrange them, right drag to pan and use the wheel to zoom. Positions are temporary. The event and ordered actions save on the object. Select a branch to change its comparison and threshold or a message to edit its text. Apply commits a typed field. The graph displays the first conditional split. Additional guards follow Forge's ordered action rules.

### Material

Select **Meridian** and choose **Material**. Pick the base or layer input and a texture thumbnail. Drag a number horizontally to change it. Drag its output pin to a surface socket to swap inputs of the same type. Right click to clear an input. Copy a surface, select another mesh and paste to transfer its appearance. This graph edits Forge's built-in material channels.

### Procedural materials

Open [Crucible](Crucible.forge) and choose **Material**. The three spheres use Caldera, Turquoise and Gilded. Press **F5** to play. Walk along the bridge to collect the three shards and press **F** to ignite the forge.

1. Pick a mesh in the viewport or choose **Meshes**. **Solo** isolates the mesh and focuses the camera. Toggle it again to restore your view. Click a preset to apply it. **Restore original channels** removes the graph and reveals the mesh's earlier textures. Dropping a new base texture from Level replaces the graph. Both changes support undo.
2. Choose **Local** and type `rusty copper`. **Suggest** uses a CPU classifier to select one of twelve editable recipes. Review the swatch and click **Apply**. The command equivalents are `matidea rusty copper`, `matset Crucible rusty copper` and `matset Crucible off`. A paused agent can still preview recipes.
3. Select a node. **Add node** opens the list of patterns, adjustments and combinations. New filters use the selected node as their first input. Drag from an output dot to an input. Right-click an input to disconnect it. The **Node** inspector also lets you route a value directly to one or more outputs. Forge rejects cycles.
4. Drag a card to move it. Use **Ctrl+D** to duplicate a node or **Delete** to remove one. Pan with the middle mouse button and zoom with the wheel. **Fit** frames the graph. **Arrange** sorts nodes into columns by dependency. **Ctrl+Z** undoes an edit. Node positions travel with the mesh.
5. Under **Surface**, select a color stop and pick a swatch or adjust its RGB channels. Base color samples the ramp. Height drives normal and occlusion. Roughness and metallic use the connected values as masks. Emission multiplies the base color by its mask and uses the emission slider for intensity. Tiling uses tenths.
6. Open **Project** in the viewport toolbar. Name the graph using letters, digits, underscores or hyphens and choose **Save as new**. This writes `Content/Materials/<name>.hmat` and preserves existing files. Choose a saved swatch to apply an independent copy to a mesh. The level embeds the graph, so the player needs no external recipe file.
7. Under **Maps**, choose 256, 512 or 1024 pixels and **Export PNG maps**. The four files appear in the project folder with a shared prefix. The packed map stores occlusion in red, roughness in green and metallic in blue. The emissive map contains the masked color before the intensity multiplier.

Graphs support up to 17 scalar nodes within each mesh's 480-byte property budget. Long scripts and other gameplay properties can leave less room. The editor and player bake 256-pixel maps on the CPU, share identical results and reuse texture storage. Changing card positions leaves the texture cache intact. The graph supports the listed operations and five output sockets. It does not compile custom shaders.

### Pull focus between moving subjects

Open [Clockwork Sky](Orrery.forge) and press **Shift+C** or select **Sequence → Lens**. **Ctrl+K**, `rack focus` and **Enter** opens the same panel. Press **Space** to watch focus travel from the blue planet to the sun and back through the moon. Press **F5** for the game and **F** after the alignment cue.

- **Select a shot.** Click its thumbnail or use the left and right arrows. Drag empty space on the graph to scrub. Release next to a camera key to snap to it. **Esc** during a drag restores the original time. At an intermediate time press **K** or **Add key** to capture the current framing and lens. A new key starts with the sampled focus distance.
- **Focus on a surface.** Press **P** or use **Pick subject**. Hover over a rigid mesh and click to retain that point as it moves. Press **Esc** to cancel. Picking between keys creates a camera key. **Aim** also turns the camera toward the point. **Manual** holds the current distance. The saved distance takes over when the target is missing, hidden or behind the camera. Pick again after renaming a subject or reshaping a mesh. Skinned models, morph targets, internal glTF animations, terrain, plants and water do not participate in picking.
- **Set the optics.** **World** inherits the level's `dof`. **Physical** gives the key its own controls. Pick a sensor height and focal length in millimeters. The camera uses vertical field of view. The output gate sets the aspect ratio. Smaller f-numbers increase blur outside the focus plane. **Bokeh** weights bright highlights. Exposure remains a lighting control.
- **Edit the curves.** Click a dot to cue its shot. Drag a teal dot up to focus farther away or down to focus closer. While tracking, **Offset (in)** moves the focus plane along the camera axis. **Reset** returns it to the picked point. Drag an amber dot up to widen the iris or down to close it. Release to commit a single edit, press **Esc** during the drag to cancel or **Ctrl+Z** afterward to undo.
- **Read the graph.** Teal shows focus distance. Amber shows the entrance pupil diameter in millimeters. Each track uses its own scale. Smooth, Linear and Curve interpolate reciprocal focus distance and aperture radius. Cut holds the outgoing settings. In Keys, select Curve to edit the easing handles.
- **Compare lenses.** At a camera key choose a preset or type `soft bokeh`, `portrait headshot` or `deep focus` in **Lens assistant** and press **Preview**. Drag the divider to compare the original frame on the left with the proposal on the right. Toggle **A/B** for the full preview. **Apply** changes this key. **Apply all** updates the whole camera track in one undo step and preserves focus targets. **Cancel** or **Esc** discards the proposal. The quantized classifier selects among seven presets on this device.
- **Render.** Select **Render** and choose **Save still at playhead** or **Render sequence**. The comparison, graph and guides stay out of the PNGs. Save the level to keep authored keys.

A shot can carry `iris:1.3,24,.77,.57` for f-number, sensor height in millimeters, fallback distance in meters and highlight weight. An optional fifth `iris` value stores the signed focus offset in meters. `rack:Ocean,0,0,.43` tracks a point in Ocean's local coordinates. `aimlock` makes it the camera target too. The shot's existing field of view determines focal length. The renderer limits the blur radius to 24 pixels.

### Direct camera moves

Open [Sunspire](Sunspire.forge) and choose **Sequence → Director**. Click a storyboard thumbnail to cue a camera key. The amber border follows playback. Each card shows the shot name, start time and transition toward the next key. The last key holds its framing. Page arrows show more shots. The refresh button rebuilds the visible thumbnails.

Choose **Pilot** to frame a shot. Right drag to orbit, middle drag to pan and scroll to move closer or farther. **FOV** changes the vertical field of view in degrees. You can also select a saved view or ask the local shot assistant to preview one change such as “sweep left” or “crane up.” The assistant scores nine framing options on this computer. It sends no prompts to a server and makes no paid calls.

**Watch** plays the proposed move while the source key remains selected. Drag the slider to inspect a frame. Adjust the duration with **Seconds**. The preview uses a smooth transition from the current framing to the proposed endpoint.

**Replace key** updates the current key. **New key** records the preview at an empty time. **Insert move** starts at the current camera pose and adds the preview as a new endpoint after the chosen duration. Later camera keys shift forward. **Cancel**, Escape or moving the playhead discards an unrecorded preview. Save the scene to keep recorded changes.

Choose **Cut** to hold the shot until the next camera. **Smooth** and **Linear** blend between keys. Choose **Curve** and open **Keys** to adjust the easing handles. Edit **Seconds** and click **Ripple** to change the interval and move later camera keys together. Ripple and Insert move reset the render range and leave object timing unchanged. Each operation has one undo step. Choose **Render this interval** to set In and Out and open Render.

### Render stills and sequences

Open [Sunspire](Sunspire.forge), choose **Sequence** and click **Render** above Playback. Drag the ruler to preview the camera. Choose landscape, scope, square or portrait and check the edges with **Rule of thirds** and **Safe areas**. Guides, the game HUD and editor controls stay out of exported images. The displayed pixel dimensions include the chosen crop.

**Save still at playhead** writes a PNG from the current shot. For a sequence, choose the frame rate, scrub to the start and click **Mark in**. Scrub to the end and click **Mark out**. **Render sequence** starts on In and stops before Out. The teal strip on the ruler marks the range. In **Camera keys**, click a name to visit that view or **Range** to mark its interval. **Reset** uses the last key as Out or the visible timeline length if there are no timed keys.

The renderer samples camera and object tracks directly at each frame time. A take is a visual preview. Gameplay, event cues and audio stay off. Environmental effects use the preview simulation and can vary between captures. Press Escape or click **Cancel** to keep completed frames. Each export creates a new folder under `Renders` beside the project scene. Use **Copy output path** to locate the numbered PNGs and `take.txt` with dimensions, frame rate, start time and completion status. Import the images into a video editor at the recorded rate.

### Sequence

Choose **Run** or drag across the ruler to preview. **Repeat** loops this preview. Scrubbing never fires gameplay events. Click a diamond to inspect a key. Drag it to change its time. The arrows beside Run step between keys. Use the zoom controls to change the visible time range. Scroll the track list when it overflows.

Select the Ferry track, turn **Preview** off and enable **Paths**. Drag a square in the viewport to move a key in the camera plane. Use the fields on the right for precise coordinates. Press Escape during a drag to cancel or Ctrl+Z afterward to undo.

Select the 2.50 second key. Choose **Smooth**, **Linear**, **Hold** or **Curve** to control motion toward the next key. Drag the teal and amber handles to adjust the cubic Bézier timing. Horizontal movement controls time. Vertical movement controls progress. The same curve drives position, scale and rotation. Camera keys use it for position, aim and field of view.

Teal diamonds mark events. Enable **Fire cue** on an object key. **Edit logic** opens the object's **Sequence cue** event. In Skyrail, reaching each relay opens a two-second window to press F. The prompt uses the Ferry's `on.cue` handler. In a scene file, `cue:arrive` calls `on.arrive`.

For a camera shot, set the playhead and choose **Use camera pose** or turn Preview off. Position the view and click **Camera key**. For an object, select it and use **Apply pose to object** to start from its current animation pose. This changes its base transform. Move, rotate or scale it and choose **Object key**. Recording at an occupied time replaces that key. Dragging one key onto another is rejected.

**Play at game start** runs the sequence during gameplay. **Restore** returns to the usual camera and original transforms. **Hold end** keeps the final pose and camera. **Loop game** repeats the sequence. Ordinary animated objects and attached colliders move on the physics tick. Platforms can carry the player. Triggers can fire on entry and exit. Player characters, cars, dynamic bodies and AI walkers keep their simulation controls. Tracks on those actors are visual and do not emit cues.

Save writes camera keys as `shot` rules and local transforms as `pose` rules parented to objects. `ease:x1,y1,x2,y2` stores the two normalized handles. The world uses `cinema`, `cinehold` and `cineloop`. Camera bookmarks use `bookmark:x,y,z,fov` for the target and vertical field of view in radians. These edits run locally with no model requests.

## Start from a finished game

`new` builds a complete game that already plays, wins and loses:

```text
new village theme=snow houses=9
auto 60x3
```

| Game | You |
| --- | --- |
| `platformer` | jump across gaps and past enemies to the goal |
| `village` | talk your way through a stolen lantern story with several endings |
| `mystery` | question people, gather clues and name the thief |
| `heist` | sneak past guards, take the star and choose what to do with it |
| `shooter` | shoot down every drone in the arena |
| `survival` | feed the fire until dawn |
| `defense` | build turrets and hold the keep |
| `racer` | drive laps against the clock |
| `runner` | dodge and jump until the time is up |
| `puzzle` | push crates onto plates to open the way |
| `maze` | find the key and the way out |
| `island` | explore and collect every gem |
| `boardwalk` | follow the planks across the water and collect the gems in Harbor Lights |

The reply lists the knobs each game has, such as `steps=5 foes=1 lives=3`. Eight themes change the surfaces, plants, sky and light together: meadow, dusk, autumn, snow, desert, night, volcanic and neon.

`levels platformer theme=dusk | maze size=11 | shooter` writes three games that lead into each other. End a part with `?score>=9 >Name` to send good players another way. Levels you have edited are never overwritten.

`auto 60x3` lets a robot player try the game three times and reports wins, stuck spots and story parts nobody reached. The robot is a quick check and does not win every game on every try.

`gen maze 9x9`, `gen dungeon 7`, `gen town 7`, `gen house`, `gen car` and `gen blaster` add a finished place or thing to any scene.

`+ build Home build:house` adds one real-size building or prop. The choices are house, hall, tent, fire, well, stall, cart, bench, lantern, fence and track. On a cube, words such as `build:wall`, `build:pillar`, `build:door`, `build:table` and `build:shelf` model the shape to fit the box.

## Shape a path

Try `new boardwalk` and `sel WalkP2`. Pick a numbered blue point and drag a move arrow. The planks follow the bend. Undo restores the whole drag. **Add point** extends the path. **Close loop** connects the ends. **Reflow** redistributes the pieces. The gems have their own path named `Gems`.

The **Add → Splines** menu has a coin trail, a boardwalk and a stone ring. Agents can make their own with one command per path.

```text
spline Trail 17 -7,1,1 -3,1,-2 2,1,2 7,1,-1 + coin
= TrailP2 @-3,2,-4
spline Walk 35 span -7,.1,1 -3,.1,-2 2,.1,2 7,.1,-1 + cube *2,.2,1 tex:planks
spline Ring 27 loop -5,0,0 0,0,-5 5,0,0 0,0,5 + plant plant:rock
```

Supply a name, piece count, optional `span` and `loop`, then local x,y,z points in meters. After `+` give a prop, part or definition and its properties. Use 2–500 pieces and 2–50 points. Loops need at least three of each. Leave out the repeated endpoint. The curve samples by distance. A span rotates and scales each piece along its local Z axis to join consecutive samples. Rectangular pieces can leave small wedges at tight corners.

The group moves as a unit. `TrailP1` is its first handle and `Trail_*` selects its pieces. Each piece keeps its own material and game actions. Moving a point recalculates positions, plus rotation and depth for spans. Save and reopen a scene to keep editing the path.

## Tell a story that branches

![A villager offers a quest](docs/story.jpg)

```text
+ npc Mara @2,0,0 #7a4fa3 talk:Mara
beat Mara Mara: Will you help? | I will ;quest=Lamp >Brave | ?gold>=20 Take this ;gold-20;win="Friend" >Paid | Goodbye
beat Brave Mara: The camp is north of here. | On my way
beat Paid Mara: You are too kind.
quest Lamp Bring the lamp ?lamp>0 ;gold+5
```

A beat is something said followed by choices. A choice can need a condition, change the game and lead to another beat. Quests appear on screen and finish by themselves. `story` finds dead ends and beats nothing leads to, and the **Story** view shows the whole tree. Games can be saved and loaded with `save=slot` and `load=slot`.

## Build a scene in text

One command per line. This is the whole camp in the picture:

```text
clear
sky hour:15.5 clouds:.35 haze:.7
+ terrain Land *160,1,160 height:17 bumps:4 seed:9 flat:20 lush:1
+ water Sea @0,-.6,0 *700,1,700
+ scatter Trees *150,1,150 use:tree count:60 flat:14 sand:.5
+ scatter Rocks *150,1,150 use:rock count:40 flat:5
rep 3 + cylinder Log{i} @3,.15,{i*.3-3} *.24,1.3,.24 ^0,{i*50},90 tex:bark
+ light Glow @3,1,-2.7 #ff8030 power:6 range:9
+ person Ranger
cam 5,2.6,8 0,1,-1
shot
```

Turn it into a sunset with a bigger forest and a blue jacket:

```text
= Ranger @2,0,1 #2a6bd8
= Trees count:90
sky hour:18.7
```

| You write | It does |
| --- | --- |
| `+ cube Crate @0,1,0 *2 ^45 #a63 tex:wood body:20` | Adds a 20 kg wooden crate |
| `= Crate @3,0,0` | Changes it |
| `- Crate` | Removes it |
| `rep 5 + cube Step{i} @{i*2},{i},0` | Adds five steps |
| `def coin torus #ffc21a spin:90 touch:score+1;kill` then `+ coin @2,1,0` | Makes a reusable part |
| `ls`, `look`, `shot` | Lists the scene, says what is on screen, takes a picture |
| `sim 3 W+Space,1` | Plays three seconds with those keys and reports what happened |
| `+ door D @0,0,-5`, `+ key K @3,1,0` | Adds a ready-made part that already works |
| `ship`, `ship native`, `ship fast`, `ship web` | Build Native max, Native 60, Performance or web output |
| `help motion` | Shows the exact words for a topic |

## What is inside

- **Picture:** physically based materials, 43 scanned or painted surfaces with real depth, bounced light indoors and outdoors, soft shadows, reflections, volumetric haze, clouds, water, bloom, auto exposure and smooth edges. Quality adjusts to the computer in games and can be set with `sky quality:0` to `3`.
- **World:** terrain with grass, sand, rock and snow, scattered trees and rocks that switch to simple versions far away, weather, time of day and night skies with stars. `top:snow` and `top:mossy` settle on anything that faces up.
- **People:** dressed adults who stand, walk and run, each made from sliders you can change. See below.
- **Physics:** weights, hinges, ropes, cars, triggers and characters.
- **Game rules:** touch, hit, key, timer and score events with actions, health, enemies that chase or patrol, path finding, dialog, menus, sound and particles.
- **Files:** drop in glTF or GLB models, WAV or OGG sounds and pictures. Save a model again in Amni-CAD or Blender and it updates in the scene.

## People

`+ person Mara` adds one of the cast by name: Mara, Theo, Priya, Dmitri, Kenji, June and eight more. Change anyone with words such as `hair:#333 height:1.8 weight:.4 smile:.5`. Hair turns gray with age until you pick a color. `help people` lists every word.

In the window select a person and press **Shape**. The Look, Face and Body tabs hold the sliders. Drag the blue dots on the person to pull a jaw, cheek, shoulder or hip straight to where you want it. **Surprise me** makes a new person and **Start over** goes back to the cast member. Each drag is one undo.

Eight dressed adults in the `kit` folder play the cast. Holo and Dex wear Waystone climbing outfits with a harness and gloves you can switch off. Abe is a blacksmith, Ben is a space pilot and Cal is a sea captain. Their clothes are cut from flat pattern pieces, then sewn and draped on each body with Figura. Ada, Bea and Cleo are villagers. Each has their own face, clothes, skin and hair, and `kits/cast.txt` says who plays whom.

## Ask for changes

The agent gets one short tool description. Use `help all` for the longer guide or ask for one topic such as `help spline`. Batch lines in one `do` request.

Use `delta` to mark the current scene. If it replies `delta 1`, ask for `delta 1` after an edit. The reply contains the next mark and only the changed local rows. A plus means added, a tilde means edited and a minus means removed. A rename removes the old name and adds the new one. If nothing changed, the mark stays the same.

Marks compare the text of individual objects at Forge's save precision. They exclude the camera, selection and event log. Large changes return a count. Use `delta 1 full` to fetch every row or `ls Name*` for a subset. The last seven marks share a session across agents. Get a new mark when the editor restarts, the file changes or a mark expires.

## Fewer tokens for agents

Local measurements against commit `05321954` with the same tokenizers on both versions.

| Text measured | Qwen 3.5 | Granite 4.2 |
| --- | ---: | ---: |
| Original MCP tool definition | 769 | 788 |
| Compact MCP tool definition | 190 | 187 |
| Village listing after one color edit | 1,848 | 1,720 |
| Changes since the mark | 45 | 45 |

For the tool definition, serialize the first tool in the `tools/list` result as compact JSON in wire order. For the replies, start a fresh editor, send `new village` and `delta`, change `= Hero #47a` and compare the text of `ls` and `delta 1`. Count each string with llama-tokenize using `--no-bos --ids`, without a trailing newline. These counts exclude prompts, transport, the initial mark, any extra help requests and provider caching. They measure payload size. The agent's model and pricing determine its bill.

A finished game costs an agent one line and a short reply. This earlier benchmark covers the original twelve games. It counts that line, a robot playtest request and the reply against the same finished game written out in Forge's own text.

| Game | Things | Template | Written out | Difference |
| --- | --- | --- | --- | --- |
| Platformer | 33 | 61 | 1,390 | 23 times fewer |
| Village | 67 | 55 | 2,288 | 42 times fewer |
| Mystery | 53 | 40 | 1,422 | 36 times fewer |
| Heist | 115 | 52 | 4,706 | 90 times fewer |
| Shooter | 79 | 45 | 3,088 | 69 times fewer |
| Survival | 29 | 56 | 1,173 | 21 times fewer |
| Defense | 14 | 60 | 587 | 10 times fewer |
| Racer | 23 | 55 | 822 | 15 times fewer |
| Runner | 30 | 54 | 913 | 17 times fewer |
| Puzzle | 36 | 43 | 1,446 | 34 times fewer |
| Maze | 91 | 53 | 3,897 | 74 times fewer |
| Island | 23 | 50 | 888 | 18 times fewer |
| All twelve | | 624 | 22,620 | 36 times fewer |

Counted with the Qwen tokenizer. Granite gives 34 times fewer for all twelve.

The camp above and its sunset change, written for Forge and as a Blender Python script that uses the same models and surfaces. The Blender script was written by hand and has not been run in Blender:

| Tokenizer | Forge | Blender Python | Difference |
| --- | --- | --- | --- |
| Qwen | 241 | 2,148 | 8.9 times fewer |
| Granite | 211 | 2,467 | 11.7 times fewer |

A normal reply such as `+9 ~1` is about five tokens.

## Frame times

Best milliseconds per frame while playing in the editor on a Radeon RX 9060 XT. 16.7 is 60 frames a second.

| Starter game | 1280 x 800 | 1920 x 1080 |
| --- | --- | --- |
| Platformer | 11.5 | 15.0 |
| Village | 15.2 | 17.9 |
| Mystery | 16.2 | 16.5 |
| Heist | 14.9 | 19.4 |
| Shooter | 6.9 | 7.1 |
| Survival | 13.8 | 19.5 |
| Defense | 9.7 | 15.0 |
| Racer | 9.6 | 12.2 |
| Runner | 11.0 | 14.9 |
| Puzzle | 6.6 | 7.8 |
| Maze | 17.4 | 21.8 |
| Island | 10.6 | 16.8 |

All twelve run at about 60 frames a second in Chrome on the same card at 1280 x 720. A finished game lowers its own detail when a computer falls below 48.

## Checks

Run `hc hc/test/edit/audio_test.amni fresh-output hc/apps/editor/Echo.forge hc/test/audio/fixtures/v_clicks.ogg` with a fresh directory name. Set `SDL_AUDIO_DRIVER=dummy` to include live stream checks on Linux. The suite checks source routing, stereo output samples, timeline edits, scene persistence, the playable beacon, local suggestions and WAV export.

Run `hc hc/test/edit/layers_test.amni new-output hc/apps/editor/Span.forge` using a fresh output directory name. The checks cover membership, filtering, group transforms, history, templates, offline suggestions, GPU visibility and Play. The timing includes a warm CPU query and a separate measurement of bounding 1,750 actors.

Build `hc build hc/test/edit/projects_test.amni -o projects-test` and run `./projects-test unused-directory`. Use a fresh writable destination for each run. The checks create independent sample and template projects, exercise recovery and validate play previews on a headless GPU.

Build `hc/test/edit/surface_test.amni` and run the executable with an unused file prefix in an empty scratch folder and the path to `hc/apps/editor/Crucible.forge`. The test writes a scene, four PNGs and a project subfolder. It checks graph validation, undo, library operations, texture caching, rendering and the playable objective. Pass `offline` as the sole argument to run just the local classifier tests.

Build `hc/test/edit/effects_test.amni` and run the executable with a fresh scratch file path and `hc/apps/editor/Aurora.forge`. The test writes the scratch file. It checks effect settings, scene persistence, GPU spawn counts, child events, playback, history and the relay objective. Pass `offline` instead of the two paths to run the local suggestion checks alone.

Run `hc hc/test/edit/grove_test.amni scratch.forge hc/apps/editor/Autumn.forge` with a fresh scratch path to check painting, promotion, GPU batches, surface updates, saving and the Ember Vale win. Use `offline` in place of the paths for the local foliage classifier.

Build with `hc build hc/test/edit/catalog_test.amni -o catalog-test`. Run `./catalog-test /path/to/empty-directory hc/apps/editor/Wayfinder.forge` with a fresh writable directory. It creates fixtures and the seven example prefabs, checks import collisions, tests a copied switch and door and verifies that GPU previews leave the level intact. Run `./catalog-test offline` to check local content searches without a project or GPU.

Run `hc hc/test/edit/widgets_test.amni /tmp/forge-widgets.forge hc/apps/editor/Wayfinder.forge` with a fresh scratch path. This checks parent layout, safe insets, portrait overrides, preview isolation, history, button ownership and the Wayfinder win. Use `offline` as the first argument for local widget classification with one warm prompt repeated 10,000 times.

Run `hc hc/test/edit/soil_test.amni /tmp/forge-surface.forge hc/apps/editor/Cloudpass.forge` with a fresh scratch path. The second path enables the Cloudpass isolation and win tests. Use `offline` as the first argument to test just the local brush prompts. Timing covers 10,000 warm repetitions of one prompt and excludes rendering.

Run `hc hc/test/edit/routes_test.amni fresh.forge hc/apps/editor/Citadel.forge` with an unused output path to check navigation, clearance, route planning, history and preview against Play.

Run `hc hc/test/edit/layout_test.amni /tmp/layout-check.forge` with a fresh scratch path. This exercises selection, world transforms, grouping, animation, arrays, history, persistence and offline suggestions. Its timing covers 10,000 warm repetitions of the same grid prompt. To render an interactive preview from the Linux bundle use `EDIT_VIEW=array EDIT_DO="sel Spire" EDIT_IDEA="Ring of 13 radius 11" EDIT_SHOT=/tmp/array.png ./Helium-Forge Prism-Starter.forge`.

To check offline operation on Linux with Bubblewrap, build `hc build hc/test/edit/idea_test.amni -o idea-test`. Run `bwrap --unshare-net --die-with-parent --ro-bind "$PWD/idea-test" /ideas --chdir / /ideas` with the static compiler output. The test has access to the executable and an isolated network namespace. It checks supported and ambiguous prompts, then repeats one rule and one starter request 10,000 times each. The two warm timings measure local classification. They exclude startup, rendering, electricity and any external agent.

Run `hc hc/test/edit/sequence_test.amni hc/apps/editor/Skyrail.forge` to test platform motion, collisions, timed events, curves, bookmarks and a full relay run.

`hc/test/edit/workspace_test` takes a writable scratch file path and optional paths to Sunspire.forge and Prism.forge. The Prism check reloads the expanded layout, wins the game and verifies that stopping restores all seven shards. It exercises both paths of a conditional, execution tracing, material connections, undo, shot timing, animation, save and reload. The first path is overwritten. To render the editor locally set `EDIT_SHOT` to the output PNG and `EDIT_VIEW` to `logic`, `material`, `sequence` or `story`. In Logic, `EDIT_IDEA` supplies a draft to preview.

`hc/test/edit/library_test` checks catalog entries, preview coverage and visible-only picking. For a local interaction check use `EDIT_SHOT=/tmp/forge-place.png EDIT_DO="new blank" EDIT_MOUSE="52,679 52,679,1 533,400,1 533,400 undo" ./Helium-Forge`. The log should show the house added and undone. Set `EDIT_SIZE=1024x640` for a smaller test viewport.

`hc/test/edit/idea_test` checks the starter and theme combinations, example phrases, ties and unsupported requests. It also times 10,000 warm suggestions. `hc/test/edit/spline_test` checks path spacing and editing, save and reload, agent pause, scene changes and a winning playthrough of Harbor Lights.

The tests are in `hc/test/edit`: `edit_test` covers the scene core, `play_test` the language, play mode and events, `story_test` branching, quests and saves, `kit_test` the games, themes, parts and levels, and `people_test` the cast, sliders and dots. `hc/test/gfx/gi_rings_check` covers outdoor bounced light. Each exits with 0 when everything passes. Asset sources are in `kit/CREDITS.txt`.
