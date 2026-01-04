import { createHash } from "crypto";
import { headers } from "next/headers";
import { env } from "./env";

export const getClientIp = (): string => {
  const h = headers();
  const forwarded = h.get("x-forwarded-for");
  if (forwarded) {
    const parts = forwarded.split(",").map((p) => p.trim());
    if (parts[0]) return parts[0];
  }
  return h.get("x-real-ip") || "unknown";
};

export const hashIp = (ip: string): string =>
  createHash("sha256").update(`${env.rateLimitSalt}:${ip}`).digest("hex");
