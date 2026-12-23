import {
  CanvasTexture,
  MeshStandardMaterial,
  RepeatWrapping,
  SRGBColorSpace,
  TextureLoader,
} from "three";
import type { Finish } from "../../domain/project/interior";

export function createFinish(value: Finish, redraw: () => void) {
  const material = new MeshStandardMaterial({
    color: value.color,
    roughness: value.roughness,
    metalness: value.metalness,
    transparent: value.opacity < 1,
    opacity: value.opacity,
  });
  const texture = value.image
    ? new TextureLoader().load(value.image, redraw)
    : pattern(value.kind);
  if (texture) {
    texture.wrapS = texture.wrapT = RepeatWrapping;
    texture.colorSpace = SRGBColorSpace;
    texture.repeat.set(value.repeat, value.repeat);
    texture.center.set(0.5, 0.5);
    texture.rotation = (value.rotation * Math.PI) / 180;
    material.map = texture;
  }
  return material;
}

function pattern(kind: Finish["kind"]) {
  if (["Paint", "Glass", "Metal", "Plaster"].includes(kind)) return;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, 64, 64);
  ctx.strokeStyle = "#b3b3b3";
  if (kind.includes("tile") || kind === "Brick") {
    ctx.beginPath();
    ctx.moveTo(0, 32);
    ctx.lineTo(64, 32);
    ctx.moveTo(32, 0);
    ctx.lineTo(32, kind === "Brick" ? 32 : 64);
    ctx.stroke();
  } else if (kind === "Wood" || kind === "Laminate" || kind === "Marble") {
    for (let y = 4; y < 64; y += 7) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(17, y - 5, 37, y + 6, 64, y);
      ctx.stroke();
    }
  } else {
    for (let i = 0; i < 106; i++)
      ctx.fillRect((i * 23) % 64, (i * i * 13) % 64, 1, 1);
    ctx.fillStyle = "#a0a0a0";
    for (let i = 0; i < 102; i++)
      ctx.fillRect((i * 29) % 64, (i * i * 11) % 64, 1, 1);
  }
  return new CanvasTexture(canvas);
}
