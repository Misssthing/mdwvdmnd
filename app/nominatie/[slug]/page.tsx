import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ReportForm } from "@/components/forms/report-form";
import { ShareButtons } from "@/components/share-buttons";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { fetchNominationBySlug } from "@/lib/nominations";

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  try {
    const { nomination } = await fetchNominationBySlug(params.slug);
    return {
      title: `${nomination.colleague_name} | Medewerkervandemaand`,
      description: nomination.title || nomination.story.slice(0, 140),
    };
  } catch {
    return { title: "Nominatie", description: "Detail van nominatie" };
  }
}

export default async function NominationDetail({
  params,
}: {
  params: { slug: string };
}) {
  const data = await fetchNominationBySlug(params.slug).catch(() => null);
  if (!data) {
    notFound();
  }
  const { nomination, signedPhoto } = data;

  return (
    <div className="space-y-8">
      <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <Card className="overflow-hidden rounded-3xl border-slate-200 shadow-sm">
          <div className="relative h-96 w-full bg-slate-100">
            <Image
              src={signedPhoto}
              alt={nomination.title || nomination.colleague_name}
              fill
              className="object-cover"
              priority
            />
          </div>
          <div className="space-y-4 p-6">
            <div className="flex flex-wrap gap-2">
              <Badge variant="secondary">{nomination.month}</Badge>
              {nomination.department && <Badge variant="outline">{nomination.department}</Badge>}
              {nomination.company_public && nomination.company_name && (
                <Badge variant="outline">{nomination.company_name}</Badge>
              )}
            </div>
            <h1 className="text-3xl font-semibold text-slate-900">{nomination.colleague_name}</h1>
            {nomination.title && <p className="text-lg text-slate-700">{nomination.title}</p>}
            <p className="text-slate-700 leading-relaxed whitespace-pre-line">{nomination.story}</p>
            <div className="flex flex-wrap items-center gap-3 pt-4">
              {nomination.submitter_public && nomination.submitter_name && (
                <span className="text-sm text-slate-600">
                  Ingestuurd door {nomination.submitter_name}
                </span>
              )}
              <Badge variant="outline">Status: {nomination.status}</Badge>
            </div>
            <ShareButtons
              title={`Nominatie: ${nomination.colleague_name}`}
              url={`${process.env.SITE_URL || "http://localhost:3000"}/nominatie/${params.slug}`}
            />
          </div>
        </Card>
        <div className="space-y-4">
          <Card className="space-y-3 rounded-2xl border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-900">Meld misbruik</h2>
            <p className="text-sm text-slate-600">
              Zie je iets dat niet thuishoort? Dien een rapport in. Je e-mail wordt alleen gebruikt
              voor opvolging (optioneel).
            </p>
            <ReportForm nominationId={nomination.id} />
          </Card>
        </div>
      </div>
    </div>
  );
}
