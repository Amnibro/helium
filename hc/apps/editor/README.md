# Helium Forge

A game editor and engine in one window. You build with the mouse, your AI agent builds with short text commands, and you both watch the same live scene. Games run on the desktop and in a browser.

![An island camp built with ten lines of text](docs/camp.jpg)

## Start

```bash
hc hc/apps/editor/editor.amni
```

Pick a starter game (platformer, shooter, racer, island or blank), press **F5** to play and **Escape** to stop. Your scene goes back to how it was when play ends.

Forge listens for agents on `http://127.0.0.1:41770/mcp`, on this computer only. To connect Claude Code:

```bash
claude mcp add --transport http forge http://127.0.0.1:41770/mcp
```

The agent gets one tool named `forge`. **Pause agents** in the window stops it at any time.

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
| `ship`, `ship web` | Makes a finished game folder |
| `help motion` | Shows the exact words for a topic |

## What is inside

- **Picture:** physically based materials, scanned surfaces, bounced light indoors, soft shadows, reflections, volumetric haze, clouds, water, bloom, auto exposure and smooth edges. Quality adjusts to the computer in games and can be set with `sky quality:0` to `3`.
- **World:** terrain with grass, sand, rock and snow, scattered trees and rocks that switch to simple versions far away, weather and time of day.
- **People:** a rigged explorer who walks, runs and jumps, plus any animated glTF model.
- **Physics:** weights, hinges, ropes, cars, triggers and characters.
- **Game rules:** touch, hit, key, timer and score events with actions, health, enemies that chase or patrol, path finding, dialog, menus, sound and particles.
- **Files:** drop in glTF or GLB models, WAV or OGG sounds and pictures. Save a model again in Amni-CAD or Blender and it updates in the scene.

## Fewer tokens for agents

The camp above and its sunset change, written for Forge and as a Blender Python script that uses the same models and surfaces:

| Tokenizer | Forge | Blender Python | Difference |
| --- | --- | --- | --- |
| Qwen | 241 | 2,148 | 8.9 times fewer |
| Granite | 211 | 2,467 | 11.7 times fewer |

The `forge` tool description adds about 420 tokens once per session. A normal reply such as `+9 ~1` is about 5.

## Frame times

Best milliseconds per frame in the editor on a Radeon RX 9060 XT. 16.7 is 60 frames a second.

| Starter game | 1280 x 800 | 1920 x 1080 |
| --- | --- | --- |
| Platformer | 12.0 | 16.9 |
| Shooter | 8.5 | 10.5 |
| Racer | 11.5 | 17.5 |
| Island | 14.0 | 19.5 |

The web versions of all four games run at 60 frames a second in Chrome on the same card at 1280 x 720.

## Checks

`hc/test/edit/edit_test.amni` covers the scene core and `hc/test/edit/play_test.amni` covers the language, play mode and events. Both exit with 0 when everything passes. Asset sources are in `kit/CREDITS.txt`.
