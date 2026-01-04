import { randomUUID } from "crypto";
import { getClientIp, hashIp } from "./ip";
import { checkRateLimit } from "./rate-limit";
import { buildNominationSlug, parseNominationIdFromSlug } from "./slug";
import { getSignedPhotoUrl, processAndUploadPhoto } from "./storage";
import { supabaseAdmin, supabaseAnon } from "./supabase";
import { nominationSchema, reportSchema, removalRequestSchema } from "./validation";
import type { Nomination, NominationStatus, Report, RemovalRequest } from "./types";
import { env } from "./env";

const keywordBlocklist = ["spam", "viagra", "fake", "phish"];

type NominationWithAssets = Nomination & { signed_photo: string; slug: string };

const isCleanContent = (text: string) => {
  const lower = text.toLowerCase();
  return !keywordBlocklist.some((word) => lower.includes(word));
};

const parseBoolean = (value: FormDataEntryValue | null) => value === "on" || value === "true";

export const createNomination = async (formData: FormData) => {
  const raw = {
    colleague_name: String(formData.get("colleague_name") || ""),
    company_name: formData.get("company_name")?.toString(),
    company_public: parseBoolean(formData.get("company_public")),
    department: formData.get("department")?.toString(),
    month: (formData.get("month") || new Date().toISOString().slice(0, 7)).toString(),
    title: formData.get("title")?.toString(),
    story: String(formData.get("story") || ""),
    submitter_name: formData.get("submitter_name")?.toString(),
    submitter_public: parseBoolean(formData.get("submitter_public")),
    submitter_email: String(formData.get("submitter_email") || ""),
    consent: parseBoolean(formData.get("consent")),
    honeypot: formData.get("website")?.toString(), // hidden trap field
  };

  const validation = nominationSchema.safeParse(raw);
  if (!validation.success) {
    throw new Error(validation.error.errors[0]?.message ?? "Ongeldige invoer");
  }

  if (validation.data.honeypot) {
    throw new Error("Bot gedetecteerd");
  }

  const { title, story } = validation.data;
  if ((title && !isCleanContent(title)) || !isCleanContent(story)) {
    throw new Error("Inhoud bevat geblokkeerde woorden");
  }

  const file = formData.get("photo");
  if (!(file instanceof File)) {
    throw new Error("Foto is verplicht");
  }

  const ip = getClientIp();
  const ipHash = hashIp(ip);
  const rate = await checkRateLimit(ipHash);
  if (!rate.allowed) {
    throw new Error("Je hebt het maximale aantal inzendingen bereikt (24u)");
  }

  const id = randomUUID();
  const photoPath = await processAndUploadPhoto(file, id);

  const payload = {
    id,
    colleague_name: validation.data.colleague_name,
    company_name: validation.data.company_name || null,
    company_public: !!validation.data.company_public,
    department: validation.data.department || null,
    month: String(validation.data.month),
    title: validation.data.title || null,
    story: validation.data.story,
    photo_url: photoPath,
    submitter_name: validation.data.submitter_name || null,
    submitter_public: !!validation.data.submitter_public,
    submitter_email: validation.data.submitter_email,
    status: "pending" as NominationStatus,
    ip_hash: ipHash,
  };

  const { error } = await supabaseAdmin().from("nominations").insert(payload);
  if (error) throw error;

  return { slug: buildNominationSlug(id, validation.data.colleague_name) };
};

export const fetchApprovedNominations = async (params: {
  page?: number;
  pageSize?: number;
  month?: string;
  search?: string;
}): Promise<{ items: NominationWithAssets[]; total: number }> => {
  const page = params.page ?? 1;
  const pageSize = params.pageSize ?? 10;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  let query = supabaseAnon()
    .from("nominations")
    .select("*", { count: "exact" })
    .eq("status", "approved")
    .eq("is_deleted", false)
    .order("created_at", { ascending: false })
    .range(from, to);

  if (params.month) query = query.eq("month", params.month);
  if (params.search) {
    query = query.or(
      `colleague_name.ilike.%${params.search}%,title.ilike.%${params.search}%,story.ilike.%${params.search}%`,
    );
  }

  const { data, error, count } = await query;
  if (error) throw error;

  const items: NominationWithAssets[] = await Promise.all(
    (data || []).map(async (item) => ({
      ...(item as Nomination),
      signed_photo: await getSignedPhotoUrl(item.photo_url),
      slug: buildNominationSlug(item.id, item.colleague_name),
    })),
  );

  return { items, total: count ?? 0 };
};

export const fetchNominationBySlug = async (slug: string) => {
  const id = parseNominationIdFromSlug(slug);
  const { data, error } = await supabaseAnon()
    .from("nominations")
    .select("*")
    .eq("id", id)
    .eq("is_deleted", false)
    .single();
  if (error || !data) throw error || new Error("Niet gevonden");
  if (data.status !== "approved") {
    throw new Error("Niet beschikbaar");
  }
  const signedPhoto = await getSignedPhotoUrl(data.photo_url);
  return { nomination: data, signedPhoto };
};

