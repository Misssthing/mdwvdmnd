import sharp from "sharp";
import { env } from "./env";
import { supabaseAdmin } from "./supabase";

const MAX_UPLOAD_BYTES = 8 * 1024 * 1024; // 8MB
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

const ensureBucket = async (bucket: string) => {
  const client = supabaseAdmin();
  const { data: buckets } = await client.storage.listBuckets();
  const exists = buckets?.some((b) => b.name === bucket);
  if (!exists) {
    await client.storage.createBucket(bucket, {
      public: false,
      fileSizeLimit: `${MAX_UPLOAD_BYTES}`,
    });
  }
};

export const processAndUploadPhoto = async (
  file: File,
  nominationId: string,
) => {
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error("Alleen jpg/png/webp zijn toegestaan");
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error("Bestand is te groot (max 8MB)");
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const processed = await sharp(buffer)
    .rotate()
    .resize({ width: 1600, withoutEnlargement: true, fit: "inside" })
    .webp({ quality: 82 })
    .toBuffer();

  await ensureBucket(env.storageBucket);
  const objectPath = `${nominationId}/photo.webp`;
  const { error } = await supabaseAdmin()
    .storage.from(env.storageBucket)
    .upload(objectPath, processed, {
      contentType: "image/webp",
      upsert: true,
    });
  if (error) throw error;
  return objectPath;
};

export const getSignedPhotoUrl = async (path: string) => {
  // Allow local placeholders
  if (path.startsWith("/placeholders/")) return path;
  const { data, error } = await supabaseAdmin()
    .storage.from(env.storageBucket)
    .createSignedUrl(path, 60 * 60); // 1 hour
  if (error || !data?.signedUrl) throw error || new Error("Geen foto gevonden");
  return data.signedUrl;
};
