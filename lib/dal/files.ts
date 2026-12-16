import { createClient } from "@/lib/supabase/server";
import { getSupabaseEnv } from "@/lib/supabase/env";

export interface ProjectFileItem {
  id: string;
  project_id: string;
  storage_path: string;
  name: string;
  mime_type: string;
  size_bytes: number;
  uploaded_by: string;
  uploaderName: string;
  created_at: string;
}

export async function getProjectFiles(
  projectId: string
): Promise<ProjectFileItem[]> {
  if (!getSupabaseEnv().isConfigured) return [];

  const supabase = await createClient();
  const { data } = await supabase
    .from("files")
    .select(
      "id, project_id, storage_path, name, mime_type, size_bytes, uploaded_by, created_at, uploader:profiles!files_uploaded_by_fkey(full_name, email)"
    )
    .eq("project_id", projectId)
    .order("created_at", { ascending: false })
    .returns<
      {
        id: string;
        project_id: string;
        storage_path: string;
        name: string;
        mime_type: string;
        size_bytes: number;
        uploaded_by: string;
        created_at: string;
        uploader: { full_name: string | null; email: string } | null;
      }[]
    >();

  return (data ?? []).map((row) => ({
    id: row.id,
    project_id: row.project_id,
    storage_path: row.storage_path,
    name: row.name,
    mime_type: row.mime_type,
    size_bytes: Number(row.size_bytes) || 0,
    uploaded_by: row.uploaded_by,
    uploaderName:
      row.uploader?.full_name?.trim() || row.uploader?.email || "Studio Member",
    created_at: row.created_at,
  }));
}
