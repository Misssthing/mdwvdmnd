import { NominationCard } from "@/components/nomination-card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { fetchApprovedNominations } from "@/lib/nominations";
import Link from "next/link";

const pageSize = 6;

const monthOptions = () => {
  const months: string[] = [];
  const now = new Date();
  for (let i = 0; i < 12; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const val = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    months.push(val);
  }
  return months;
};

export default async function Feed({
  searchParams,
}: {
  searchParams: { page?: string; month?: string; q?: string };
}) {
  const page = Number(searchParams.page) > 0 ? Number(searchParams.page) : 1;
  const selectedMonth = searchParams.month;
  const q = searchParams.q || "";
  const { items, total } = await fetchApprovedNominations({
    page,
    pageSize,
    month: selectedMonth,
    search: q,
  });
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold text-slate-900">Publieke feed</h1>
        <p className="text-slate-600">
          Doorzoek goedgekeurde nominaties. Filter op maand en vind inspirerende verhalen.
        </p>
      </div>

      <form className="grid gap-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100 md:grid-cols-3">
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="q">Zoeken</Label>
          <Input
            id="q"
            name="q"
            placeholder="Naam, titel of verhaal"
            defaultValue={q}
            type="search"
          />
        </div>
        <div className="space-y-2">
          <Label>Maand</Label>
          <select
            name="month"
            defaultValue={selectedMonth || ""}
            className="h-10 rounded-md border border-slate-200 px-3 text-sm"
          >
            <option value="">Alle maanden</option>
            {monthOptions().map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>
        <div className="md:col-span-3 flex items-center justify-between gap-3">
          <button
            type="submit"
            className="rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
          >
            Filter toepassen
          </button>
          <Link href="/feed" className="text-sm text-slate-600 hover:text-slate-900">
            Reset filters
          </Link>
        </div>
      </form>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((nomination) => (
          <NominationCard key={nomination.id} nomination={nomination} />
        ))}
      </div>

      <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3">
        <div className="text-sm text-slate-600">
          Pagina {page} van {totalPages} • {total} nominaties
        </div>
        <div className="flex gap-2">
          <Link
            href={`/feed?${new URLSearchParams({
              page: String(Math.max(1, page - 1)),
              q,
              month: selectedMonth || "",
            }).toString()}`}
            className="rounded-full border border-slate-200 px-3 py-2 text-sm hover:bg-slate-50"
          >
            Vorige
          </Link>
          <Link
            href={`/feed?${new URLSearchParams({
              page: String(Math.min(totalPages, page + 1)),
              q,
              month: selectedMonth || "",
            }).toString()}`}
            className="rounded-full border border-slate-200 px-3 py-2 text-sm hover:bg-slate-50"
          >
            Volgende
          </Link>
        </div>
      </div>
    </div>
  );
}
