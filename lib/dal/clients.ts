import { createClient } from "@/lib/supabase/server";
import { getSupabaseEnv } from "@/lib/supabase/env";
import type { Client, ProjectStatus } from "@/types/database";

export interface ClientListItem extends Client {
  totalProjects: number;
  activeProjects: number;
}

export interface ClientLinkedProject {
  id: string;
  name: string;
  status: ProjectStatus;
  due_date: string | null;
  updated_at: string;
}

export interface ClientDetailData {
  client: Client;
  projects: ClientLinkedProject[];
}

export async function getWorkspaceClients(): Promise<ClientListItem[]> {
  if (!getSupabaseEnv().isConfigured) return [];

  const supabase = await createClient();

  const [clientsRes, projectsRes] = await Promise.all([
    supabase
      .from("clients")
      .select("*")
      .order("created_at", { ascending: false })
      .returns<Client[]>(),
    supabase
      .from("projects")
      .select("id, client_id, status")
      .not("client_id", "is", null)
      .returns<{ id: string; client_id: string | null; status: ProjectStatus }[]>(),
  ]);

  const clients = clientsRes.data ?? [];
  const projects = projectsRes.data ?? [];

  const counts = new Map<string, { total: number; active: number }>();
  for (const p of projects) {
    if (!p.client_id) continue;
    const prev = counts.get(p.client_id) ?? { total: 0, active: 0 };
    prev.total += 1;
    if (p.status === "active") prev.active += 1;
    counts.set(p.client_id, prev);
  }

  return clients.map((c) => {
    const cCounts = counts.get(c.id) ?? { total: 0, active: 0 };
    return {
      ...c,
      totalProjects: cCounts.total,
      activeProjects: cCounts.active,
    };
  });
}

export async function getClientById(
  clientId: string
): Promise<ClientDetailData | null> {
  if (!getSupabaseEnv().isConfigured) return null;

  const supabase = await createClient();

  const { data: client } = await supabase
    .from("clients")
    .select("*")
    .eq("id", clientId)
    .maybeSingle<Client>();

  if (!client) return null;

  const { data: projects } = await supabase
    .from("projects")
    .select("id, name, status, due_date, updated_at")
    .eq("client_id", clientId)
    .order("updated_at", { ascending: false })
    .returns<ClientLinkedProject[]>();

  return {
    client,
    projects: projects ?? [],
  };
}
