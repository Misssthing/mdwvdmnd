import { redirect } from "next/navigation";
import { supabaseAdmin, supabaseServer } from "./supabase";

export const getSessionUser = async () => {
  const client = supabaseServer();
  const { data, error } = await client.auth.getUser();
  if (error) return null;
  return data.user;
};

export const requireAdminUser = async () => {
  const user = await getSessionUser();
  if (!user?.email) redirect("/admin/login");
  const { data, error } = await supabaseAdmin()
    .from("admins")
    .select("role")
    .eq("email", user.email)
    .maybeSingle();
  if (error || !data) redirect("/admin/login");
  return { user, role: data.role as "admin" | "moderator" };
};
