"use client";

import { useEffect, useRef, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { nominationSchema } from "@/lib/validation";
import { submitNominationAction, type ActionState } from "@/app/actions";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";
import { useFormState } from "react-dom";

type FormValues = {
  colleague_name: string;
  company_name?: string;
  company_public?: boolean;
  department?: string;
  month: string;
  title?: string;
  story: string;
  submitter_name?: string;
  submitter_public?: boolean;
  submitter_email: string;
  consent: boolean;
  photo: FileList;
  website?: string;
};

const initialState: ActionState = {};

export function NominationForm() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [state, formAction] = useFormState(submitNominationAction, initialState);
  const [isSubmitting, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(nominationSchema),
    defaultValues: {
      month: new Date().toISOString().slice(0, 7),
      consent: false,
      company_public: false,
      submitter_public: false,
    },
  });
  const photoRegister = register("photo", { required: true });

  useEffect(() => {
    if (state.success && state.slug) {
      router.push(`/nomineren/succes?slug=${state.slug}`);
    }
  }, [state, router]);

  const onSubmit = (values: FormValues) => {
    const fd = new FormData();
    Object.entries(values).forEach(([key, value]) => {
      if (key === "photo" || key === "website") return;
      if (typeof value === "boolean") {
        fd.append(key, value ? "on" : "");
      } else if (value) {
        fd.append(key, value as string);
      }
    });
    const file = values.photo?.[0];
    if (file) fd.append("photo", file);
    fd.append("website", values.website || "");
    startTransition(() => {
      formAction(fd);
    });
  };

  // eslint-disable-next-line react-hooks/incompatible-library
  const photoFile = watch("photo");

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <input type="text" className="hidden" tabIndex={-1} autoComplete="off" {...register("website")} />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="colleague_name">Naam collega*</Label>
          <Input id="colleague_name" {...register("colleague_name")} required />
          {errors.colleague_name && (
            <p className="text-sm text-red-600">{errors.colleague_name.message}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="month">Maand*</Label>
          <Input id="month" type="month" {...register("month")} required />
          {errors.month && <p className="text-sm text-red-600">{errors.month.message}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="title">Titel (max 80)</Label>
          <Input id="title" maxLength={80} placeholder="Bijv. Incident hero" {...register("title")} />
          {errors.title && <p className="text-sm text-red-600">{errors.title.message}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="department">Afdeling</Label>
          <Input id="department" placeholder="Bijv. Support" {...register("department")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="company_name">Bedrijfsnaam</Label>
          <Input id="company_name" placeholder="Optioneel" {...register("company_name")} />
          <div className="flex items-center gap-2 pt-2">
            <input
              id="company_public"
              type="checkbox"
              className="h-4 w-4 rounded border-slate-300"
              {...register("company_public")}
            />
            <Label htmlFor="company_public">Toon bedrijfsnaam publiek</Label>
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="submitter_name">Jouw naam</Label>
          <Input id="submitter_name" placeholder="Optioneel" {...register("submitter_name")} />
          <div className="flex items-center gap-2 pt-2">
            <input
              id="submitter_public"
              type="checkbox"
              className="h-4 w-4 rounded border-slate-300"
              {...register("submitter_public")}
            />
            <Label htmlFor="submitter_public">Toon mijn naam publiek</Label>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="story">Verhaal*</Label>
        <Textarea
          id="story"
          rows={6}
          maxLength={1000}
          placeholder="Wat heeft je collega gedaan?"
          {...register("story", { required: true })}
        />
        <div className="flex items-center justify-between text-sm text-slate-600">
          <span>Max 1000 tekens</span>
          <span>{(watch("story")?.length || 0)}/1000</span>
        </div>
        {errors.story && <p className="text-sm text-red-600">{errors.story.message}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="photo">Foto*</Label>
        <Input
          id="photo"
          type="file"
          accept="image/png,image/jpeg,image/webp"
          ref={(node) => {
            photoRegister.ref(node);
            fileRef.current = node;
          }}
          {...photoRegister}
        />
        {photoFile?.length ? (
          <p className="text-sm text-slate-600">{photoFile[0].name}</p>
        ) : (
          <p className="text-sm text-slate-500">Upload een duidelijke foto (max 8MB, wordt gecomprimeerd)</p>
        )}
        {errors.photo && <p className="text-sm text-red-600">{errors.photo.message}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="submitter_email">E-mail (niet publiek)*</Label>
        <Input id="submitter_email" type="email" required {...register("submitter_email")} />
        {errors.submitter_email && (
          <p className="text-sm text-red-600">{errors.submitter_email.message}</p>
        )}
      </div>

      <div className="flex items-center gap-3">
        <input
          id="consent"
          type="checkbox"
          className="h-4 w-4 rounded border-slate-300"
          {...register("consent")}
        />
        <Label htmlFor="consent" className="text-sm">
          Ik bevestig dat ik toestemming heb om deze nominatie in te sturen.
        </Label>
      </div>
      {errors.consent && <p className="text-sm text-red-600">{errors.consent.message}</p>}

      {state.error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {state.error}
        </div>
      )}

      <Button type="submit" disabled={isSubmitting} className="w-full sm:w-auto">
        {isSubmitting ? "Versturen..." : "Nominatie indienen"}
      </Button>
    </form>
  );
}
