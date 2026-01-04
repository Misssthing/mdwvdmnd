"use client";

import { useEffect } from "react";
import { useFormStatus, useFormState } from "react-dom";
import { submitReportAction, type ActionState } from "@/app/actions";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";

type Props = { nominationId: string };

const initialState: ActionState = {};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full sm:w-auto">
      {pending ? "Versturen..." : "Rapporteren"}
    </Button>
  );
}

export function ReportForm({ nominationId }: Props) {
  const [state, formAction] = useFormState(submitReportAction, initialState);

  useEffect(() => {
    if (state.success) {
      const form = document.getElementById("report-form") as HTMLFormElement | null;
      form?.reset();
    }
  }, [state.success]);

  return (
    <form id="report-form" action={formAction} className="space-y-4">
      <input type="hidden" name="nomination_id" value={nominationId} />
      <div className="space-y-2">
        <Label htmlFor="reason">Reden*</Label>
        <Input id="reason" name="reason" required placeholder="Bijv. Ongepast taalgebruik" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="details">Details</Label>
        <Textarea id="details" name="details" rows={3} placeholder="Licht kort toe" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="reporter_email">E-mail (optioneel)</Label>
        <Input id="reporter_email" name="reporter_email" type="email" placeholder="jij@example.com" />
      </div>
      {state.error && <p className="text-sm text-red-600">{state.error}</p>}
      {state.success && (
        <p className="text-sm text-green-700">Dank je, je rapport is ontvangen en staat in de queue.</p>
      )}
      <SubmitButton />
    </form>
  );
}
