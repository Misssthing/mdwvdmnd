import { supabaseAdmin } from "./supabase";

type Bucket = {
  count: number;
  expiresAt: number;
};

const memoryBucket = new Map<string, Bucket>();

export const checkRateLimit = async (
  ipHash: string,
  limit = 3,
  windowMs = 24 * 60 * 60 * 1000,
) => {
  const now = Date.now();
  const bucket = memoryBucket.get(ipHash);
  if (!bucket || bucket.expiresAt < now) {
    memoryBucket.set(ipHash, { count: 0, expiresAt: now + windowMs });
  }

  let dbCount = 0;
  try {
    const since = new Date(now - windowMs).toISOString();
    const { count, error } = await supabaseAdmin()
      .from("nominations")
      .select("id", { head: true, count: "exact" })
      .eq("ip_hash", ipHash)
      .gte("created_at", since);
    if (error) throw error;
    dbCount = count || 0;
  } catch {
    dbCount = 0; // fallback to in-memory counter
  }

  const existing = memoryBucket.get(ipHash);
  const currentCount = Math.max(dbCount, existing?.count ?? 0);
  if (!existing) {
    memoryBucket.set(ipHash, { count: currentCount, expiresAt: now + windowMs });
  } else {
    existing.count = currentCount;
    memoryBucket.set(ipHash, existing);
  }

  if (currentCount >= limit) {
    return { allowed: false, remaining: 0 };
  }

  memoryBucket.set(ipHash, {
    count: currentCount + 1,
    expiresAt: (existing?.expiresAt ?? now + windowMs),
  });

  return { allowed: true, remaining: limit - currentCount - 1 };
};
