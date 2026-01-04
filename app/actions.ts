'use server';

import {
  adminEditNomination,
  adminSoftDelete,
  adminUpdateStatus,
  adminUpdateRemovalStatus,
  adminUpdateReportStatus,
  createNomination,
  submitRemovalRequest,
  submitReport,
} from "@/lib/nominations";
import { requireAdminUser } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { supabaseServer } from "@/lib/supabase";
import { redirect } from "next/navigation";
import type { NominationStatus } from "@/lib/types";

export type ActionState = { success?: boolean; error?: string; slug?: string };

export async function submitNominationAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const { slug } = await createNomination(formData);
    revalidatePath("/feed");
    return { success: true, slug };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Onbekende fout";
    return { success: false, error: message };
  }
}

export async function submitReportAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    await submitReport(formData);
    return { success: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Onbekende fout";
    return { success: false, error: message };
  }
}

export async function submitRemovalRequestAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    await submitRemovalRequest(formData);
    return { success: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Onbekende fout";
    return { success: false, error: message };
  }
}

export async function adminUpdateStatusAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const { user } = await requireAdminUser();
    await adminUpdateStatus({
      id: String(formData.get("id")),
      status: String(formData.get("status")) as NominationStatus,
      reject_reason: formData.get("reject_reason")?.toString() || null,
      actorUserId: user?.id,
    });
    revalidatePath("/admin");
    revalidatePath("/feed");
    return { success: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Onbekende fout";
    return { success: false, error: message };
  }
}

export async function adminEditNominationAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const { user } = await requireAdminUser();
    await adminEditNomination({
      id: String(formData.get("id")),
      title: formData.get("title")?.toString() ?? null,
      story: formData.get("story")?.toString() ?? undefined,
      moderation_notes: formData.get("moderation_notes")?.toString() ?? null,
      actorUserId: user?.id,
    });
    revalidatePath("/admin");
    revalidatePath("/feed");
    return { success: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Onbekende fout";
    return { success: false, error: message };
  }
}

export async function adminSoftDeleteAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const { user } = await requireAdminUser();
    await adminSoftDelete({
      id: String(formData.get("id")),
      actorUserId: user?.id,
    });
    revalidatePath("/admin");
    revalidatePath("/feed");
    return { success: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Onbekende fout";
    return { success: false, error: message };
  }
}

export async function adminSignInAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const email = String(formData.get("email") || "");
  const password = String(formData.get("password") || "");
  try {
    const supa = supabaseServer();
    const { error } = await supa.auth.signInWithPassword({ email, password });
    if (error) throw error;
    revalidatePath("/admin");
    return { success: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Onbekende fout";
    return { success: false, error: message };
  }
}

export async function adminSignOutAction() {
  const supa = supabaseServer();
  await supa.auth.signOut();
  redirect("/admin/login");
}

export async function adminUpdateReportStatusAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    await requireAdminUser();
    await adminUpdateReportStatus({
      id: String(formData.get("id")),
      status: String(formData.get("status")),
    });
    revalidatePath("/admin");
    return { success: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Onbekende fout";
    return { success: false, error: message };
  }
}

export async function adminUpdateRemovalStatusAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    await requireAdminUser();
    await adminUpdateRemovalStatus({
      id: String(formData.get("id")),
      status: String(formData.get("status")),
    });
    revalidatePath("/admin");
    return { success: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Onbekende fout";
    return { success: false, error: message };
  }
}
