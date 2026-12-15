# Saltmarrow and the Courier • Art study 01

Open Saltmarrow-Comparison.html in a modern browser. The file includes all images, the GLB and a Three.js r160 viewer. No network connection is needed. The 3D model tab uses WebGL. Drag horizontally to rotate, choose an action, pause or switch to a closer view. The sliders compare Blender renders at the same camera positions. Full outfit is a new view only.

## Scene
Saltmarrow.blend contains the original Saltmarrow HD town and the upgraded Courier on Admiralty lane. New work includes sandstone paving, a fruit stall, flower tubs, flags and lighting. Street, Portrait, Harbour view and Full are the review cameras. Render at 1120 × 679, 950 × 950, 1000 × 562 and 680 × 895 respectively. The supplied stills use 14 Cycles samples with noise reduction. For a clean final render use 64 or more samples and denoising if available.

## Character
Courier-Quay.blend is the isolated editable character. Choose material preview in the viewport. The new hair, eyelid, iris, feather, clasp, stitching and lacing details move with the original skeleton. Courier-Quay.glb has 40,792 triangles, one skin and Idle, Walk, Run and Wave. The original had 8,992 triangles. The GLB uses separate materials instead of the game's original single vertex-color material. The browser viewer loads the GLB directly. Adapt material handling and test recoloring before any runtime substitution.

## Scope
This is a visual prototype. The existing building plots, town layout and character scale are preserved. The rendered street does not run in the model viewer. The game, default characters and deployment branches are unchanged. See Saltmarrow-Dusk.blend for the matching evening lighting pass. Next tests include character crowds, overlapping spells and matched browser frame times on desktop and phone.

## Lantern light
Saltmarrow-Dusk.blend keeps the Street camera, changes the world and key lighting, and adds four suspended lanterns, window spill and a restrained compositor glow. Saltmarrow-Dusk.jpg shows the result. Dusk.py reproduces the alternate scene when run from the daytime Blender file in Blender 4.3.2 and writes a new blend and PNG alongside it.
