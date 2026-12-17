interface Raster {
  format: "png" | "jpeg" | "webp";
  width: number;
  height: number;
}

export function rasterDimensions(bytes: Uint8Array): Raster | undefined {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const has = (offset: number, signature: number[]) =>
    signature.every((value, index) => bytes[offset + index] === value);
  if (
    bytes.length >= 24 &&
    has(0, [137, 80, 78, 71, 13, 10, 26, 10]) &&
    has(12, [73, 72, 68, 82])
  ) {
    return {
      format: "png",
      width: view.getUint32(16),
      height: view.getUint32(20),
    };
  }
  if (has(0, [255, 216, 255])) {
    const frameMarkers = new Set([
      192, 193, 194, 195, 197, 198, 199, 201, 202, 203, 205, 206, 207,
    ]);
    let offset = 2;
    while (offset + 3 < bytes.length && bytes[offset] === 255) {
      while (bytes[offset] === 255) offset++;
      const marker = bytes[offset++];
      if (
        marker === undefined ||
        marker === 217 ||
        marker === 218 ||
        offset + 2 > bytes.length
      )
        break;
      const length = view.getUint16(offset);
      if (length < 2 || offset + length > bytes.length) break;
      if (frameMarkers.has(marker) && length >= 8)
        return {
          format: "jpeg",
          width: view.getUint16(offset + 5),
          height: view.getUint16(offset + 3),
        };
      offset += length;
    }
  }
  if (
    bytes.length < 25 ||
    !has(0, [82, 73, 70, 70]) ||
    !has(8, [87, 69, 66, 80])
  )
    return;
  if (bytes.length >= 30 && has(12, [86, 80, 56, 88])) {
    return {
      format: "webp",
      width: view.getUint16(24, true) + view.getUint8(26) * 65536 + 1,
      height: view.getUint16(27, true) + view.getUint8(29) * 65536 + 1,
    };
  }
  if (
    bytes.length >= 30 &&
    has(12, [86, 80, 56, 32]) &&
    has(23, [157, 1, 42])
  ) {
    return {
      format: "webp",
      width: view.getUint16(26, true) & 0x3fff,
      height: view.getUint16(28, true) & 0x3fff,
    };
  }
  if (has(12, [86, 80, 56, 76]) && bytes[20] === 47) {
    const size = view.getUint32(21, true);
    return {
      format: "webp",
      width: (size & 0x3fff) + 1,
      height: ((size >>> 14) & 0x3fff) + 1,
    };
  }
}
