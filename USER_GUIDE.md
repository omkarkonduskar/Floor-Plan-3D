# Floor Plan 3D user guide — v0.4.0

Open the workspace in a browser. **Guide** opens a quick reference. **About** shows the version. Press Tab and Enter on **Skip to workspace** to focus the editor.

![Phase 2 staging workspace showing a measured living room, a hinged door and a window](docs/screenshots/v0.2.0-room.png)

## Draw and edit walls

1. Choose **Draw wall** and click once to place the start. Click to add each connected segment. For exact coordinates, length and clockwise angle, use **Add exact wall**. For a rectangle, use 0°, 90°, 180° and −90° in sequence.
2. Choose **Finish wall chain** or press Escape to finish. Choose **Select** and click a wall or its button in the wall list. Drag the body or an endpoint, or edit the numeric properties. Shared editable endpoints move together.
3. **Split wall** divides the selected wall at the typed distance from its start. **Join walls** needs a straight end-to-end pair with matching thickness and height. A split through an opening is rejected. The floor plan automatically resolves intersecting source walls for room detection.
4. **Grid** toggles the grid and **Snap** toggles pointer snapping. Use the wheel or zoom buttons, the **Pan** tool, middle-button drag, or Space plus drag on the focused canvas. **Fit plan** frames the wall plan. **Reset view** restores the initial camera.
5. Use **Undo**, **Redo**, and **Delete wall** for edits. **Project settings → Units** supports mm, m, in and decimal ft. Switching units preserves geometry.

## Add openings

Choose **Door** or **Window** and click the host wall at the desired location. You can also select a wall and use **Add door to wall** or **Add window to wall** for a centered opening. Pick the opening in the side panel to edit its type, center offset, width, height, frame thickness, materials and colour. Windows also have a sill height. **Flip opening** changes the side and **Mirror opening** switches hinge orientation. If the opening does not fit or overlaps another opening on the same host, move it or change its size before applying. Host deletion also removes its openings.

## Rooms and dimensions

When walls enclose a space, the canvas displays a room label and usable area. Open its entry in **Rooms** to see the perimeter and edit its name, colour, category, label location and material metadata. Ceiling height controls the 3D ceiling elevation. Keep the same enclosing source walls to preserve room properties through dimensional edits.

Choose **Dimension** and click two points. Use **Dimension selected wall** to attach a measurement that follows a wall as it changes. Change the signed offset to put a measurement on either side. **Reference line** also takes two points. **Text** and **Title** each place a mark with one click. Select any annotation in the sidebar to edit its text or formatting, hide it or delete it. Room labels, annotations and reference images can also be toggled as layers below the canvas.

## Import and calibrate a reference

1. Use **Import reference image**, paste an image with the editor focused, or drop one onto the workspace. The editor accepts PNG, JPEG and WebP up to 8 MiB and 40 megapixels and embeds a resized JPEG locally.
2. Select the image to set its position, width, rotation, opacity, visibility or lock. Unlock and show it before calibration.
3. Choose **Calibrate image**. Click the two ends of a distance you know in the image, then enter the real **Known distance** in the selected units and choose **Apply calibration**. The first point stays fixed. Draw walls over the scaled image while it is visible.

## Inspect the plan in 3D

1. Choose **3D preview** to inspect the building, or **Split view** to see the plan and preview together. Narrow screens stack the two views. **2D plan** returns to drawing. The view changes preserve the open plan and its edit history.
2. Drag to orbit, right-drag to pan and scroll to zoom. On a touchscreen, drag with one finger to orbit, or use two fingers to pan and pinch to zoom. **Fit building** frames the current plan. **Top view** looks down from above. **Orbit left**, **Orbit right**, **Zoom 3D in** and **Zoom 3D out** also work from the keyboard.
3. In **Cutaway**, choose **Roof off** to hide ceilings, **Low walls** to also cut walls at 1.2 m, or **Full building** to show ceilings and full-height walls. Enclosed rooms have floor slabs and ceiling surfaces. Doors and windows appear as gaps through their host walls.
4. Edit with the 2D tools and inspector in **Split view**. Wall geometry, room surfaces and openings update automatically, including after **Undo** and **Redo**. The preview needs WebGL 2. If it is unavailable, **2D plan** remains usable.

## Furnish and decorate a room

1. Open **Furniture library**. Filter by category or type part of an item name. The star adds an item to **Favourites**. **Recently used** returns to the last items you chose or dragged.
2. Drag a tile onto either canvas, or choose its button and then click where it should go. On a focused canvas, Enter places an armed item at the centre of the view. **Snap** controls the 2D placement grid. **Snap furniture to walls** aligns new pieces near a wall. Escape cancels placement.
3. Select furniture in either canvas or in **Placed furniture**. In 2D, drag a placed piece to move it. Adjust its position, dimensions, rotation, elevation or material in the inspector and choose **Apply furniture changes**. **Duplicate furniture**, **Delete furniture**, **Undo** and **Redo** work on the shared plan.
4. Leave **Placement warnings** enabled to check wall intersections, furniture overlap, doorway clearance, room coverage and elevation. The warnings are advisory, so you can keep an intentional placement.
5. Under **Materials and lighting**, choose a wall, wall face, room floor or room ceiling. Select a material, adjust its colour and surface values, and choose **Apply surface material**. Repetition and rotation affect textures. **Local texture** embeds a PNG, JPEG or WebP in your plan. Use the same material fields on a furniture piece.
6. Choose **Daylight**, **Warm evening** or **Overcast** and adjust **Scene brightness**. **Furniture lights** turns placed lamps on or off. Use **Split view** to inspect the result while editing.

## Save, restore and exchange

**Save locally** keeps one working project per build mode and browser origin. **Open saved** or reload restores it. **Export JSON** saves a portable backup including texture and reference images. **Import JSON** validates the file before replacing the open plan. Phase 4 opens schema 1 and 2 as copies and saves to a new slot. Schema 3 exports require v0.4.0 or a compatible later editor and are limited to 12 MiB. Keep backups outside the browser.

| Shortcut                             | Action                                                      |
| ------------------------------------ | ----------------------------------------------------------- |
| Ctrl/Cmd + S                         | Save locally                                                |
| Ctrl/Cmd + Z                         | Undo                                                        |
| Ctrl/Cmd + Shift + Z or Ctrl/Cmd + Y | Redo                                                        |
| Delete                               | Delete the selected wall                                    |
| Escape                               | Finish a wall chain or clear picked points                  |
| Space + drag                         | Pan the focused canvas                                      |
| Tab from a focused canvas            | Switch between 2D and 3D and focus the selected view button |

Phase 4 shows the first floor. Bundled furniture is procedural. Door leaves, window glazing, custom 3D model import, stairs and multi-floor editing are outside this candidate.
