import {
  AmbientLight,
  Box3,
  Box3Helper,
  BoxGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  PointLight,
  Raycaster,
  Scene,
  Shape,
  ShapeGeometry,
  Path,
  Plane,
  Sphere,
  Spherical,
  Vector3,
  Vector2,
  WebGLRenderer,
} from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import type { RoomSurface, WallSolid } from "../../domain/geometry/preview";
import { catalog } from "../../domain/project/interior";
import type { Finish } from "../../domain/project/interior";
import type { Floor } from "../../domain/project/walls";
import { createFinish } from "./materials";

export type Cutaway = "roof-off" | "low-walls" | "full";
export type CameraAction = "fit" | "top" | "left" | "right" | "in" | "out";

export function createPreview(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("webgl2", {
    antialias: true,
    alpha: false,
  });
  if (!context) throw new Error("WebGL 2 is unavailable.");
  const renderer = new WebGLRenderer({ canvas, context });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const scene = new Scene();
  scene.background = new Color("#edf3f1");
  const ambient = new AmbientLight("#e7eeff", 1.3);
  const hemisphere = new HemisphereLight("#f3f7ff", "#8d7760", 0.35);
  scene.add(ambient, hemisphere);
  const sun = new DirectionalLight("#fff2df", 2.4);
  sun.position.set(-3, 8, 5);
  scene.add(sun);
  const camera = new PerspectiveCamera(48, 1, 0.01, 1000);
  camera.position.set(6, 6, 8);
  const controls = new OrbitControls(camera, canvas);
  const walls = new Group();
  const floors = new Group();
  const ceilings = new Group();
  const items = new Group();
  scene.add(walls, floors, ceilings, items);
  const selectionBox = new Box3Helper(new Box3(), new Color("#185a4c"));
  selectionBox.visible = false;
  scene.add(selectionBox);
  const box = new BoxGeometry(1, 1, 1);
  const cylinder = new CylinderGeometry(0.5, 0.5, 1, 20);
  const finishes = new Map<string, MeshStandardMaterial>();
  let focused: string | undefined;
  let interior: Pick<Floor, "furniture" | "finishes" | "lighting"> | undefined;
  const wallMaterial = new MeshStandardMaterial({ color: "#cbc3b2" });
  const floorMaterial = new MeshStandardMaterial({
    color: "#8ba49c",
    side: DoubleSide,
  });
  const ceilingMaterial = new MeshStandardMaterial({
    color: "#f4efdc",
    side: DoubleSide,
  });
  let wallMeshes: { mesh: Mesh; solid: WallSolid }[] = [];
  let wallCache = new Map<string, Mesh>();
  let surfaceSource: RoomSurface[] | undefined;
  let floorY = 0;
  let cutaway: Cutaway = "roof-off";
  let bounds = new Sphere(new Vector3(), 3);
  let needsFit = true;
  let frame = 0;
  let disposed = false;

  function render() {
    if (frame || disposed) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      if (!context!.isContextLost()) renderer.render(scene, camera);
    });
  }

  function resize() {
    const { clientWidth, clientHeight } = canvas;
    if (!clientWidth || !clientHeight) return;
    renderer.setSize(clientWidth, clientHeight, false);
    camera.aspect = clientWidth / clientHeight;
    camera.updateProjectionMatrix();
    render();
  }

  function moveCamera(action: CameraAction) {
    const offset = new Spherical().setFromVector3(
      camera.position.clone().sub(controls.target),
    );
    if (action === "fit" || action === "top") {
      const vertical = (camera.fov * Math.PI) / 360;
      const halfFov = Math.min(
        vertical,
        Math.atan(Math.tan(vertical) * camera.aspect),
      );
      const distance =
        (Math.max(bounds.radius, 0.5) / Math.sin(halfFov)) * 1.13;
      controls.target.copy(bounds.center);
      offset.set(
        distance,
        action === "top" ? 0.001 : 0.92,
        action === "top" ? 0 : 0.78,
      );
    } else if (action === "in" || action === "out") {
      offset.radius *= action === "in" ? 0.8 : 1.25;
    } else {
      offset.theta += action === "left" ? -Math.PI / 8 : Math.PI / 8;
    }
    camera.position
      .copy(controls.target)
      .add(new Vector3().setFromSpherical(offset));
    controls.update();
    render();
  }

  function updateCutaway(value: Cutaway) {
    cutaway = value;
    ceilings.visible = value === "full";
    for (const { mesh, solid } of wallMeshes) {
      const bottom = solid.center.y - solid.height / 2;
      const height =
        value === "low-walls"
          ? Math.min(solid.height, floorY + 1.2 - bottom)
          : solid.height;
      mesh.visible = height > 0;
      if (mesh.visible) {
        mesh.scale.y = height;
        mesh.position.y = bottom + height / 2;
      }
    }
    render();
  }

  function clearSurfaces(group: Group) {
    for (const child of group.children) (child as Mesh).geometry.dispose();
    group.clear();
  }

  function applyMaterials() {
    const targets = new Map(
      interior?.finishes.map((item) => [item.target, item.finish]),
    );
    for (const { mesh, solid } of wallMeshes) {
      const value = targets.get("wall/" + solid.wallId) ?? targets.get("walls");
      const base = value ? material(value) : wallMaterial;
      const left = targets.get("wall/" + solid.wallId + "/left");
      const right = targets.get("wall/" + solid.wallId + "/right");
      mesh.material =
        left || right
          ? [
              base,
              base,
              base,
              base,
              right ? material(right) : base,
              left ? material(left) : base,
            ]
          : base;
    }
    for (const [group, prefix, fallback] of [
      [floors, "floor/", floorMaterial],
      [ceilings, "ceiling/", ceilingMaterial],
    ] as const) {
      for (const object of group.children) {
        const value = targets.get(prefix + object.userData.roomKey);
        (object as Mesh).material = value ? material(value) : fallback;
      }
    }
  }

  function material(value: Finish) {
    const key = JSON.stringify(value);
    let result = finishes.get(key);
    if (!result) {
      result = createFinish(value, render);
      finishes.set(key, result);
    }
    return result;
  }

  function fitExtent() {
    const extent = new Box3()
      .setFromObject(walls)
      .union(new Box3().setFromObject(floors))
      .union(new Box3().setFromObject(ceilings))
      .union(new Box3().setFromObject(items));
    if (extent.isEmpty()) return;
    bounds = extent.getBoundingSphere(new Sphere());
    camera.far = Math.max(100, bounds.radius * 60);
    camera.updateProjectionMatrix();
    controls.maxDistance = Math.max(60, bounds.radius * 40);
    if (needsFit) {
      needsFit = false;
      moveCamera("fit");
    }
  }

  function updateInterior(
    floor: Pick<Floor, "furniture" | "finishes" | "lighting">,
    selected?: string,
  ) {
    interior = floor;
    focused = selected;
    items.clear();
    selectionBox.visible = false;
    const { lighting } = floor;
    ambient.intensity =
      (lighting.preset === "overcast" ? 1.7 : 1.3) * lighting.brightness;
    sun.color.set(lighting.preset === "warm" ? "#ffb47b" : "#fff2df");
    sun.intensity =
      (lighting.preset === "overcast" ? 0.65 : 2.4) * lighting.brightness;
    hemisphere.intensity = 0.35 * lighting.brightness;
    let lamps = 0;
    for (const item of floor.furniture) {
      const asset = catalog[item.asset];
      if (!asset) continue;
      const group = new Group();
      group.position.set(
        item.x / 1000,
        floorY + item.elevation / 1000,
        item.y / 1000,
      );
      group.rotation.y = (-item.angle * Math.PI) / 180;
      group.userData.furniture = item.id;
      for (const [x, y, z, w, h, d, shape] of asset.parts) {
        const mesh = new Mesh(
          shape === "round" ? cylinder : box,
          material(item.finish),
        );
        mesh.position.set(
          (x * item.width) / 1000,
          (y * item.height) / 1000,
          (z * item.depth) / 1000,
        );
        mesh.scale.set(
          (w * item.width) / 1000,
          (h * item.height) / 1000,
          (d * item.depth) / 1000,
        );
        group.add(mesh);
      }
      if (asset.lit && lighting.lamps && lamps < 8) {
        const light = new PointLight("#ffd299", 8, 7);
        light.position.y =
          asset.surface === "ceiling" ? -0.2 : (item.height * 0.85) / 1000;
        group.add(light);
        lamps++;
      }
      items.add(group);
      if (item.id === focused) {
        selectionBox.box.setFromObject(group);
        selectionBox.visible = true;
      }
    }
    applyMaterials();
    const used = new Set<MeshStandardMaterial>();
    for (const group of [walls, floors, ceilings, items])
      group.traverse((object) => {
        if (object instanceof Mesh)
          for (const value of Array.isArray(object.material)
            ? object.material
            : [object.material])
            used.add(value);
      });
    for (const [key, value] of finishes)
      if (!used.has(value)) {
        value.map?.dispose();
        value.dispose();
        finishes.delete(key);
      }
    fitExtent();
    render();
  }

  function rayAt(x: number, y: number) {
    const rect = canvas.getBoundingClientRect();
    const ray = new Raycaster();
    ray.setFromCamera(
      new Vector2(
        (2 * (x - rect.left)) / rect.width - 1,
        1 - (2 * (y - rect.top)) / rect.height,
      ),
      camera,
    );
    return ray;
  }

  function floorPoint(x: number, y: number) {
    const point = rayAt(x, y).ray.intersectPlane(
      new Plane(new Vector3(0, 1, 0), -floorY),
      new Vector3(),
    );
    return point ? { x: point.x * 1000, y: point.z * 1000 } : undefined;
  }

  function pickFurniture(x: number, y: number) {
    const ray = rayAt(x, y);
    const candidates = [
      ...items.children,
      ...wallMeshes.filter(({ mesh }) => mesh.visible).map(({ mesh }) => mesh),
      ...(ceilings.visible ? ceilings.children : []),
    ];
    const hit = ray.intersectObjects(candidates, true)[0]?.object;
    return hit?.parent?.userData.furniture as string | undefined;
  }

  function updateGeometry(
    solids: WallSolid[],
    surfaces: RoomSurface[],
    elevation: number,
  ) {
    floorY = elevation;
    const previousWalls = wallCache;
    wallCache = new Map();
    wallMeshes = solids.map((solid) => {
      const { center, wallId, length, height, thickness, rotation } = solid;
      const key = [
        wallId,
        center.x,
        center.y,
        center.z,
        length,
        height,
        thickness,
        rotation,
      ].join("/");
      const mesh = previousWalls.get(key) ?? new Mesh(box, wallMaterial);
      if (!mesh.parent) walls.add(mesh);
      wallCache.set(key, mesh);
      mesh.position.set(solid.center.x, solid.center.y, solid.center.z);
      mesh.scale.set(solid.length, solid.height, solid.thickness);
      mesh.rotation.y = solid.rotation;
      return { mesh, solid };
    });
    for (const [key, mesh] of previousWalls) {
      if (!wallCache.has(key)) walls.remove(mesh);
    }
    if (surfaces !== surfaceSource) {
      surfaceSource = surfaces;
      clearSurfaces(floors);
      clearSurfaces(ceilings);
      for (const {
        polygon,
        floorY,
        ceilingY,
        slabDepth,
        roomKey,
      } of surfaces) {
        const shape = new Shape();
        polygon.forEach((ring, index) => {
          const path = index === 0 ? shape : new Path();
          ring.forEach(([x, z], vertex) => {
            if (vertex === 0) path.moveTo(x / 1000, -z / 1000);
            else path.lineTo(x / 1000, -z / 1000);
          });
          if (index > 0) shape.holes.push(path);
        });
        const slab = new ExtrudeGeometry(shape, {
          depth: slabDepth,
          bevelEnabled: false,
        }).rotateX(-Math.PI / 2);
        const floor = new Mesh(slab, floorMaterial);
        const ceiling = new Mesh(
          new ShapeGeometry(shape).rotateX(-Math.PI / 2),
          ceilingMaterial,
        );
        floor.position.y = floorY - slabDepth;
        ceiling.position.y = ceilingY;
        floor.userData.roomKey = ceiling.userData.roomKey = roomKey;
        floors.add(floor);
        ceilings.add(ceiling);
      }
    }
    if (interior) updateInterior(interior, focused);
    else fitExtent();
    updateCutaway(cutaway);
  }

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  controls.addEventListener("change", render);
  canvas.addEventListener("webglcontextrestored", render);
  return {
    updateGeometry,
    updateInterior,
    pickFurniture,
    floorPoint,
    updateCutaway,
    moveCamera,
    dispose() {
      disposed = true;
      observer.disconnect();
      controls.removeEventListener("change", render);
      controls.dispose();
      canvas.removeEventListener("webglcontextrestored", render);
      cancelAnimationFrame(frame);
      clearSurfaces(floors);
      clearSurfaces(ceilings);
      box.dispose();
      cylinder.dispose();
      selectionBox.dispose();
      for (const value of finishes.values()) {
        value.map?.dispose();
        value.dispose();
      }
      wallMaterial.dispose();
      floorMaterial.dispose();
      ceilingMaterial.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
