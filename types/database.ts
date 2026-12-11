export type WorkspaceRole = "owner";
export type ProjectStatus = "active" | "on_hold" | "completed" | "archived";
export type ProjectMemberRole = "owner" | "client";
export type TaskStatus = "todo" | "in_progress" | "in_review" | "done";
export type TaskPriority = "low" | "medium" | "high" | "urgent";
export type ActivityType =
  | "project_created"
  | "project_status_changed"
  | "member_joined"
  | "task_created"
  | "task_status_changed"
  | "file_uploaded";

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  avatar_path: string | null;
  discipline: string | null;
  client_volume: string | null;
  replaced_tools: string[];
  accent_color: string;
  onboarding_completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Workspace {
  id: string;
  name: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface WorkspaceMember {
  id: string;
  workspace_id: string;
  user_id: string;
  role: WorkspaceRole;
  created_at: string;
}

export interface Client {
  id: string;
  workspace_id: string;
  name: string;
  company: string | null;
  email: string | null;
  phone: string | null;
  notes: string | null;
  archived_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Project {
  id: string;
  workspace_id: string;
  client_id: string | null;
  name: string;
  description: string | null;
  status: ProjectStatus;
  due_date: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface ProjectMember {
  id: string;
  project_id: string;
  user_id: string;
  role: ProjectMemberRole;
  last_read_at: string;
  joined_at: string;
}

export interface Invitation {
  id: string;
  project_id: string;
  email: string;
  token_hash: string;
  invited_by: string;
  expires_at: string;
  accepted_at: string | null;
  revoked_at: string | null;
  created_at: string;
}

export interface Message {
  id: string;
  project_id: string;
  sender_id: string;
  body: string;
  created_at: string;
}

export interface Task {
  id: string;
  project_id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  assignee_id: string | null;
  due_date: string | null;
  position: number;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface ProjectFile {
  id: string;
  project_id: string;
  storage_path: string;
  name: string;
  mime_type: string;
  size_bytes: number;
  uploaded_by: string;
  created_at: string;
}

export interface ActivityLog {
  id: string;
  project_id: string;
  actor_id: string | null;
  type: ActivityType;
  payload: Record<string, unknown>;
  created_at: string;
}
