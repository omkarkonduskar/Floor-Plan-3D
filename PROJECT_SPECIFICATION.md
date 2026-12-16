# Master Development Prompt: Open-Source 2D/3D Floor Plan Editor

## 1. Role and Objective

Act as a senior full-stack software architect, software engineer, computational geometry specialist, 3D graphics developer, UI/UX designer, QA engineer and technical documentation specialist.

Your objective is to design, develop, test, document and deploy a complete, production-quality, free and open-source browser-based 2D/3D floor plan editor.

The application should allow users to design architectural floor plans using an intuitive 2D editor and instantly visualize their designs in a fully interactive, editable and navigable 3D environment.

The application must be suitable for homeowners, interior designers, architecture students, real estate professionals and casual users without prior CAD experience.

Do not build a throwaway prototype. Build a modular, maintainable and extensible application that can evolve through multiple versioned releases.

## 2. Core Product Principles

The application must adhere to the following principles:

- Completely free to use.
- Open-source source code.
- No mandatory user registration or authentication.
- No subscriptions or paid feature restrictions.
- No backend server dependency for normal application functionality.
- No mandatory external API services.
- Local-first application architecture.
- All user projects and associated data remain on the user's device.
- No advertisements, tracking or telemetry by default.
- Offline functionality after the application has been successfully installed or cached.
- Compatible with modern desktop browsers.
- Responsive interface with tablet support where practical.
- Easy to use for beginners while offering precise controls for advanced users.
- Consistent synchronization between the 2D and 3D views.
- No dependency on proprietary 3D assets, fonts, textures or software requiring paid licences.

The production application should be deployable as a static website and should also support local hosting.

---

# 3. Technology Stack and Architecture

Before beginning implementation, evaluate the available technologies and finalize a suitable technology stack.

Use the following recommended stack as a starting point. Alternatives may be selected if they provide measurable advantages, but document the rationale for every major technology decision.

| Component | Recommended Technology |
|---|---|
| Primary programming language | TypeScript |
| Frontend framework | React |
| Application bundler | Vite |
| UI styling | Tailwind CSS |
| UI components | Radix UI or equivalent accessible components |
| Icons | Lucide |
| 2D canvas rendering | Konva.js / React Konva |
| 3D rendering engine | Three.js |
| React-based 3D integration | React Three Fiber |
| 3D utilities | React Three Drei |
| State management | Zustand |
| Geometry calculations | TypeScript geometry modules and suitable open-source geometry libraries |
| Polygon triangulation | Earcut |
| Polygon clipping | Polygon-Clipping or equivalent |
| Local project storage | IndexedDB |
| Storage abstraction | Dexie.js |
| Data schema validation | Zod |
| 3D asset format | glTF / GLB |
| PDF generation | jsPDF with vector output where practical |
| DXF generation | Compatible open-source DXF writer |
| SVG export | Native SVG generation |
| PNG export | Canvas API |
| ZIP packaging | JSZip or fflate |
| Offline functionality | Service workers and PWA |
| Unit testing | Vitest |
| Component testing | React Testing Library |
| End-to-end testing | Playwright |
| Code quality | ESLint and Prettier |
| Documentation | Markdown and an optional documentation website |
| Version control | Git |
| Continuous integration | GitHub Actions |
| Deployment | GitHub Pages or equivalent static hosting |
| Application licence | MIT or Apache 2.0 |

### 3.1 Technology Evaluation Requirements

For every major dependency:

- Verify that it is actively maintained or sufficiently stable.
- Verify compatibility with the selected browser-based architecture.
- Verify its open-source licence.
- Verify that it does not introduce mandatory paid services.
- Check compatibility with other selected dependencies.
- Document its purpose and alternatives.
- Pin compatible dependency versions and maintain a lockfile.

Do not use a backend, database server or cloud service unless explicitly approved.

### 3.2 Architectural Requirements

Use a modular architecture with clear separation between:

- Core project data model.
- Geometry engine.
- 2D rendering engine.
- 3D rendering engine.
- Drawing tools.
- Selection and transformation tools.
- Furniture and asset management.
- Material management.
- Lighting management.
- Project persistence.
- Undo and redo management.
- Import and export services.
- Project schema validation and migration.
- User interface.
- Automated testing.
- Documentation.

The 2D and 3D editors must use a single authoritative project data model.

Do not maintain independent and potentially inconsistent floor plan representations for the 2D and 3D views.

Changes made in either view must update the shared project model and automatically synchronize all affected views.

Use millimetres as the canonical internal measurement unit. Allow users to display measurements in metric or imperial units.

Store the project's coordinate-system conventions explicitly and document the mapping between 2D coordinates and 3D world coordinates.

---

# 4. Application Layout and User Interface

Design a modern, professional and intuitive interface inspired by established architectural design and interior planning applications without copying proprietary interfaces.

## 4.1 Main Menu

Include the following menus as appropriate:

### File

- New Project
- Open Project
- Recent Projects
- Save
- Save As
- Rename Project
- Duplicate Project
- Project Settings
- Import
- Export
- Print

### Edit

- Undo
- Redo
- Cut
- Copy
- Paste
- Duplicate
- Delete
- Select All
- Group
- Ungroup

### View

- 2D View
- 3D View
- Split View
- Walkthrough Mode
- Show or Hide Grid
- Show or Hide Measurements
- Show or Hide Room Labels
- Show or Hide Furniture
- Show or Hide Reference Images
- Zoom In
- Zoom Out
- Fit Project to Screen
- Reset View

### Build

- Walls
- Doors
- Windows
- Rooms
- Stairs
- Floors
- Ceilings
- Dimensions

### Furniture

- Furniture Library
- Recently Used
- Favourites
- Custom Assets

### Materials

- Wall Materials
- Floor Materials
- Ceiling Materials
- Furniture Materials
- Custom Materials

### Settings

- Measurement Units
- Grid Settings
- Snapping Settings
- Display Preferences
- Performance Settings
- Keyboard Shortcuts
- Storage Management

### Help

- Getting Started
- User Guide
- Keyboard Shortcuts
- Example Projects
- Troubleshooting
- Report an Issue
- About
- Version History
- Open-Source Licences

Only display functional menu items in production. Do not expose non-functional placeholders as completed features.

## 4.2 Editor Layout

Provide the following interface components:

