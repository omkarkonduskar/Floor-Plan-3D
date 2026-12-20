import {
  AmbientLight,
  Box3,
  BoxGeometry,
  Color,
  DirectionalLight,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Scene,
  Shape,
  ShapeGeometry,
  Path,
  Sphere,
  Spherical,
  Vector3,
  WebGLRenderer,
} from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import type { RoomSurface, WallSolid } from "../../domain/geometry/preview";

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
  scene.add(new AmbientLight("#e7eeff", 1.5));
  const sun = new DirectionalLight("#fff2df", 2.4);
  sun.position.set(-3, 8, 5);
  scene.add(sun);
  const camera = new PerspectiveCamera(48, 1, 0.01, 1000);
  camera.position.set(6, 6, 8);
  const controls = new OrbitControls(camera, canvas);
  const walls = new Group();
  const floors = new Group();
  const ceilings = new Group();
  scene.add(walls, floors, ceilings);
  const box = new BoxGeometry(1, 1, 1);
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

  function render() {
    if (frame) return;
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
      for (const { polygon, floorY, ceilingY, slabDepth } of surfaces) {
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
        floors.add(floor);
        ceilings.add(ceiling);
      }
    }
    const extent = new Box3()
      .setFromObject(walls)
      .union(new Box3().setFromObject(floors))
      .union(new Box3().setFromObject(ceilings));
    if (!extent.isEmpty()) {
      bounds = extent.getBoundingSphere(new Sphere());
      camera.far = Math.max(100, bounds.radius * 60);
      camera.updateProjectionMatrix();
      controls.maxDistance = Math.max(60, bounds.radius * 40);
      if (needsFit) {
        needsFit = false;
        moveCamera("fit");
      }
    }
    updateCutaway(cutaway);
  }

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  controls.addEventListener("change", render);
  canvas.addEventListener("webglcontextrestored", render);
  return {
    updateGeometry,
    updateCutaway,
    moveCamera,
    dispose() {
      observer.disconnect();
      controls.removeEventListener("change", render);
      controls.dispose();
      canvas.removeEventListener("webglcontextrestored", render);
      cancelAnimationFrame(frame);
      clearSurfaces(floors);
      clearSurfaces(ceilings);
      box.dispose();
      wallMaterial.dispose();
      floorMaterial.dispose();
      ceilingMaterial.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
