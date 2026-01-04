import { describe, expect, it, vi, beforeEach } from "vitest";

vi.mock("@/lib/env", () => ({
  env: {
    supabaseUrl: "https://example.supabase.co",
    supabaseAnonKey: "anon",
    supabaseServiceRoleKey: "service",
    supabaseJwtSecret: "jwt",
    rateLimitSalt: "salt",
    siteUrl: "http://localhost:3000",
    storageBucket: "nominations",
  },
}));

const insertMock = vi.fn().mockResolvedValue({ error: null });

vi.mock("@/lib/supabase", () => ({
  supabaseAdmin: () => ({
    from: () => ({
      insert: insertMock,
    }),
  }),
  supabaseAnon: () => ({}),
  supabaseServer: vi.fn(),
}));

vi.mock("@/lib/storage", () => ({
  processAndUploadPhoto: vi.fn().mockResolvedValue("nominations/test/photo.webp"),
  getSignedPhotoUrl: vi.fn(),
}));

vi.mock("@/lib/rate-limit", () => ({
  checkRateLimit: vi.fn().mockResolvedValue({ allowed: true, remaining: 2 }),
}));

vi.mock("@/lib/ip", () => ({
  getClientIp: () => "127.0.0.1",
  hashIp: () => "hash",
}));

import { createNomination } from "@/lib/nominations";

describe("createNomination", () => {
  beforeEach(() => {
    insertMock.mockClear();
  });

  it("creates a nomination and returns a slug", async () => {
    const form = new FormData();
    form.append("colleague_name", "Test User");
    form.append("month", "2025-01");
    form.append("story", "Dit is een testverhaal dat lang genoeg is.");
    form.append("submitter_email", "tester@example.com");
    form.append("consent", "on");
    form.append("photo", new File(["data"], "photo.png", { type: "image/png" }));

    const result = await createNomination(form);
    expect(result.slug).toContain("test-user");
    expect(insertMock).toHaveBeenCalledOnce();
  });
});