- Top menu bar.
- Main drawing toolbar.
- Central 2D/3D workspace.
- Collapsible furniture and asset library.
- Context-sensitive properties panel.
- Project hierarchy or object explorer.
- Bottom status bar.
- View controls.
- Zoom controls.
- Floor selector.
- Undo and redo controls.

The properties panel should dynamically display editable properties based on the selected object.

Support resizable and collapsible panels where practical.

## 4.3 Keyboard and Mouse Controls

Provide intuitive keyboard shortcuts, including:

- Tab: Toggle between 2D and 3D views when the editor canvas has focus.
- Ctrl/Cmd + Z: Undo.
- Ctrl/Cmd + Shift + Z: Redo.
- Ctrl/Cmd + S: Save locally.
- Ctrl/Cmd + C: Copy.
- Ctrl/Cmd + V: Paste.
- Delete: Delete selected objects.
- Escape: Cancel active operation.
- Mouse wheel: Zoom.
- Space + Drag: Pan.
- WASD: First-person movement in walkthrough mode.
- Mouse: Look around in walkthrough mode.
- Shift: Increase walkthrough movement speed.

Avoid interfering with browser shortcuts, editable text fields or accessibility-related keyboard navigation.

Provide a complete keyboard shortcut reference.

---

# 5. 2D Floor Plan Editor

Build a precise, interactive 2D drawing environment.

## 5.1 Canvas Features

Implement:

- Pan and zoom.
- Configurable measurement grid.
- Snap-to-grid.
- Snap-to-endpoint.
- Snap-to-midpoint.
- Snap-to-intersection.
- Snap-to-wall.
- Object alignment guides.
- Configurable snapping tolerance.
- Angle constraints.
- Orthogonal drawing mode.
- Numeric dimension input.
- Multi-object selection.
- Selection bounding boxes.
- Rotation and resize handles.
- Context menus.
- Real-time measurements.
- Layer visibility controls.

Users should be able to create an accurate floor plan using either mouse interactions or numeric measurements.

## 5.2 Wall Drawing Tools

Implement click-to-place wall drawing with continuous wall creation.

Allow users to:

- Draw individual walls.
- Draw connected wall segments.
- Draw rectangular room outlines.
- Draw walls at arbitrary angles.
- Move wall endpoints.
- Move entire walls.
- Extend walls.
- Split walls.
- Join walls.
- Delete walls.
- Adjust wall thickness.
- Adjust wall height.
- Enter precise wall lengths and angles.
- Assign different materials to each side of a wall.

Support automatic snapping and configurable angle constraints, including 15°, 30°, 45° and 90°.

Ensure that connected walls form clean intersections without unintended overlapping geometry or visible gaps.

Handle:

- L-junctions.
- T-junctions.
- X-junctions.
- Angled junctions.
- Parallel walls.
- Intersecting wall segments.
- Collinear wall segments.

The underlying geometry engine must maintain valid wall topology when walls are edited.

## 5.3 Doors and Windows

Doors and windows must attach to host walls rather than exist as unrelated decorative objects.

### Supported Door Types

- Single hinged door.
- Double hinged door.
- Sliding door.
- Pocket door.
- Bi-fold door.
- French door.

### Supported Window Types

- Fixed window.
- Sliding window.
- Casement window.
- Double casement window.
- Bay window.
- Picture window.
- Awning window.

Each opening should support:

- Width.
- Height.
- Position along wall.
- Frame thickness.
- Sill height where applicable.
- Opening direction.
- Hinge orientation.
- Interior/exterior orientation.
- Material and colour.
- Flip and mirror options.

Display appropriate architectural symbols in 2D.

Generate actual wall openings in 3D rather than placing door and window models in front of solid walls.

Ensure that openings move correctly when their host walls are edited.

Prevent invalid overlaps between openings and ensure that openings fit within their host walls.

## 5.4 Room Detection

Automatically detect enclosed rooms from connected wall geometry.

Room detection must support:

- Rectangular rooms.
- Irregular polygonal rooms.
- Angled walls.
- Concave room boundaries.
- Internal partitions.
- Shared walls.
- Nested boundaries where applicable.

For each room, display:

- Room name.
- Floor area.
- Perimeter.
- Optional room dimensions.
- Room colour.
- Room category.

Allow users to customize:

- Room labels.
- Label position.
- Floor material.
- Ceiling material.
- Room colour.
- Ceiling height where supported.

Room areas must be calculated using usable internal floor boundaries, accounting for wall thickness.

Room detection must update automatically when walls are added, removed or modified.

Preserve room-specific properties wherever reasonably possible when room boundaries change.

## 5.5 Staircase Tools

Support the following staircase types:

- Straight staircase.
- L-shaped staircase.
- U-shaped staircase.
- Spiral staircase.

Configurable properties should include:

- Total height.
- Staircase width.
- Number of steps.
- Tread depth.
- Riser height.
- Landing dimensions.
- Rotation.
- Left-turning or right-turning orientation.
- Clockwise or anticlockwise spiral.
- Railing visibility.
- Staircase material.
- Starting and ending floors.

Include validation for inconsistent staircase dimensions.

Display correct 2D architectural stair symbols and generate corresponding 3D geometry.

Where stairs connect different floors, support corresponding floor openings and navigable transitions in 3D.

Any stair dimension checks should be presented as design guidance, not certified building-code compliance.

## 5.6 Multi-Floor Support

Support multiple building levels.

Allow users to:

- Add floors.
- Rename floors.
- Duplicate floors.
- Delete floors.
- Reorder floors.
- Set floor elevation.
- Set default wall height.
- Set slab thickness.
- Display adjacent floors as reference layers.
- View individual floors or the entire building in 3D.

Ensure that stairs and floor openings are linked correctly across levels.

## 5.7 Dimensioning and Annotation

Provide tools for:

- Linear dimensions.
- Wall lengths.
- Interior dimensions.
- Exterior dimensions.
- Room area labels.
- Text annotations.
- Drawing titles.
- Reference lines.

Dimension annotations attached to geometry should update when the corresponding geometry changes.

Allow users to customize annotation visibility, size and formatting.

---

# 6. Furniture and Object Library

Develop an integrated, categorized furniture library.

## 6.1 Furniture Categories

Include representative objects from:

### Living Room

- Sofas.
- Sectional sofas.
- Armchairs.
- Coffee tables.
- TV units.
- Bookshelves.
- Side tables.

### Bedroom

- Single beds.
- Double beds.
- Queen beds.
- King beds.
- Wardrobes.
- Dressing tables.
- Bedside tables.

