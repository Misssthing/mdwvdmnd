import Link from "next/link";
import { NominationCard } from "@/components/nomination-card";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { fetchApprovedNominations } from "@/lib/nominations";

export default async function Home() {
  const { items } = await fetchApprovedNominations({ pageSize: 3, page: 1 });

  return (
    <div className="space-y-12">
      <section className="rounded-3xl bg-white p-8 shadow-sm ring-1 ring-slate-100">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <div className="space-y-6">
            <Badge variant="outline" className="bg-slate-900 text-white">
              Nieuwe nominaties elke maand
            </Badge>
            <h1 className="text-4xl font-semibold leading-tight tracking-tight text-slate-900">
              Medewerkervandemaand.com
            </h1>
            <p className="text-lg text-slate-600">
              Nomineer collega&apos;s, deel waardering en houd een veilige publieke feed bij
              met moderatie, rapportages en privacy-by-design.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/nomineren"
                className="rounded-full bg-slate-900 px-5 py-3 text-white hover:bg-slate-800"
              >
                Collega nomineren
              </Link>
              <Link
                href="/feed"
                className="rounded-full border border-slate-200 px-5 py-3 text-slate-900 hover:bg-slate-50"
              >
                Bekijk feed
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              {[
                { label: "Ingezonden", value: "500+" },
                { label: "Goed gekeurd", value: "92%" },
                { label: "Doorlooptijd", value: "< 24u" },
              ].map((stat) => (
                <Card key={stat.label} className="rounded-2xl border-slate-200 p-4">
                  <div className="text-sm text-slate-500">{stat.label}</div>
                  <div className="text-2xl font-semibold text-slate-900">{stat.value}</div>
                </Card>
              ))}
            </div>
          </div>
          <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-900 to-slate-800 p-6 text-white shadow-lg">
            <div className="mb-4 text-sm uppercase tracking-[0.2em] text-slate-200">
              Moderatie flow
            </div>
            <ol className="space-y-4">
              {[
                "Ingediende nominaties gaan eerst naar pending",
                "Admins/mods beoordelen, redigeren en keuren goed",
                "Approved items komen in de feed en sitemap",
                "Rapportages en verwijderverzoeken worden opgepakt",
              ].map((item, idx) => (
                <li key={item} className="flex items-start gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-sm font-semibold">
                    {idx + 1}
                  </span>
                  <p className="text-base leading-relaxed text-slate-100">{item}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-slate-900">Recente nominaties</h2>
          <Link href="/feed" className="text-sm font-medium text-slate-700 underline">
            Hele feed
          </Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((nomination) => (
            <NominationCard key={nomination.id} nomination={nomination} />
          ))}
        </div>
      </section>
    </div>
  );
}
