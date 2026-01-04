import { NominationForm } from "@/components/forms/nomination-form";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function NominatePage() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold text-slate-900">Collega nomineren</h1>
        <p className="text-slate-600">
          Vul het formulier in. We keuren alle inzendingen handmatig. Foto&apos;s worden veilig
          opgeslagen en gecomprimeerd; IP-adressen worden alleen gehasht voor rate limiting.
        </p>
      </div>

      <Alert className="border-amber-200 bg-amber-50 text-amber-900">
        <AlertTitle>Anti-spam & moderatie</AlertTitle>
        <AlertDescription>
          Max 3 inzendingen per 24 uur per IP-hash. Ongepaste woorden worden geblokkeerd en alle
          inzendingen starten als pending.
        </AlertDescription>
      </Alert>

      <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
        <NominationForm />
      </div>
    </div>
  );
}
