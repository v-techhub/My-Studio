"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseEnv } from "@/lib/supabase/env";
import { notifyFileUploaded } from "@/lib/email/notifications";

const MAX_FILE_SIZE_BYTES = 26_214_400; // 25 MB

const recordFileSchema = z.object({
  fileId: z.string().uuid("Invalid file ID."),
  projectId: z.string().uuid("Invalid project ID."),
  storagePath: z.string().min(1),
  name: z.string().trim().min(1, "File name is required.").max(255),
  mimeType: z
    .string()
    .trim()
    .max(200)
    .default("application/octet-stream"),
  sizeBytes: z
    .number()
    .int()
    .min(0)
    .max(MAX_FILE_SIZE_BYTES, "File exceeds the 25 MB limit."),
});

export async function recordFileMetadataAction(input: {
  fileId: string;
  projectId: string;
  storagePath: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
}): Promise<{ ok?: boolean; error?: string }> {
  const parsed = recordFileSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Invalid file metadata.",
    };
  }

  // Enforce strict {project_id}/{file_id}/... path convention
  const expectedPrefix = `${parsed.data.projectId}/${parsed.data.fileId}/`;
  if (!parsed.data.storagePath.startsWith(expectedPrefix)) {
    return { error: "Invalid storage path." };
  }

  if (!getSupabaseEnv().isConfigured) {
    return { error: "Supabase is not configured." };
  }

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;
  if (!userId) {
    return { error: "Your session expired. Please sign in again." };
  }

  const { error } = await supabase.from("files").insert({
    id: parsed.data.fileId,
    project_id: parsed.data.projectId,
    storage_path: parsed.data.storagePath,
    name: parsed.data.name,
    mime_type: parsed.data.mimeType || "application/octet-stream",
    size_bytes: parsed.data.sizeBytes,
    uploaded_by: userId,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/projects/${parsed.data.projectId}`);
  revalidatePath(`/projects/${parsed.data.projectId}/files`);
  revalidatePath("/dashboard");

  after(async () => {
    await notifyFileUploaded({
      projectId: parsed.data.projectId,
      uploaderId: userId,
      fileName: parsed.data.name,
      sizeBytes: parsed.data.sizeBytes,
    });
  });

  return { ok: true };
}

export async function createFileDownloadUrlAction(
  projectId: string,
  fileId: string
): Promise<{ ok?: boolean; url?: string; error?: string }> {
  if (
    !z.string().uuid().safeParse(projectId).success ||
    !z.string().uuid().safeParse(fileId).success
  ) {
    return { error: "Invalid file reference." };
  }

  if (!getSupabaseEnv().isConfigured) {
    return { error: "Supabase is not configured." };
  }

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  if (!claimsData?.claims?.sub) {
    return { error: "Unauthorized." };
  }

  // RLS ensures only verified project members can read this file row
  const { data: fileRow, error: lookupError } = await supabase
    .from("files")
    .select("storage_path, name")
    .eq("id", fileId)
    .eq("project_id", projectId)
    .single<{ storage_path: string; name: string }>();

  if (lookupError || !fileRow) {
    return { error: "File not found or access denied." };
  }

  // Short-lived 60-second signed URL for private bucket access
  const { data: signed, error: signError } = await supabase.storage
    .from("project-files")
    .createSignedUrl(fileRow.storage_path, 60, {
      download: fileRow.name,
    });

  if (signError || !signed?.signedUrl) {
    return { error: signError?.message || "Could not generate download link." };
  }

  return { ok: true, url: signed.signedUrl };
}

export async function deleteFileAction(
  projectId: string,
  fileId: string
): Promise<{ ok?: boolean; error?: string }> {
  if (
    !z.string().uuid().safeParse(projectId).success ||
    !z.string().uuid().safeParse(fileId).success
  ) {
    return { error: "Invalid file reference." };
  }

  if (!getSupabaseEnv().isConfigured) {
    return { error: "Supabase is not configured." };
  }

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  if (!claimsData?.claims?.sub) {
    return { error: "Unauthorized." };
  }

  const { data: fileRow } = await supabase
    .from("files")
    .select("storage_path")
    .eq("id", fileId)
    .eq("project_id", projectId)
    .single<{ storage_path: string }>();

  if (!fileRow) {
    return { error: "File not found." };
  }

  // Delete metadata row first (RLS enforces owner or uploader)
  const { error: dbError } = await supabase
    .from("files")
    .delete()
    .eq("id", fileId)
    .eq("project_id", projectId);

  if (dbError) {
    return { error: dbError.message || "You do not have permission to delete this file." };
  }

  // Clean up object from private storage bucket
  await supabase.storage.from("project-files").remove([fileRow.storage_path]);

  revalidatePath(`/projects/${projectId}`);
  revalidatePath(`/projects/${projectId}/files`);
  revalidatePath("/dashboard");

  return { ok: true };
}