### Kitchen

- Base cabinets.
- Wall cabinets.
- Kitchen countertops.
- Kitchen islands.
- Sinks.
- Refrigerators.
- Ovens.
- Cooktops.
- Dishwashers.

### Bathroom

- Toilets.
- Washbasins.
- Bathtubs.
- Shower enclosures.
- Bathroom cabinets.
- Mirrors.

### Dining

- Dining tables.
- Dining chairs.
- Benches.
- Sideboards.
- Bar stools.

### Office

- Desks.
- Office chairs.
- Shelving units.
- Filing cabinets.
- Computer tables.

### Outdoor

- Outdoor seating.
- Garden tables.
- Planters.
- Benches.
- Outdoor decorative objects.

### Decoration and Lighting

- Indoor plants.
- Rugs.
- Curtains.
- Floor lamps.
- Table lamps.
- Ceiling lights.
- Wall art.

## 6.2 Furniture Library Features

Provide:

- Category filtering.
- Text search.
- Thumbnail previews.
- Favourites.
- Recently used objects.
- Drag-and-drop placement.
- Rotation.
- Resizing.
- Elevation adjustment.
- Wall snapping.
- Grid snapping.
- Object alignment.
- Duplication.
- Material customization where supported.

Each furniture object must have:

- Unique asset identifier.
- Name.
- Category.
- Default real-world dimensions.
- 2D representation.
- Corresponding 3D representation.
- Thumbnail.
- Licence and attribution information where required.

Furniture placed in 2D must appear at the same position, scale and orientation in 3D.

Use procedural geometry and appropriately licensed 3D models. Furniture must be rendered as actual 3D objects, not flat image billboards.

Use optimized GLB/glTF assets for detailed objects where practical.

## 6.3 Custom Furniture

In a later phase, support:

- Importing local GLB/glTF models.
- Assigning dimensions.
- Creating thumbnails.
- Setting object categories.
- Customizing object metadata.
- Saving custom furniture locally.
- Including custom assets in project packages where supported.

Do not upload custom models to any external service.

## 6.4 Placement Validation

Implement optional placement warnings for:

- Furniture intersecting walls.
- Furniture overlapping other objects.
- Furniture obstructing doorways.
- Furniture extending outside room boundaries.
- Objects floating above or below intended surfaces.

Allow users to override non-critical warnings when intentionally designing unconventional arrangements.

---

# 7. Interactive 3D Environment

## 7.1 Real-Time 3D Preview

Automatically generate 3D geometry from the shared floor plan model.

Render:

- Walls.
- Floors.
- Ceilings.
- Door openings.
- Doors.
- Window openings.
- Windows.
- Stairs.
- Furniture.
- Decorative objects.
- Materials.
- Lighting.

Switch between 2D and 3D views without losing project state.

Support:

- Orbit view.
- Perspective view.
- Orthographic view.
- Top-down view.
- Exterior view.
- Split 2D/3D view.
- First-person walkthrough.

Update the affected geometry immediately when the user modifies the floor plan.

Avoid unnecessarily rebuilding the entire 3D scene for small changes.

## 7.2 Editing in 3D

Allow users to select and edit:

- Walls.
- Doors.
- Windows.
- Rooms.
- Stairs.
- Furniture.
- Decorative objects.

Provide transformation handles for:

- Translation.
- Rotation.
- Scaling.
- Elevation adjustment.

Architectural objects should expose property-specific editing controls that preserve valid topology and host relationships.

All 3D edits must be reflected in the 2D editor.

## 7.3 Walkthrough Mode

Implement immersive first-person navigation with:

- WASD movement.
- Mouse-look controls.
- Adjustable movement speed.
- Adjustable camera height.
- Collision detection.
- Smooth movement.
- Stair traversal.
- Doorway traversal.
- Floor-level transitions.
- Escape to exit walkthrough mode.

The default camera height should approximate human eye level.

Prevent the camera from unintentionally passing through solid walls or furniture when collision detection is enabled.

Provide an option to disable collision detection for inspection purposes.

Handle browser pointer-lock permissions gracefully.

## 7.4 Visibility Controls

Include:

- Show or hide ceilings.
- Show or hide roofs if roof functionality exists.
- Show or hide furniture.
- Show or hide selected floors.
- Wall cutaway mode.
- Transparent wall mode.
- Show all floors.
- Isolate selected rooms or objects.

Ensure users can easily inspect interiors from exterior camera positions.

---

# 8. Material and Texture Editor

Develop a material editor supporting both colour-based and texture-based materials.

Include default material categories:

- Wood.
- Marble.
- Ceramic tile.
- Porcelain tile.
- Carpet.
- Concrete.
- Brick.
- Stone.
- Plaster.
- Painted surfaces.
- Metal.
- Glass.
- Fabric.
- Laminate.

Allow users to modify:

- Base colour.
- Texture.
- Texture scale.
- Texture rotation.
- Roughness.
- Metalness.
- Opacity.
- UV repetition.
- Normal maps where supported.

Apply materials to:

- Individual wall surfaces.
- Floors.
- Ceilings.
- Furniture.
- Stairs.
- Doors.
- Window frames.

Allow local image uploads for custom textures.

Use appropriately licensed textures and bundle required default assets locally to ensure offline functionality.

Use physically based rendering where practical without compromising browser performance.

---

# 9. Lighting System

Implement:

- Ambient lighting.
- Directional lighting.
- Hemisphere lighting where useful.
- Point lights.
- Spotlights.
- Optional furniture-linked light sources.

Provide controls for:

- Light intensity.
- Light colour.
- Light position.
- Direction.
- Shadow visibility.
- Overall scene brightness.
- Shadow quality.
- Daylight presets.

Provide rendering quality presets:

- Low.
- Balanced.
- High.

Realistic visual presentation is desirable, but performance and usability should take priority over expensive rendering effects.

---

# 10. Project Management and Local Storage

Implement a local project management system using IndexedDB or an equivalent browser-native persistent storage technology.

Support:

- New project creation.
- Opening existing local projects.
- Project renaming.
- Project duplication.
- Project deletion.
- Recent projects.
- Automatic saving.
- Manual saving.
- Recovery after browser refresh or unexpected closure.
- Local project thumbnails.
- Project creation and modification timestamps.

Display save status, including:

- Saved.
- Saving.
- Unsaved changes.
- Save failed.

Provide clear warnings about browser storage limits and the possibility of losing local data if browser site storage is cleared.

