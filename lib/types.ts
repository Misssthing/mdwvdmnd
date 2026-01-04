export type NominationStatus = "pending" | "approved" | "rejected";

export type Nomination = {
  id: string;
  colleague_name: string;
  company_name: string | null;
  company_public: boolean;
  department: string | null;
  month: string;
  title: string | null;
  story: string;
  photo_url: string;
  submitter_name: string | null;
  submitter_public: boolean;
  submitter_email: string;
  status: NominationStatus;
  reject_reason: string | null;
  created_at: string;
  updated_at: string;
  ip_hash: string | null;
  reports_count: number;
  moderation_notes: string | null;
  is_deleted: boolean;
};

export type Report = {
  id: string;
  nomination_id: string | null;
  reason: string | null;
  details: string | null;
  reporter_email: string | null;
  created_at: string;
  status: string;
};

export type RemovalRequest = {
  id: string;
  nomination_id: string | null;
  requester_email: string;
  details: string;
  status: string;
  created_at: string;
};

export type AuditLog = {
  id: string;
  nomination_id: string | null;
  actor_user_id: string | null;
  action: string | null;
  before: Record<string, unknown> | null;
  after: Record<string, unknown> | null;
  created_at: string;
};

export type Admin = {
  id: string;
  email: string;
  role: "admin" | "moderator";
  created_at: string;
};
