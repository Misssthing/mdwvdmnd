import { createServerClient } from "@supabase/auth-helpers-nextjs";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { env } from "./env";
import type { Nomination } from "./types";

type DB = {
  public: {
    Tables: {
      nominations: { Row: Nomination };
      reports: { Row: unknown };
      audit_log: { Row: unknown };
      removal_requests: { Row: unknown };
      admins: { Row: unknown };
    };
  };
};

type CookieOptions = {
  path?: string;
  domain?: string;
  maxAge?: number;
  expires?: Date;
  sameSite?: "lax" | "strict" | "none";
  secure?: boolean;
  httpOnly?: boolean;
};

export const supabaseAdmin = (): SupabaseClient<DB> =>
  createClient<DB>(env.supabaseUrl, env.supabaseServiceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

export const supabaseAnon = (): SupabaseClient<DB> =>
  createClient<DB>(env.supabaseUrl, env.supabaseAnonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

export const supabaseServer = () =>
  createServerClient<DB>(env.supabaseUrl, env.supabaseAnonKey, {
    cookies: {
      get(name: string) {
        return cookies().get(name)?.value;
      },
      set(name: string, value: string, options: CookieOptions = {}) {
        cookies().set({ name, value, ...options });
      },
      remove(name: string, options: CookieOptions = {}) {
        cookies().set({ name, value: "", ...options, maxAge: 0 });
      },
    },
  });

export const withServiceClient = <T>(
  fn: (client: SupabaseClient<DB>) => Promise<T>,
) => fn(supabaseAdmin());