Request persistent browser storage where supported, but do not assume persistence is guaranteed.

Encourage periodic JSON or ZIP backups.

## 10.1 Undo and Redo

Implement a robust command-based or transaction-based undo/redo system.

Undo and redo must cover:

- Wall creation and modification.
- Door and window placement.
- Furniture placement.
- Object transformations.
- Room property changes.
- Material changes.
- Stair modifications.
- Floor modifications.
- Deletion.
- Grouped operations.

Combine continuous drag operations into meaningful undoable transactions.

Ensure undo and redo maintain consistent 2D and 3D representations.

## 10.2 Project Data Model

Define a versioned, serializable project schema containing at minimum:

- Project metadata.
- Schema version.
- Application version.
- Measurement units.
- Building settings.
- Floors.
- Wall topology.
- Doors.
- Windows.
- Rooms.
- Stairs.
- Furniture instances.
- Materials.
- Lighting.
- Dimensions.
- Annotations.
- Reference images.
- Custom asset references.
- View preferences where appropriate.

Use stable unique identifiers.

Do not serialize renderer-specific objects as the authoritative project format.

Define migration functions for every released project schema version.

Test all supported migrations.

---

# 11. Export Functionality

Develop a dedicated export interface with format-specific configuration options and previews where practical.

## 11.1 SVG Export

Export clean, scalable vector floor plans containing:

- Walls.
- Architectural opening symbols.
- Furniture outlines.
- Room labels.
- Dimensions.
- Annotations.
- Optional grid.
- Optional title information.

Ensure that exported geometry preserves scale and remains editable in compatible vector graphics applications.

## 11.2 DXF Export

Generate valid AutoCAD-compatible DXF files.

Support meaningful layers for:

- Walls.
- Doors.
- Windows.
- Furniture.
- Stairs.
- Dimensions.
- Text.
- Room boundaries.

Preserve real-world measurement units.

Document supported DXF versions and entity types.

Test exported files using independent DXF parsers and, where available, external CAD applications such as LibreCAD.

Do not claim universal AutoCAD compatibility without verification.

## 11.3 PDF Export

Generate print-ready floor plan PDFs.

Provide options for:

- A4, A3, A2 and other standard paper sizes.
- Portrait and landscape orientation.
- Drawing scales such as 1:20, 1:50, 1:100 and 1:200.
- Fit-to-page.
- Margins.
- Title block.
- Project name.
- Drawing title.
- Drawing number.
- Floor name.
- Date.
- Scale indicator.
- Optional author details.
- Dimensions and annotations.
- Monochrome or colour output.

Preserve vector geometry wherever practical.

Warn users when selected drawing scales exceed the available page area.

## 11.4 PNG Export

Support high-resolution raster exports.

Allow users to configure:

- Image dimensions.
- Resolution.
- Background colour.
- Transparent background where supported.
- Grid visibility.
- Dimension visibility.
- Furniture visibility.
- Selected floor.
- 2D floor plan or 3D snapshot.

Handle browser canvas and memory limits gracefully.

## 11.5 JSON Export

Export project data as structured, validated JSON.

Include:

- Schema version.
- Project metadata.
- Complete editable project geometry.
- Object properties.
- Material references.
- Application compatibility information.

Clearly document whether custom binary assets and attachments are embedded or excluded.

JSON export must be suitable for project backup and restoration within its documented scope.

## 11.6 Project Package ZIP Export

Develop an open, documented project package format for complete project exchange.

Suggested structure:

- manifest.json
- project.json
- assets/models/
- assets/textures/
- assets/references/
- previews/
- metadata/

The package manifest should describe:

- Package format version.
- Project schema version.
- Application version.
- File inventory.
- Supported attachment types.
- Asset references.
- File checksums where appropriate.
- Required compatibility information.

The project package must support round-trip import and export without losing supported editable project data.

Design the package contract to enable future exchange with a native desktop companion application.

If a native companion application does not currently exist, define and test the package contract without claiming that native interoperability has already been verified.

---

# 12. Import Functionality

## 12.1 JSON Import

Implement:

- Project file selection.
- Schema validation.
- Schema migration.
- Corruption detection.
- Compatibility checks.
- Meaningful error messages.
- Safe project restoration.

Never overwrite an existing project without user confirmation.

## 12.2 Project Package ZIP Import

Implement:

- Package manifest validation.
- Project schema validation.
- Attachment validation.
- Asset integrity checks.
- Duplicate identifier handling.
- Supported format checks.
- Safe extraction.
- Package version compatibility checks.

Protect against malformed archives, excessive decompressed sizes, unsafe paths and malicious file content.

Follow the documented package contract when deciding which imported data is retained.

Unsupported information must be reported clearly rather than silently discarded.

## 12.3 Clipboard Image Import

Allow users to paste reference images directly onto the 2D canvas.

Support:

- Clipboard image paste.
- Local image upload.
- Drag-and-drop images.
- Image positioning.
- Rotation.
- Opacity adjustment.
- Cropping where practical.
- Visibility toggling.
- Layer locking.
- Scaling.

Provide a calibration tool that allows the user to select two points on a reference image and enter the known real-world distance.

Automatically scale the image to the project measurement system.

This feature should allow users to trace existing floor plan images accurately.

---

# 13. Offline Functionality and Privacy

Make the application installable as a Progressive Web App where supported.

Requirements:

- Cache application resources.
- Cache required furniture and material assets.
- Enable offline project creation.
- Enable offline editing.
- Enable offline 3D preview.
- Enable offline import and export.
- Preserve local project data across application updates.
- Display offline readiness status.
- Provide graceful handling of unavailable resources.

Verify that the application does not make unauthorized external network requests.

Bundle required libraries and default assets with the application.

Do not depend on external CDNs for normal production functionality.

---

# 14. Performance and Stability

Optimize the application for ordinary consumer laptops and desktop computers, including devices without dedicated graphics hardware.

Implement where appropriate:

- Lazy-loaded assets.
- Geometry caching.
- Incremental geometry updates.
- Instanced rendering.
- Asset deduplication.
- Texture compression.
- Spatial indexing.
- Object culling.
- Debounced expensive calculations.
- Web Workers for computationally expensive operations.
- Adaptive rendering resolution.
- Configurable quality settings.
- Proper disposal of unused 3D resources.

Create benchmark projects representing:

