import type { SiteContent } from "../types/content";
import { supabase } from "./supabase";

const TABLE = "site_content";
const PUBLISHED_ID = "published";
const LEGACY_ID = "main";

function ensureSupabase() {
  if (!supabase) {
    throw new Error("Supabase 未配置：请设置 VITE_SUPABASE_URL 和 VITE_SUPABASE_ANON_KEY");
  }
  return supabase;
}

async function fetchContentById(id: string): Promise<SiteContent | null> {
  const client = ensureSupabase();
  const { data, error } = await client.from(TABLE).select("content").eq("id", id).single();

  if (error) {
    if (error.code === "PGRST116") return null;
    throw error;
  }

  return (data?.content as SiteContent) ?? null;
}

async function upsertContentById(id: string, content: SiteContent): Promise<void> {
  const client = ensureSupabase();
  const { error } = await client.from(TABLE).upsert(
    {
      id,
      content,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" },
  );

  if (error) throw error;
}

export async function fetchPublishedContent(): Promise<SiteContent | null> {
  const published = await fetchContentById(PUBLISHED_ID);
  if (published) return published;

  const legacy = await fetchContentById(LEGACY_ID);
  return legacy;
}

export async function savePublishedContent(next: SiteContent): Promise<void> {
  await upsertContentById(PUBLISHED_ID, next);
}

// Backward compatibility
export async function fetchDraftContent(): Promise<SiteContent | null> {
  return fetchPublishedContent();
}

export async function saveDraftContent(next: SiteContent): Promise<void> {
  return savePublishedContent(next);
}

export async function publishDraftContent(): Promise<void> {
  return;
}

export async function fetchRemoteContent(): Promise<SiteContent | null> {
  return fetchPublishedContent();
}

export async function saveRemoteContent(next: SiteContent): Promise<void> {
  return savePublishedContent(next);
}
