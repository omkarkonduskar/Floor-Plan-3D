import {
  REFERENCE_PIXEL_LIMIT,
  REFERENCE_URL_LIMIT,
} from "../../domain/project/architecturalSchema";
import type { ReferenceImage } from "../../domain/project/architecturalSchema";
import { rasterDimensions } from "../../domain/project/raster";

export async function decodeReference(file: File): Promise<ReferenceImage> {
  if (file.size > 8 * 1024 * 1024)
    throw new Error("Reference images must be 8 MiB or smaller.");
  const raster = rasterDimensions(new Uint8Array(await file.arrayBuffer()));
  if (!raster || !raster.width || !raster.height)
    throw new Error("Choose a raster PNG, JPEG or WebP image.");
  if (raster.width * raster.height > 40_000_000)
    throw new Error("The image exceeds the 40 megapixel limit.");
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error("The reference image could not be decoded.");
  }
  try {
    if (bitmap.width * bitmap.height > 40_000_000)
      throw new Error("The decoded image exceeds the 40 megapixel limit.");
    const canvas = document.createElement("canvas");
    const scale = Math.min(
      1,
      REFERENCE_PIXEL_LIMIT / Math.max(bitmap.width, bitmap.height),
    );
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx)
      throw new Error("The browser could not prepare the reference image.");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    let url = canvas.toDataURL("image/jpeg", 0.86);
    if (url.length > REFERENCE_URL_LIMIT)
      url = canvas.toDataURL("image/jpeg", 0.55);
    if (url.length > REFERENCE_URL_LIMIT)
      throw new Error("The reference image is too large after encoding.");
    const widthMm =
      (6000 * canvas.width) / Math.max(canvas.width, canvas.height);
    const heightMm =
      (6000 * canvas.height) / Math.max(canvas.width, canvas.height);
    return {
      id: crypto.randomUUID(),
      name: file.name.slice(0, 120).trim() || "Clipboard reference",
      url,
      origin: { x: 0, y: 0 },
      widthMm,
      heightMm,
      rotation: 0,
      opacity: 0.45,
      locked: false,
      visible: true,
    };
  } finally {
    bitmap.close();
  }
}
