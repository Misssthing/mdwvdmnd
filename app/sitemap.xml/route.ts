import { NextResponse } from "next/server";
import { buildNominationSlug } from "@/lib/slug";
import { supabaseAnon } from "@/lib/supabase";
import { env } from "@/lib/env";

export async function GET() {
  const base = env.siteUrl;
  const staticUrls = [
    `${base}/`,
    `${base}/feed`,
    `${base}/nomineren`,
    `${base}/privacy`,
    `${base}/richtlijnen`,
  ];

  const { data } = await supabaseAnon()
    .from("nominations")
    .select("id,colleague_name,updated_at")
    .eq("status", "approved")
    .eq("is_deleted", false);

  const nominationUrls =
    data?.map((n) => {
      const slug = buildNominationSlug(n.id, n.colleague_name);
      return `${base}/nominatie/${slug}`;
    }) || [];

  const urls = [...staticUrls, ...nominationUrls]
    .map((url) => `<url><loc>${url}</loc></url>`)
    .join("");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
  <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
    ${urls}
  </urlset>`;

  return new NextResponse(xml, {
    status: 200,
    headers: { "Content-Type": "application/xml" },
  });
}
