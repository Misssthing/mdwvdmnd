"use client";

import { useFormState, useFormStatus } from "react-dom";
import { submitRemovalRequestAction, type ActionState } from "@/app/actions";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";

const initialState: ActionState = {};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full sm:w-auto">
      {pending ? "Versturen..." : "Verzoek indienen"}
    </Button>
  );
}

export function RemovalRequestForm() {
  const [state, formAction] = useFormState(submitRemovalRequestAction, initialState);
  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="nomination_id">Nomination ID (optioneel)</Label>
        <Input
          id="nomination_id"
          name="nomination_id"
          placeholder="UUID van de nominatie"
          pattern="^[0-9a-fA-F-]{36}$"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="requester_email">Jouw e-mail*</Label>
        <Input id="requester_email" name="requester_email" type="email" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="details">Details*</Label>
        <Textarea id="details" name="details" rows={4} required placeholder="Leg uit waarom dit verwijderd moet worden" />
      </div>
      {state.error && <p className="text-sm text-red-600">{state.error}</p>}
      {state.success && (
        <p className="text-sm text-green-700">
          Verzoek ontvangen. Een moderator bekijkt dit binnen 48 uur.
        </p>
      )}
      <SubmitButton />
    </form>
  );
}
