import { RemovalRequestForm } from "@/components/forms/removal-request-form";
import { Card } from "@/components/ui/card";

export default function RemovalRequestPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-semibold text-slate-900">Verwijderverzoek</h1>
      <p className="text-slate-600">
        Vraag verwijdering aan van een nominatie of je eigen gegevens. Je verzoek komt in de admin
        queue.
      </p>
      <Card className="rounded-2xl border-slate-200 bg-white p-6 shadow-sm">
        <RemovalRequestForm />
      </Card>
    </div>
  );
}
