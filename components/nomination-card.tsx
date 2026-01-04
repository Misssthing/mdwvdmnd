import Image from "next/image";
import Link from "next/link";
import { Badge } from "./ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { buildNominationSlug } from "@/lib/slug";
import type { Nomination } from "@/lib/types";

type Props = {
  nomination: Nomination & { signed_photo?: string; slug?: string };
};

export function NominationCard({ nomination }: Props) {
  const slug = nomination.slug ?? buildNominationSlug(nomination.id, nomination.colleague_name);
  return (
    <Card className="overflow-hidden">
      <div className="relative h-60 w-full bg-slate-100">
        <Image
          src={nomination.signed_photo || nomination.photo_url}
          alt={nomination.title || nomination.colleague_name}
          fill
          className="object-cover"
        />
      </div>
      <CardHeader className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <Badge variant="secondary">{nomination.month}</Badge>
          <Badge variant="outline">{nomination.department || "Team"}</Badge>
        </div>
        <CardTitle className="text-xl">{nomination.colleague_name}</CardTitle>
        {nomination.title && <p className="text-sm text-slate-600">{nomination.title}</p>}
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <p className="line-clamp-3 text-sm text-slate-700">{nomination.story}</p>
        <Link
          className="text-sm font-medium text-slate-900 underline underline-offset-4"
          href={`/nominatie/${slug}`}
        >
          Bekijk nominatie →
        </Link>
      </CardContent>
    </Card>
  );
}
