import fs from "node:fs";
import path from "node:path";

export type Size = { width: number; height: number };

const PUBLIC_DIR = path.join(/*turbopackIgnore: true*/ process.cwd(), "public");

function valid(width: number, height: number): Size | undefined {
  return width > 0 && height > 0 ? { width, height } : undefined;
}

function svgSize(text: string): Size | undefined {
  const tag = /<svg\b[^>]*>/i.exec(text)?.[0];
  if (!tag) {
    return;
  }
  const attr = (name: string) =>
    new RegExp(`\\s${name}\\s*=\\s*["']([^"']+)["']`, "i").exec(tag)?.[1];
  const px = (value?: string) =>
    value && /^[\d.]+(px)?$/.test(value) ? Number.parseFloat(value) : 0;
  const width = px(attr("width"));
  const height = px(attr("height"));
  if (width && height) {
    return valid(Math.round(width), Math.round(height));
  }
  const box = attr("viewBox")
    ?.trim()
    .split(/[\s,]+/)
    .map(Number);
  return box?.length === 4 ? valid(Math.round(box[2]), Math.round(box[3])) : undefined;
}

function jpegSize(buffer: Buffer): Size | undefined {
  let offset = 2;
  while (offset + 9 < buffer.length) {
    if (buffer[offset] !== 0xff) {
      offset += 1;
      continue;
    }
    const marker = buffer[offset + 1];
    // SOF0-SOF15, except DHT (c4), JPG (c8) and DAC (cc), carry the frame size.
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      return valid(buffer.readUInt16BE(offset + 7), buffer.readUInt16BE(offset + 5));
    }
    offset += 2 + buffer.readUInt16BE(offset + 2);
  }
}

function webpSize(buffer: Buffer): Size | undefined {
  const kind = buffer.toString("ascii", 12, 16);
  if (kind === "VP8X") {
    return valid(buffer.readUIntLE(24, 3) + 1, buffer.readUIntLE(27, 3) + 1);
  }
  if (kind === "VP8L") {
    const bits = buffer.readUInt32LE(21);
    return valid((bits & 0x3fff) + 1, ((bits >> 14) & 0x3fff) + 1);
  }
  if (kind === "VP8 ") {
    return valid(buffer.readUInt16LE(26) & 0x3fff, buffer.readUInt16LE(28) & 0x3fff);
  }
}

/** The pixel size of PNG, JPEG, GIF, WebP and SVG data, or undefined if it isn't one of those. */
export function imageSize(buffer: Buffer): Size | undefined {
  if (buffer.length < 30) {
    return;
  }
  if (buffer.toString("ascii", 1, 4) === "PNG") {
    return valid(buffer.readUInt32BE(16), buffer.readUInt32BE(20));
  }
  if (buffer.toString("ascii", 0, 3) === "GIF") {
    return valid(buffer.readUInt16LE(6), buffer.readUInt16LE(8));
  }
  if (buffer[0] === 0xff && buffer[1] === 0xd8) {
    return jpegSize(buffer);
  }
  if (buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP") {
    return webpSize(buffer);
  }
  return svgSize(buffer.toString("utf-8", 0, 4096));
}

/**
 * The size of a file under public/, from a URL path like /images/a.png. Returns
 * undefined when the path escapes public/, the file is missing or unreadable,
 * or it isn't an image we can measure.
 */
export function publicImageSize(src: string, publicDir = PUBLIC_DIR): Size | undefined {
  const root = path.resolve(/*turbopackIgnore: true*/ publicDir);
  try {
    const file = path.resolve(
      /*turbopackIgnore: true*/ root,
      `.${decodeURI(src.split(/[?#]/)[0])}`,
    );
    if (!file.startsWith(root + path.sep)) {
      return;
    }
    return imageSize(fs.readFileSync(/*turbopackIgnore: true*/ file));
  } catch {
    return;
  }
}