- Small apartments.
- Medium-sized residential homes.
- Large multi-floor houses.
- Projects with hundreds of furniture objects.
- Projects with complex wall geometry.
- Projects containing imported assets and reference images.

Measure:

- Initial loading time.
- 2D drawing responsiveness.
- 3D rendering frame rate.
- View switching time.
- Project save/load time.
- Import/export processing time.
- Memory consumption.

Establish realistic performance targets based on measured reference hardware.

Do not report estimated performance as measured results.

---

# 15. Phased Development and Versioned Releases

Build the application incrementally.

Do not attempt to implement every feature in a single development iteration.

Each phase must produce a stable, independently testable version.

## Phase 0 — v0.0.1: Architecture and Development Foundation

- Finalize technology stack.
- Create source repository.
- Establish folder structure.
- Define project data model.
- Define geometry conventions.
- Establish development, staging and production environments.
- Configure linting and formatting.
- Configure automated testing.
- Configure continuous integration.
- Create initial application shell.
- Prepare architecture documentation and development roadmap.

Acceptance criteria:

- Application runs locally.
- Production build succeeds.
- Automated tests execute.
- CI pipeline operates correctly.
- Deployment mechanism is verified.

## Phase 1 — v0.1.0: Core 2D Editor

- Interactive canvas.
- Pan and zoom.
- Grid.
- Snapping.
- Wall drawing.
- Wall selection and modification.
- Numeric dimension input.
- Basic undo and redo.
- Basic local project saving.
- JSON import and export.

Acceptance criteria:

- Users can draw, modify, save and restore a basic architectural floor plan.

## Phase 2 — v0.2.0: Architectural Tools

- Advanced wall intersections.
- Doors.
- Windows.
- Automatic room detection.
- Room labels.
- Area calculations.
- Dimensioning tools.
- Reference image import.
- Reference image calibration.

Acceptance criteria:

- Users can create accurate residential floor plans with architectural openings and calculated room areas.

## Phase 3 — v0.3.0: Basic 3D Visualization

- Shared 2D/3D project model.
- 3D wall generation.
- Floor generation.
- Ceiling generation.
- Actual door and window openings.
- Camera controls.
- 2D/3D view switching.
- Basic lighting.
- Cutaway views.

Acceptance criteria:

- Supported 2D floor plans render accurately in 3D and remain synchronized during editing.

## Phase 4 — v0.4.0: Furniture and Interior Design

- Furniture library.
- Categorized asset browser.
- Drag-and-drop furniture placement.
- Furniture editing.
- Full 3D furniture models.
- Material library.
- Material editor.
- Texture customization.
- Improved lighting.
- Placement validation.

Acceptance criteria:

- Users can furnish and decorate complete rooms in both 2D and 3D.

## Phase 5 — v0.5.0: Advanced 3D and Multi-Floor Design

- 3D object editing.
- Transformation handles.
- Walkthrough mode.
- Collision detection.
- Multiple floors.
- Straight, L-shaped, U-shaped and spiral stairs.
- Floor openings.
- Stair traversal.
- Advanced visibility controls.

Acceptance criteria:

- Users can design, furnish and navigate a complete multi-floor building.

## Phase 6 — v0.6.0: Professional Import and Export

- SVG export.
- DXF export.
- PDF export.
- PNG export.
- Enhanced JSON export.
- Project package ZIP import and export.
- Custom asset import.
- Project schema migrations.
- Export previews.
- Print settings.

Acceptance criteria:

- Supported formats pass validation and documented round-trip tests.

## Phase 7 — v0.7.0: Offline and Project Management

- Progressive Web App.
- Offline asset availability.
- Improved IndexedDB storage.
- Automatic saving.
- Recovery mechanisms.
- Project management interface.
- Storage management.
- Backup and restoration.
- Performance optimization.

Acceptance criteria:

- Core application functionality works without an internet connection after offline setup is completed.

## Phase 8 — v0.9.0: Release Candidate

- Complete functional testing.
- Cross-browser testing.
- Performance testing.
- Accessibility testing.
- Security review.
- Regression testing.
- User interface refinement.
- Example projects.
- Complete user guide.
- Developer documentation.

Acceptance criteria:

- All mandatory features are implemented and verified.
- No unresolved critical or high-severity defects remain.
- Known limitations are documented.

## Phase 9 — v1.0.0: Stable Production Release

- Final acceptance testing.
- Production deployment.
- Versioned release artifacts.
- Published user documentation.
- Published changelog.
- Open-source licence.
- Third-party attribution.
- Release notes.
- Verified rollback procedure.

Do not mark the application as v1.0.0 unless all mandatory acceptance criteria have been satisfied.

---

# 16. Version Control and Rollback Strategy

Use Git throughout development.

Maintain:

- Protected production branch.
- Development branch.
- Feature branches.
- Bug-fix branches.
- Release branches where necessary.

Follow semantic versioning:

MAJOR.MINOR.PATCH

Examples:

- v0.1.0: Initial feature release.
- v0.1.1: Bug-fix release.
- v0.2.0: New feature release.
- v1.0.0: First stable production release.

For every release:

- Create a Git tag.
- Preserve the source code.
- Preserve dependency lockfiles.
- Generate a reproducible production build.
- Archive deployment artifacts.
- Record schema compatibility.
- Update the changelog.
- Record known issues.
- Record test results.
- Document rollback instructions.

## 16.1 Application Rollback

Provide the capability to redeploy any archived application version.

Preserve historical release builds where feasible.

Create a documented rollback workflow that can restore an earlier stable version without requiring changes to unrelated source code.

Do not implement rollback by destructively rewriting Git history.

## 16.2 Project Data Compatibility

Application rollback and project data rollback must be treated separately.

A previous application version may not understand a newer project schema.

Implement:

- Versioned project schemas.
- Forward migration.
- Explicit compatibility checks.
- Pre-migration project backups.
- Safe read-only handling of unsupported newer project versions where practical.
- Downward migration only where proven safe.
- User warnings when data cannot be represented in an older schema.

Never silently discard project data to make an older application version compatible.

Rollback procedures must account for IndexedDB migrations and service worker cache versions.

## 16.3 Project Revision History

Separately from application version control, implement local project revision history where practical.

Allow users to:

- Create named project checkpoints.
- View previous project revisions.
- Restore a previous project revision.
- Export selected revisions.
- Delete unnecessary revisions.

Restoring a revision should preserve the current project as a recoverable checkpoint.

---

# 17. Development, Testing and Production Environments

