import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function NominateSuccessPage({
  searchParams,
}: {
  searchParams: { slug?: string };
}) {
  const slug = searchParams.slug;
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold text-slate-900">Bedankt voor je inzending</h1>
      <Card className="space-y-3 rounded-2xl border-slate-200 bg-white p-6 shadow-sm">
        <Badge variant="secondary">Status: pending</Badge>
        <p className="text-slate-700">
          We hebben je nominatie ontvangen en beoordelen deze zo snel mogelijk. Goedkeuringen
          verschijnen automatisch in de feed en sitemap.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link className="text-sm font-medium text-slate-900 underline" href="/feed">
            Naar de feed
          </Link>
          <Link className="text-sm font-medium text-slate-900 underline" href="/nomineren">
            Nog een nominatie
          </Link>
          {slug && (
            <Link className="text-sm font-medium text-slate-900 underline" href={`/nominatie/${slug}`}>
              Naar detail (zodra goedgekeurd)
            </Link>
          )}
        </div>
      </Card>
    </div>
  );
}
