# tasks_for_AI.md
this is tasks doc for AI agent, instead input prompts direct, put the plan here and ask AI to complete unfinished task  (in # new task)  so we can record what we have do with AI agent.

read # overview to understand the project,ensure # common_mistakes not happen, follow the # princple  ,complete # new tasks, then do # post task too

 # new task
  (add new tasks here, only human can edit new task, if you are AI, dont edit anything hereread whole file before implmentation)
now simplify the posture indicator, first draw different posture icon in svgs, put them in svgdraw folder, then use each svg to indicat different posture at bottom right, also show the name of posture in text , remove the huge posture indicate overlay at bottom 


# post task (do not edit here, only human can edit)

# review 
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

## Run
- Dev server: `python3 -m http.server 5173` then open `http://localhost:5173`
- Start camera: auto-starts on load (if blocked, open `Menu` → `Start camera`)
- Build/package to temp: `python3 scripts/build.py --out /tmp/handdetectorcodex` (prints output folder)

## Project structure
```
handdetectorcodex/
  index.html                  # App shell (video, overlays)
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