Maintain three logically separate environments.

## 17.1 Development Environment

Purpose:

- Active coding.
- Debugging.
- Feature development.
- Rapid experimentation.
- Local automated tests.

Features may be incomplete in this environment.

## 17.2 Testing / Staging Environment

Purpose:

- Integration testing.
- Functional testing.
- User acceptance testing.
- Browser compatibility testing.
- Regression testing.
- Performance testing.
- Release candidate verification.

The staging environment should closely resemble production.

Use separate application origins or isolated storage namespaces to prevent test projects and database migrations from affecting real user projects.

Only tested builds should be promoted to production.

## 17.3 Production Environment

Purpose:

- Stable public application.
- Verified features.
- Published documentation.
- Reproducible release builds.

Do not develop experimental features directly in production.

## 17.4 Deployment Workflow

Follow this workflow:

1. Define feature requirements.
2. Define acceptance criteria.
3. Create feature branch.
4. Implement functionality.
5. Write automated tests.
6. Run local tests.
7. Perform code review.
8. Merge into development branch.
9. Generate staging build.
10. Execute integration and end-to-end tests.
11. Perform manual acceptance testing.
12. Resolve defects.
13. Generate release candidate.
14. Verify rollback compatibility.
15. Approve the release, verify the remote source and publish the tagged GitHub Release with the exact production artifact and checksum.
16. Deploy the verified release artifact to production.
17. Verify production functionality.
18. Verify the rollback checkpoint and record release artifacts and test evidence.

Use automated deployment gates where practical.

Do not bypass failed mandatory tests.

## 17.5 Phase Acceptance, Release, Deployment and Development Continuation

This release completion gate is mandatory for every phase. The phase acceptance criteria in Section 15 establish what must work. The milestones below separately establish whether that accepted work has been released. Read PROJECT_STATUS.md, the specification, roadmap, changelog, architecture, testing, deployment and rollback records before starting or resuming release work. Inspect the working tree, branch and remotes, recent commits and tags, GitHub Releases, workflow runs and live deployment. Verify work that is already complete and preserve in-progress changes.

| Milestone | Completion evidence |
| --- | --- |
| Implementation completed | Reviewed scope, applicable phase acceptance criteria, accurate version information, changelog and user guide |
| Automated testing completed | Recorded lint, type checks, applicable automated and regression test results, a successful production-mode build, and hosted CI for the exact release revision |
| Manual acceptance completed | Explicit user or authorized maintainer sign-off identifying the tested candidate, its version and revision or build identity, test environment, date and any accepted limitations |
| Source code committed and pushed | Release commit exists on the remote production branch, required PRs are merged, and required status checks and approvals passed |
| GitHub Release published | An annotated remote SemVer tag resolves to the verified release commit. A published GitHub Release exists with release notes, the exact production artifact, checksum and applicable supporting materials. Use prereleases for development-stage versions below v1.0.0 |
| Production deployment completed | The approved production workflow deployed the archived release artifact and recorded its URL and run or deployment ID |
| Production verification completed | Hosted revision and version match the release. Record successful asset/base-path checks and basic browser smoke results, including console errors, help, storage and service-worker behavior where applicable |
| Rollback checkpoint established | The archive and checksum are recoverable independently of CI artifact retention. Record the tag, source SHA, lockfile, compatibility, production URL, workflow, previous checkpoint and restore procedure. Rehearse restoration in an isolated environment where practical |

Implementation and staging testing may be committed and pushed before acceptance on non-production branches. Manual acceptance is a separate human decision on the tested candidate and is required before publishing or deploying it. If material changes affect previously accepted behavior, test the changes and obtain renewed acceptance for the affected scope. Record the relationship between the candidate and release revisions when promotion adds administrative changes or a merge commit. Confirm the accepted behavior, lockfile and compatibility before publication. Protect the production branch, exclude private projects, credentials and temporary artifacts from Git, and use the established release and deployment workflows. Never replace an existing version tag or published artifact to resolve a conflict.

Automate verification, artifact generation and production promotion where practical. Use a human approval gate for production publishing and deployment. Promote the checksum-verified archive from the GitHub Release instead of rebuilding during deployment. Keep development, staging and production storage isolated. Verify the live site separately from a successful workflow result. For rollback, restore application files separately from project data. Preserve backups and check schema, IndexedDB migrations and cache compatibility before any data action.

A phase is fully released only after all applicable milestones have been completed and verified and the continuity records have been updated and pushed. Record each milestone individually using PASS, FAIL, BLOCKED, NOT TESTED or NOT APPLICABLE. Use NOT APPLICABLE only with a documented reason. Missing access, credentials or approvals are blockers. Explain the blocker and the exact recovery step without claiming verification. Update documentation on the appropriate branch without moving a published release tag.

Do not begin the next development phase until the previous phase has been accepted, published, deployed, production-verified and archived as a recoverable release. After closing the gate, use the roadmap to identify the next phase and branch from the verified release baseline following repository policy. Define acceptance criteria, dependencies, regression risks, schema impact and the test approach before implementation. Preserve verified behavior, stop after preparing the next candidate for manual acceptance, and wait for acceptance before publishing it. Report the previous phase release and next phase implementation separately when both occur in one iteration.

---

# 18. Testing Strategy

Develop comprehensive automated and manual testing.

## 18.1 Unit Tests

Test:

- Coordinate transformations.
- Unit conversions.
- Wall geometry.
- Wall intersections.
- Polygon calculations.
- Room detection.
- Room area calculations.
- Opening placement.
- Stair geometry.
- Snapping algorithms.
- Object transformations.
- Schema validation.
- Schema migration.
- Undo/redo operations.
- Import/export utilities.

## 18.2 Integration Tests

Test interactions between:

- Geometry engine and 2D editor.
- Geometry engine and 3D editor.
- 2D and 3D synchronization.
- Furniture library and project model.
- Material editor and rendering engine.
- Undo/redo and local persistence.
- Import/export and project restoration.
- Multi-floor geometry and stairs.
- Project migrations and local storage.

## 18.3 End-to-End Tests

Automate realistic workflows such as:

- Create a new project.
- Draw a rectangular room with exact dimensions.
- Add internal partitions.
- Add doors and windows.
- Verify room areas.
- Add furniture.
- Modify furniture dimensions.
- Apply floor and wall materials.
- Switch to 3D.
- Modify furniture in 3D.
- Verify the updated position in 2D.
- Create multiple floors.
- Connect floors using stairs.
- Enter walkthrough mode.
- Save the project.
- Reload the browser.
- Verify project restoration.
- Export to every supported format.
- Import supported backup formats.
- Verify round-trip consistency.

