"use client";

import { createBrowserClient } from "@supabase/ssr";
import { env, useMock } from "@/lib/env";

export function createClient() {
  if (useMock) return null;
  return createBrowserClient(env.supabaseUrl, env.supabaseAnonKey);
}
