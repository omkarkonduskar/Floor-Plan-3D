# Floor Plan 3D user guide — v0.1.0

Open the app from a static host or local preview. The workspace has a project bar, a drawing canvas and a properties panel. **Guide** opens a quick reference. **About** shows the version. Tab to **Skip to workspace** and press Enter to jump past the header.

## Draw walls

1. Choose **Draw wall**.
2. Click the canvas to place a start point, then click again to create a wall. Keep clicking to draw connected walls. When snapping applies, the canvas shows a marker and the snap target.
3. For exact geometry, enter **Start X**, **Start Y**, **Length** and **Angle**, then choose **Add exact wall**. After the first segment, the starting coordinates come from the last endpoint. Angles go clockwise from right. Use 0° for right, 90° for down, 180° for left, and −90° for up.
4. Use **Finish wall chain** or press **Escape** outside a text field. The walls you already placed stay in the plan.

The **Grid** checkbox controls grid visibility. **Snap** applies to pointer input and aligns to nearby endpoints, midpoints, intersections, walls, or grid points. Grid spacing is selectable. At low zoom the canvas draws a coarser visual grid while snapping keeps the selected spacing. Exact dimensions use the values you enter.

## Select and modify walls

Choose **Select** and click a wall, or choose a wall in the **Walls** list. Drag the body to move it or drag a circular endpoint to reshape it. Moving a shared endpoint also moves that endpoint on connected walls. **Wall properties** lets you change the start coordinates, length, angle, thickness and height. **Apply wall changes** commits the form. The height is stored for later phases.

**Delete wall** removes the selected wall. **Undo** and **Redo** step through committed edits, including whole drag operations. To select and edit without a mouse, tab to the wall list and use the numeric form.

**Project settings → Units** lets you choose millimetres (mm), metres (m), decimal inches (in), or decimal feet (ft). The choice applies to numeric fields, wall measurements and grid spacing labels. Use decimal notation for feet, such as `12.5` ft for 12 ft 6 in. Switching units leaves the geometry and grid spacing unchanged. The document keeps millimetres internally. The current editor works on the first floor in the file.

## Navigate and save

- Scroll over the canvas to zoom around the pointer. **Zoom in** and **Zoom out** use the centre of the view. **Fit plan** frames the walls and **Reset view** returns to the initial camera.
- Choose **Pan** and drag, drag with the middle mouse button, or hold **Space** while dragging on a focused canvas.
- **Save locally** writes one plan in this browser. It reopens on reload, and **Open saved** restores it on demand. **New** creates a blank plan. The app asks before discarding unsaved edits or replacing a different local save.
- **Export JSON** downloads a project backup. **Import JSON** validates a selected file and opens it in the editor. Save the imported plan if you want it to reopen next time. JSON files up to 2 MiB are supported. Keep backups outside the browser before clearing site data.
- If a second tab changes the save, export the work from the tab that reports a conflict before reloading. Clearing site data or using a different browser profile can make the local save unavailable. Staging and production save separately.

| Shortcut                             | Action                                                |
| ------------------------------------ | ----------------------------------------------------- |
| Ctrl/Cmd + S                         | Save locally                                          |
| Ctrl/Cmd + Z                         | Undo an edit                                          |
| Ctrl/Cmd + Shift + Z or Ctrl/Cmd + Y | Redo an edit                                          |
| Delete                               | Delete selected wall                                  |
| Escape                               | Finish the active wall chain or cancel an active drag |
| Space + drag                         | Pan the focused canvas                                |

Doors, windows, automatic room detection, annotations, 3D and offline installation are scheduled for later phases.