## 18.4 Geometry Validation Tests

Create known geometry fixtures with mathematically predictable results.

Test:

- Rectangular rooms.
- L-shaped rooms.
- Concave polygons.
- Angled walls.
- Shared partitions.
- T-junctions.
- X-junctions.
- Overlapping walls.
- Disconnected wall segments.
- Near-coincident endpoints.
- Very short walls.
- Invalid openings.
- Multiple enclosed rooms.
- Very large and very small dimensions.

Define explicit numerical tolerances.

## 18.5 Cross-Browser Testing

Test supported versions of:

- Google Chrome.
- Microsoft Edge.
- Mozilla Firefox.
- Safari where an appropriate test environment is available.

Do not claim compatibility for browsers that have not been tested.

## 18.6 Visual Regression Testing

Capture screenshots of representative:

- 2D floor plans.
- 3D scenes.
- Furniture layouts.
- Material appearances.
- Application menus.
- Properties panels.
- Export previews.
- User guide screens.

Detect unintended visual changes using stable test fixtures and appropriate screenshot tolerances.

## 18.7 Security Testing

Test:

- Malformed JSON files.
- Invalid ZIP packages.
- Excessive archive sizes.
- Unsupported attachments.
- Corrupted assets.
- Unsafe SVG content.
- Malicious embedded references.
- Unexpected remote URLs.
- Browser storage failures.
- Dependency vulnerabilities.

Treat imported files and project metadata as untrusted input.

## 18.8 Accessibility Testing

Verify:

- Keyboard navigation.
- Accessible menu controls.
- Focus indicators.
- Screen reader labels for supported controls.
- Colour contrast.
- Tooltips.
- Error messages.
- Alternative numeric controls for canvas-based operations where practical.

Document known accessibility limitations of graphical editing and 3D navigation.

## 18.9 Test Reporting

For every version, provide a test report containing:

- Test ID.
- Feature.
- Test description.
- Expected result.
- Actual result.
- Pass/fail status.
- Severity.
- Known limitations.
- Environment.
- Evidence where available.

Use the following statuses:

- PASS
- FAIL
- BLOCKED
- NOT TESTED
- NOT APPLICABLE

Never mark an unexecuted test as PASS.

If a required testing environment or external application is unavailable, report the test as BLOCKED or NOT TESTED and explain the reason.

---

# 19. User Guide and Documentation

Create a comprehensive, searchable user guide accessible directly from the hosted application.

The guide must reflect the actual implemented interface of each released version, not an imagined or planned interface.

## 19.1 Getting Started

Explain:

- How to access the editor.
- How to install the application locally.
- How to create a project.
- How to choose measurement units.
- How to navigate the workspace.
- How to save projects.
- How to recover projects.
- How offline functionality works.

## 19.2 Menu-by-Menu Walkthrough

Document every visible menu and submenu.

For each menu item, explain:

- Its location.
- Its purpose.
- How to access it.
- Required inputs.
- Expected behaviour.
- Available keyboard shortcuts.
- Restrictions.
- Example usage.

## 19.3 Tool-by-Tool Walkthrough

Provide step-by-step instructions for:

- Drawing walls.
- Editing walls.
- Using snapping.
- Entering precise dimensions.
- Adding doors.
- Adding windows.
- Creating rooms.
- Editing room properties.
- Adding stairs.
- Managing multiple floors.
- Adding dimensions.
- Adding furniture.
- Transforming objects.
- Applying materials.
- Configuring lighting.
- Using the 3D editor.
- Entering walkthrough mode.

Use screenshots captured from the actual staging or production application.

Annotate screenshots where necessary.

Do not use fabricated screenshots representing unimplemented functionality.

## 19.4 Import and Export Guide

Document each supported import and export format.

For every format, include:

- Purpose.
- Supported data.
- Unsupported data.
- Configuration options.
- Step-by-step instructions.
- Example workflow.
- Compatibility limitations.
- Common errors.
- Troubleshooting steps.

## 19.5 Complete Example Tutorial

Create at least one downloadable example residential project.

Develop an end-to-end tutorial demonstrating how to:

1. Create a new project.
2. Configure units and grid.
3. Import a reference floor plan image.
4. Calibrate the image scale.
5. Draw external walls.
6. Add internal partitions.
7. Place doors and windows.
8. Identify and label rooms.
9. Add dimensions.
10. Furnish rooms.
11. Apply materials.
12. Configure lighting.
13. Inspect the project in 3D.
14. Enter walkthrough mode.
15. Save the project.
16. Export the floor plan as PDF and DXF.
17. Export a project backup.
18. Restore the project from its backup.

Provide additional tutorials for multi-floor designs and custom furniture where implemented.

## 19.6 Contextual Help

Provide:

- Toolbar tooltips.
- Context-sensitive help links.
- First-use guidance.
- Descriptive validation messages.
- Keyboard shortcut hints.
- Links from individual tools to relevant user guide sections.

## 19.7 Version-Specific Documentation

Maintain documentation corresponding to each released application version.

Update the guide whenever:

- A menu changes.
- A tool changes.
- A keyboard shortcut changes.
- An import/export option changes.
- New functionality is introduced.
- Existing functionality is deprecated.

Documentation updates are part of the acceptance criteria for every feature.

---

# 20. Developer Documentation

Maintain the following documentation files or equivalent structured documentation:

- README.md
- LICENSE
- CHANGELOG.md
- ROADMAP.md
- ARCHITECTURE.md
- CONTRIBUTING.md
- DEVELOPMENT.md
- TESTING.md
- DEPLOYMENT.md
- ROLLBACK.md
- SECURITY.md
- PROJECT_SCHEMA.md
- PACKAGE_FORMAT.md
- GEOMETRY_ENGINE.md
- ASSET_LICENCES.md
- KNOWN_ISSUES.md
- USER_GUIDE.md

Include:

- Installation instructions.
- Required software.
- Development commands.
- Build commands.
- Testing commands.
- Dependency explanations.
- Architecture diagrams.
- Data model documentation.
- Geometry conventions.
- Contribution guidelines.
- Release procedures.
- Deployment procedures.
- Rollback procedures.

Ensure another developer can understand and extend the application without depending on the original development agent.

---

# 21. Open-Source Licensing

