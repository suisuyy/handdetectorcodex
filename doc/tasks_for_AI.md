# tasks_for_AI.md
this is tasks doc for AI agent, instead input prompts direct, put the plan here and ask AI to complete unfinished task  (in # new task)  so we can record what we have do with AI agent.

read # overview to understand the project,ensure # common_mistakes not happen, follow the # princple  ,complete # new tasks, then do # post task too

 # new task
(add new tasks here, only human can edit new task, if you are AI, dont edit anything hereread whole file before implmentation)


based on current project function,make the game can controll by user's hand, user can move thier right hand to move main character, use posture to do some special control;



Act as a Senior Game Developer and Vector Artist. I want you to code a complete,HTML5/JavaScript game that is a "Kawaii" clone of the arcade classic 'Raiden 2',there are 10 stages, you need design these different stages, also there are easy and hard mode user can choose, easy is default

### 1. VISUAL STYLE (THE SVG ASSETS)
Do not use external images. Instead, create a JavaScript object called `sprites` containing raw SVG XML strings. You must generate these SVGs based on the following "Kawaii/Cute" aesthetic:
*   **Style:** "Chibi" mechanical design. Thick rounded edges, clean vector looks, no noise/grit.
*   **Palette:** Pastel Pop. Use colors like Hot Pink, Cyan, Lime Green, and Soft White.
*   **The Player Ship:** A cute, stubby, futuristic fighter jet. It should look like a high-tech toy. White body with red and blue accents. Large glass cockpit (very round).
*   **Enemies:** Cute round tanks and floating drones.
*   **Background:** A scrolling clean grid or clouds (keep it simple to not distract).

### 2. GAMEPLAY MECHANICS (RAIDEN 2 CLONE)
Implement the core feel of Raiden 2 with these specific mechanics:

**A. Movement:**
*   Fast, responsive 8-way movement (Arrow keys).
*   Auto-fire is ON (Spacebar).

**B. The Weapon System (CRITICAL):**
The player picks up generic "P" items to cycle through 3 weapon modes. The weapon changes color/behavior based on the current mode:
1.  **Red Mode (Vulcan):** Fires red bullets in a wide fan spread. Leveling up increases the number of bullets and the width of the fan.
2.  **Blue Mode (Laser):** Fires a thick, straight blue laser beam. It does not spread but deals high damage to anything in front.
3.  **Purple Mode (Bend Plasma):** *This is the most important mechanic.* Fires a purple flexible beam.
    *   *Logic:* If an enemy is within range, the beam "locks on" to them.
    *   *Visuals:* Draw this using Quadratic Bézier curves in the Canvas API. The beam should look like a flexible "noodle" connecting the ship to the enemy, bending as the ship moves.

**C. The Bomb (Special):**
*   Key: 'X'.
*   Effect: A massive circular explosion that clears all enemy bullets and damages enemies. Make the explosion look like a cute expanding yellow/orange sun.

### 3. TECHNICAL REQUIREMENTS
*   **Engine:** Use a pure JavaScript class-based structure (Game, Entity, Player, Enemy, Bullet).
*   **Rendering:** Use `canvas.drawImage` using the SVG strings converted to Blobs/Image objects for performance.
*   **Math:** Handle the "Purple Plasma" lock-on math carefully. Calculate the distance to the nearest enemy, and if locked, draw a curve from Player(x,y) to Enemy(x,y) with a control point that creates a "bend" effect.

### 4. DELIVERABLE
Provide one single HTML file containing the CSS, the JavaScript game engine, and the SVG asset generation strings. The game should be playable immediately upon opening the file.


# post task (do not edit here, only human can edit)

## review 
review what you have done just now, and if you think there are some improvment to improve the app function and cleaness or follow the princinple better, you can improve now

## build
try to build the project and fix compile error if any, use temp folder as build output place like /tmp/prj_name, show the folder path after finish the task

finnally:
## update doc files
update # overview properly with show project current status , the project structure and all project file tree with simple description

when finshed the task, mark it as finished with checkmark, and move it to updates.md put newer task above old ones, also add time stamp for finished task and which agent and model finished task, if you are codex gpt5 or codex with gpt5-codex , add by codex/gpt5 or codex/gpt5-codex after time stamp, if you are droid/gpt5 or droid/gpt5-codex or claude or cursor/gpt5 or windsurf, put your name like that, do not commit for me unless i ask you to commit

write a summary to tell user what you do, and some key info like build output folder path, the way you implement or fix the features

 # principles
 some coding principles   for AI or human to make software quality high((keep this line when modify # principles)
keep code simple and clean, utilze module and MVC(for gui app), make each module simple and clean(<150-200 lines) have clear responsibility, and each module have clear interface, and each module have clear implementation, and each module have clear test.

make sure the UI looks clean, modern , by using minimal style.

make sure UI easy to use on mobile, use some modern sytle like tabs, dropdown menu

  when edit doc file like .md , put these doc files into folder ./doc

 # overview
 overview for your project, make AI undstand whole project better and implement new tasks better(keep this line when modify # overview)

## Status
- Webapp implemented: full-screen camera background with overlay UI, auto-start camera (falls back to Menu if permission blocked), big FPS (toggle in Menu), compact bottom-left posture badge (L/R) with SVG icons + label + wrist coordinates, optional landmark drawing, service worker offline caching, error toast with copyable code.
- Kawaii Raiden 2-style shooter implemented: `kawaii-raiden.html` (right-hand wrist steers ship; OK = weapon cycle/power-up; Grasp = bomb; keyboard fallback).

## Run
- Dev server: `python3 -m http.server 5173` then open `http://localhost:5173`
- Start camera: auto-starts on load (if blocked, open `Menu` → `Start camera`)
- Game: open `http://localhost:5173/kawaii-raiden.html` (camera enables hand control; works without camera via keyboard).
- Build/package to temp: `python3 scripts/build.py --out /tmp/handdetectorcodex` (prints output folder)

## Project structure
```
handdetectorcodex/
  index.html                  # App shell (video, overlays)
  kawaii-raiden.html          # Single-file Kawaii Raiden shooter (hand + keyboard control)
  styles.css                  # Minimal responsive UI
  sw.js                       # Service worker (offline cache + refresh after 10s)
  app/
    main.js                   # App wiring: camera, recognizer loop, UI updates
    camera.js                 # getUserMedia start/stop + facingMode toggle
    sw-register.js            # SW registration + 10s cache refresh trigger
    gesture/
      recognizer.js           # MediaPipe Tasks Vision GestureRecognizer loader
      labels.js               # Gesture label mapping + chip list
      ok.js                   # Simple OK-sign heuristic (thumb+index)
      grasp.js                # Simple grasp heuristic (precision pinch, tolerant thresholds; suppresses strong fist)
      draw.js                 # Landmark drawing overlay (aligned to cover)
    ui/
      dropdown.js             # Menu dropdown behavior
      fps.js                  # FPS meter + visibility toggle
      posture-indicator.js    # Bottom-right posture badge renderer (L/R + icon + label)
      toast.js                # Bottom error toast w/ copyable code (10s)
  svgdraw/
    postures/*.svg            # Posture icons used by the UI
  assets/
    gesture_recognizer.task   # Gesture model (cached by SW)
  scripts/
    build.py                  # Copies static site to a build output folder
  doc/
    tasks_for_AI.md           # This task doc
    updates.md                # Completed tasks log
```

 #  common_mistakes
put common mistakes of platform for your project  here so ai will avoid these bugs when implement or review(keep this line when modify # commomn_mistakes)

- `getUserMedia` only works on HTTPS/localhost (not `file://`).
- iOS Safari needs `playsinline` on `<video>` (already set) and usually requires a user gesture (use `Menu → Start camera`).
- Service worker caching can keep old files; if debugging, clear site data (or unregister SW) and hard-reload.
- Mirroring only affects display; handedness comes from the model (may look swapped if you mirror the preview).

# additinal tasks

 for gui app:

 virsualize every user interaction, implement some simple clean feedback when user click app
 for webapp:

 always add a service worker to cache all html and js css files, and also update the cache after 10s when app loaded, so user can get fast offline load and update  to latest version at same time

 also add a simple  error  notifacation at bottom for 10s to let user know what's wrong and copy the the error code when click the notice

 do not user brower built in prompt like alert() prompt(), write a simple ui to do that

 do not put too many buttons in one place, classify buttons , put them in a dropdown menu

 for ios app:
 (comming soon)

 for android app:
 (comming soon)

 for server :

 (comming soon)
