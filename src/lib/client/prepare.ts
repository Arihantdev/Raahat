import type { UploadFile } from "@/lib/extract/schema";

export type PreparedFile = UploadFile & { name: string };

const MAX_SIDE = 1600;
const PDF_LIMIT = 5 * 1024 * 1024;

export class PrepareError extends Error {
  constructor(public code: "type" | "large" | "decode") {
    super(code);
  }
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(",")[1] ?? "");
    r.onerror = () => reject(new PrepareError("decode"));
    r.readAsDataURL(blob);
  });
}

/** Shrink photos in the browser (keeps uploads small on slow phone connections); pass PDFs through. */
export async function prepareFile(file: File): Promise<PreparedFile> {
  if (file.type === "application/pdf") {
    if (file.size > PDF_LIMIT) throw new PrepareError("large");
    return { name: file.name, mime: "application/pdf", data: await blobToBase64(file) };
  }
  if (!file.type.startsWith("image/")) throw new PrepareError("type");

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new PrepareError("decode");
  }
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const w = Math.round(bitmap.width * scale);
  const h = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new PrepareError("decode");
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();
  const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/jpeg", 0.85));
  if (!blob) throw new PrepareError("decode");
  return { name: file.name, mime: "image/jpeg", data: await blobToBase64(blob) };
}