export const submitReport = async (formData: FormData) => {
  const raw = {
    nomination_id: formData.get("nomination_id"),
    reason: formData.get("reason"),
    details: formData.get("details"),
    reporter_email: formData.get("reporter_email"),
  };
  const parsed = reportSchema.parse(raw);
  const { error } = await supabaseAnon().from("reports").insert(parsed);
  if (error) throw error;

  const { data: nomination } = await supabaseAdmin()
    .from("nominations")
    .select("reports_count")
    .eq("id", parsed.nomination_id)
    .single();

  await supabaseAdmin()
    .from("nominations")
    .update({ reports_count: (nomination?.reports_count || 0) + 1 })
    .eq("id", parsed.nomination_id);
};

export const submitRemovalRequest = async (formData: FormData) => {
  const raw = {
    nomination_id: formData.get("nomination_id"),
    requester_email: formData.get("requester_email"),
    details: formData.get("details"),
  };
  const parsed = removalRequestSchema.parse(raw);
  const { error } = await supabaseAnon().from("removal_requests").insert(parsed);
  if (error) throw error;
  return parsed;
};

export const adminListNominations = async (status?: NominationStatus | "all") => {
  let query = supabaseAdmin()
    .from("nominations")
    .select("*")
    .eq("is_deleted", false)
    .order("created_at", { ascending: false });
  if (status && status !== "all") query = query.eq("status", status);
  const { data, error } = await query;
  if (error) throw error;
  return (data as Nomination[]) ?? [];
};

export const adminUpdateStatus = async (params: {
  id: string;
  status: NominationStatus;
  reject_reason?: string | null;
  actorUserId?: string;
}) => {
  const { data: before } = await supabaseAdmin()
    .from("nominations")
    .select("*")
    .eq("id", params.id)
    .single();
  const { data, error } = await supabaseAdmin()
    .from("nominations")
    .update({
      status: params.status,
      reject_reason: params.reject_reason || null,
    })
    .eq("id", params.id)
    .select()
    .single();
  if (error) throw error;
  await supabaseAdmin().from("audit_log").insert({
    nomination_id: params.id,
    actor_user_id: params.actorUserId ?? null,
    action: `status:${params.status}`,
    before,
    after: data,
  });
  return data;
};

export const adminEditNomination = async (params: {
  id: string;
  title?: string | null;
  story?: string;
  moderation_notes?: string | null;
  actorUserId?: string;
}) => {
  const { data: before } = await supabaseAdmin()
    .from("nominations")
    .select("*")
    .eq("id", params.id)
    .single();
  const { data, error } = await supabaseAdmin()
    .from("nominations")
    .update({
      title: params.title ?? null,
      story: params.story ?? before?.story,
      moderation_notes: params.moderation_notes ?? null,
    })
    .eq("id", params.id)
    .select()
    .single();
  if (error) throw error;
  await supabaseAdmin().from("audit_log").insert({
    nomination_id: params.id,
    actor_user_id: params.actorUserId ?? null,
    action: "edit",
    before,
    after: data,
  });
  return data;
};

export const adminSoftDelete = async (params: { id: string; actorUserId?: string }) => {
  const adminClient = supabaseAdmin();
  const { data: before } = await adminClient
    .from("nominations")
    .select("*")
    .eq("id", params.id)
    .single();
  const { data, error } = await adminClient
    .from("nominations")
    .update({ is_deleted: true })
    .eq("id", params.id)
    .select()
    .single();
  if (error) throw error;
  if (before?.photo_url && !before.photo_url.startsWith("/placeholders/")) {
    await adminClient.storage.from(env.storageBucket).remove([before.photo_url]);
  }
  await adminClient.from("audit_log").insert({
    nomination_id: params.id,
    actor_user_id: params.actorUserId ?? null,
    action: "delete",
    before,
    after: data,
  });
  return data;
};

export const fetchReportsQueue = async () => {
  const { data, error } = await supabaseAdmin()
    .from("reports")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data as Report[]) ?? [];
};

export const fetchRemovalRequests = async () => {
  const { data, error } = await supabaseAdmin()
    .from("removal_requests")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data as RemovalRequest[]) ?? [];
};

export const adminUpdateReportStatus = async (params: { id: string; status: string }) => {
  const { error } = await supabaseAdmin()
    .from("reports")
    .update({ status: params.status })
    .eq("id", params.id);
  if (error) throw error;
};

export const adminUpdateRemovalStatus = async (params: { id: string; status: string }) => {
  const { error } = await supabaseAdmin()
    .from("removal_requests")
    .update({ status: params.status })
    .eq("id", params.id);
  if (error) throw error;
};
