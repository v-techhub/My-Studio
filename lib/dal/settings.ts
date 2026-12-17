import { requireUser, getUserWorkspace } from "@/lib/dal/auth";
import { mergeUserPreferences } from "@/features/settings/schemas";
import type {
  UserPreferences,
  WorkspaceConnectorsMap,
} from "@/types/database";

export interface SettingsPageData {
  userId: string;
  email: string;
  fullName: string;
  avatarUrl: string | null;
  studioName: string;
  discipline: string;
  clientVolume: string;
  accentColor: string;
  isWorkspaceOwner: boolean;
  preferences: UserPreferences;
  connectors: WorkspaceConnectorsMap;
}

export async function getSettingsPageData(): Promise<SettingsPageData> {
  const user = await requireUser();
  const workspace = await getUserWorkspace(user.id);

  const firstName =
    user.fullName.trim().split(/\s+/)[0] ||
    user.email.split("@")[0] ||
    "My";

  return {
    userId: user.id,
    email: user.email,
    fullName: user.fullName,
    avatarUrl: user.avatarUrl,
    studioName: workspace?.name ?? `${firstName}'s Studio`,
    discipline: user.profile?.discipline ?? "",
    clientVolume: user.profile?.client_volume ?? "",
    accentColor: user.profile?.accent_color ?? "blue",
    isWorkspaceOwner: Boolean(workspace),
    preferences: mergeUserPreferences(user.profile?.preferences),
    connectors: workspace?.connectors ?? {},
  };
}