Select a suitable permissive open-source licence, preferably MIT or Apache 2.0.

Maintain a complete inventory of third-party:

- Software libraries.
- 3D models.
- Textures.
- Icons.
- Fonts.
- Example projects.
- Images.

Record the source, licence and required attribution for each externally sourced asset.

Prefer CC0 or similarly permissive assets where appropriate.

Ensure assets may legally be redistributed as part of the application.

Do not assume that an asset being freely downloadable permits redistribution.

Where asset licences differ from the application licence, document those differences explicitly.

---

# 22. Deployment Requirements

The completed application must support:

- Local development.
- Local production preview.
- Static website hosting.
- Offline PWA installation where supported.
- Versioned production releases.

Provide documented installation and execution commands, preferably using standard Node.js package management commands such as:

- npm ci
- npm run dev
- npm run build
- npm run preview
- npm run lint
- npm run typecheck
- npm run test
- npm run test:e2e

Configure appropriate scripts in the application.

Provide GitHub Actions workflows for:

- Build verification.
- Automated testing.
- Staging deployment.
- Production deployment.
- Release artifact creation.

Use free static hosting options where possible, subject to their documented usage limits.

Do not make the application dependent on a specific hosting provider.

If a hosting account, repository permission or deployment credential is unavailable, prepare the deployment configuration and clearly report the remaining manual steps. Do not claim that the website has been deployed.

---

# 23. Development Rules

Follow these rules throughout the project:

1. Prioritize correctness and stability over rapid feature accumulation.

2. Implement one coherent development phase at a time.

3. Do not begin a new major phase until the current phase meets its mandatory acceptance criteria and passes the release completion gate in Section 17.5.

4. Do not remove previously working functionality without explicit approval.

5. Do not introduce breaking project schema changes without migration and recovery procedures.

6. Do not silently replace real functionality with mock implementations.

7. Do not use placeholder objects, dummy exports or fabricated test results to satisfy acceptance criteria.

8. Do not add a production menu item until its functionality is implemented.

9. Preserve existing project data during updates.

10. Maintain strict TypeScript typing where practical.

11. Avoid unnecessarily large components and tightly coupled modules.

12. Reuse existing modules instead of duplicating logic.

13. Maintain clear error handling and meaningful user-facing messages.

14. Write tests alongside implementation.

15. Document all major architectural decisions.

16. Do not introduce paid services or proprietary dependencies without approval.

17. Inspect the existing codebase before making changes in subsequent development phases.

18. Preserve previously verified behaviour and execute relevant regression tests.

19. Ask for approval before irreversible or materially architecture-changing operations.

20. Clearly distinguish implemented, tested, planned and blocked functionality.

21. Do not claim the application is complete unless every mandatory requirement has been verified.

22. Perform actual code implementation and testing rather than only describing how the implementation could be performed.

---

# 24. Development Progress Reporting

At the end of each development phase, provide a structured report.

## Release Summary

- Current application version.
- Completed phase.
- Release date.
- Git commit or release tag where available.

## Implementation Summary

- Implemented features.
- Modified features.
- Removed features, if approved.
- Pending features.

## Technical Changes

- Files created.
- Files modified.
- Dependencies added or updated.
- Architectural changes.
- Project schema changes.

## Verification Summary

- Unit tests passed and failed.
- Integration tests passed and failed.
- End-to-end tests passed and failed.
- Manual tests executed.
- Browser compatibility results.
- Production build status.
- Known defects.
- Blocked or unexecuted tests.

## Manual Testing Instructions

Provide exact steps that allow the user to verify the newly implemented features.

For every manual test, specify:

- Starting conditions.
- Required user actions.
- Expected result.
- Possible failure conditions.

## Release and Rollback Information

- Release artifact location.
- Staging deployment status.
- Production deployment status.
- Previous stable version.
- Rollback instructions.
- Project data compatibility considerations.

## Next Phase

- Upcoming features.
- Dependencies.
- Risks.
- Proposed acceptance criteria.

Wait for manual acceptance and satisfy the release completion gate in Section 17.5 before proceeding to the next major development phase.

---

# 25. Project Continuity

Maintain persistent project documentation so development can continue across multiple coding sessions.

Create a PROJECT_STATUS.md file containing:

- Current version.
- Current development phase.
- Current branch.
- Completed features.
- Incomplete features.
- Failed tests.
- Known issues.
- Pending decisions.
- Latest verified build.
- Latest stable release.
- Project schema version.
- Next implementation tasks.
- Separate evidence for each milestone in Section 17.5, including the latest implemented, automatically tested, manually accepted, published, deployed and production-verified versions and the latest rollback checkpoint.

Update this file at the end of every development iteration.

At the beginning of a new session:

1. Read PROJECT_STATUS.md.
2. Inspect the Git working tree.
3. Review recent commits.
4. Read relevant architecture documentation.
5. Identify the latest verified release.
6. Identify uncommitted changes.
7. Confirm dependency compatibility.
8. Reproduce relevant tests.
9. Verify the previous phase's release gate from the milestone evidence before continuing to the next phase. Resume incomplete release work from the documented checkpoint.

Do not restart the project or recreate existing functionality unnecessarily.

---

# 26. Initial Execution Instructions

Begin with Phase 0 only.

Before writing feature implementation code:

1. Review all requirements in this specification.
2. Identify technical risks and architectural challenges.
3. Evaluate the recommended technology stack.
4. Finalize technology choices with justification.
5. Design the application architecture.
6. Define the authoritative project data model.
7. Define coordinate systems and measurement conventions.
8. Propose the source code folder structure.
9. Define the geometry engine architecture.
10. Define the 2D/3D synchronization strategy.
11. Define the project persistence and migration strategy.
12. Define development, staging and production environments.
13. Define the Git branching and release strategy.
14. Define application and project rollback mechanisms.
15. Define the test automation architecture.
16. Refine the phased roadmap.
17. Identify mandatory and optional requirements.
18. Create the initial development foundation.
19. Execute the Phase 0 acceptance tests.
20. Deliver the Phase 0 completion report.

If requirements are ambiguous, use reasonable documented defaults for reversible decisions.

Do not make irreversible architectural assumptions without identifying them.

The primary objective is to eventually deliver a reliable, free, open-source, browser-based 2D/3D floor plan editor with professional drawing capabilities, interactive interior design, offline project management, navigable 3D environments, comprehensive import/export functionality and complete user documentation.
