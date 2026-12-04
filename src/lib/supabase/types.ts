/**
 * Database types derived from the SQL schema.
 *
 * In production you would generate these with:
 *   npx supabase gen types typescript --project-id <id> > src/lib/supabase/types.ts
 *
 * This hand-written version mirrors the schema exactly and is safe to use until
 * automatic generation is set up.
 */

/* ------------------------------------------------------------------ */
/* Utility                                                             */
/* ------------------------------------------------------------------ */
type Timestamps = {
  created_at: string;
};

/* ------------------------------------------------------------------ */
/* Row types                                                           */
/* ------------------------------------------------------------------ */

export type Profile = {
  id: string;
  name: string;
  email: string;
  role: "admin" | "agent";
  display_name: string | null;
  created_at: string;
};

export type ConversationStatus = "active" | "waiting" | "assigned" | "resolved";
export type ConversationMode = "ai" | "waiting_human" | "human";
export type ProductSource = "agentdaemon" | "arbiter" | "incident-agent" | "gatehub";

export type Conversation = {
  id: string;
  visitor_id: string | null;
  visitor_name: string | null;
  visitor_email: string | null;
  product_source: ProductSource;
  status: ConversationStatus;
  mode: ConversationMode;
  assigned_admin_id: string | null;
  created_at: string;
  updated_at: string;
  resolved_at: string | null;
  metadata: Record<string, unknown>;
};

export type SenderType = "visitor" | "ai" | "admin";

export type Message = {
  id: string;
  conversation_id: string;
  sender_type: SenderType;
  sender_id: string | null;
  sender_name: string | null;
  content: string;
  created_at: string;
  read_at: string | null;
};

export type VisitorSession = {
  id: string;
  conversation_id: string;
  session_token: string;
  visitor_name: string | null;
  visitor_email: string | null;
  created_at: string;
  last_seen_at: string;
  metadata: Record<string, unknown>;
};

export type InternalNote = {
  id: string;
  conversation_id: string;
  admin_id: string;
  content: string;
  created_at: string;
};

export type ConversationEvent = {
  id: string;
  conversation_id: string;
  actor_id: string | null;
  event_type: string;
  metadata: Record<string, unknown>;
  created_at: string;
};

export type FaqEntry = {
  id: string;
  question: string;
  answer: string;
  category: string | null;
  is_published: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type KnowledgeSource = {
  id: string;
  title: string;
  content: string;
  source_type: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type ChatSettings = {
  id: string;
  welcome_message: string;
  suggested_questions: string[];
  ai_enabled: boolean;
  ai_provider: string;
  ai_model: string | null;
  updated_at: string;
};

/* ------------------------------------------------------------------ */
/* Insert / Update helpers                                             */
/* ------------------------------------------------------------------ */

export type ProfileInsert = Omit<Profile, "created_at"> & Partial<Timestamps>;
export type ProfileUpdate = Partial<Omit<Profile, "id" | "created_at">>;

export type ConversationInsert = Partial<Omit<Conversation, "id" | "created_at" | "updated_at">>;
export type ConversationUpdate = Partial<Omit<Conversation, "id" | "created_at">>;

export type MessageInsert = Omit<Message, "id" | "created_at" | "read_at"> & {
  id?: string;
  read_at?: string | null;
};
export type MessageUpdate = Partial<Pick<Message, "read_at">>;

export type VisitorSessionInsert = Omit<VisitorSession, "id" | "created_at" | "last_seen_at"> & {
  id?: string;
};

export type InternalNoteInsert = Omit<InternalNote, "id" | "created_at">;

export type FaqEntryInsert = Omit<FaqEntry, "id" | "created_at" | "updated_at">;
export type FaqEntryUpdate = Partial<Omit<FaqEntry, "id" | "created_at" | "updated_at">>;

export type KnowledgeSourceInsert = Omit<KnowledgeSource, "id" | "created_at" | "updated_at">;
export type KnowledgeSourceUpdate = Partial<Omit<KnowledgeSource, "id" | "created_at" | "updated_at">>;

export type ChatSettingsUpdate = Partial<Omit<ChatSettings, "id" | "updated_at">>;

/* ------------------------------------------------------------------ */
/* Database interface (Supabase generic)                               */
/* ------------------------------------------------------------------ */

export type PushSubscriptionRow = {
  id: string;
  admin_id: string;
  endpoint: string;
  p256dh: string;
  auth: string;
  device_name: string | null;
  user_agent: string | null;
  created_at: string;
  updated_at: string;
  last_used_at: string | null;
};

export type NotificationPreferences = {
  admin_id: string;
  enabled: boolean;
  agentdaemon_enabled: boolean;
  arbiter_enabled: boolean;
  incident_agent_enabled: boolean;
  gatehub_enabled: boolean;
  new_message_enabled: boolean;
  human_request_enabled: boolean;
  website_unavailable_enabled?: boolean;
  infra_error_enabled?: boolean;
  unusual_traffic_enabled?: boolean;
  deployment_failed_enabled?: boolean;
  api_degraded_enabled?: boolean;
  updated_at: string;
};

export type AnalyticsEventRow = {
  id: string;
  product_source: ProductSource;
  session_id: string;
  path: string;
  referrer: string | null;
  utm_source: string | null;
  country: string | null;
  device_type: "desktop" | "tablet" | "mobile";
  browser: string;
  created_at: string;
};

export type WebsiteConfigRow = {
  product_source: ProductSource;
  maintenance_mode: boolean;
  banner_enabled: boolean;
  banner_text: string;
  widget_enabled: boolean;
  feature_flags: Record<string, unknown>;
  updated_by: string | null;
  updated_at: string;
};

export type AuditLogRow = {
  id: string;
  product_source: ProductSource | "ecosystem";
  actor_id: string | null;
  actor_name: string | null;
  action: string;
  target_type: string | null;
  target_id: string | null;
  result: "success" | "failure" | "warning";
  metadata: Record<string, unknown>;
  created_at: string;
};

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: ProfileInsert;
        Update: ProfileUpdate;
        Relationships: [];
      };
      conversations: {
        Row: Conversation;
        Insert: ConversationInsert;
        Update: ConversationUpdate;
        Relationships: [];
      };
      messages: {
        Row: Message;
        Insert: MessageInsert;
        Update: MessageUpdate;
        Relationships: [];
      };
      visitor_sessions: {
        Row: VisitorSession;
        Insert: VisitorSessionInsert;
        Update: Partial<VisitorSession>;
        Relationships: [];
      };
      internal_notes: {
        Row: InternalNote;
        Insert: InternalNoteInsert;
        Update: never;
        Relationships: [];
      };
      conversation_events: {
        Row: ConversationEvent;
        Insert: Omit<ConversationEvent, "id" | "created_at">;
        Update: never;
        Relationships: [];
      };
      faq_entries: {
        Row: FaqEntry;
        Insert: FaqEntryInsert;
        Update: FaqEntryUpdate;
        Relationships: [];
      };
      knowledge_sources: {
        Row: KnowledgeSource;
        Insert: KnowledgeSourceInsert;
        Update: KnowledgeSourceUpdate;
        Relationships: [];
      };
      chat_settings: {
        Row: ChatSettings;
        Insert: Omit<ChatSettings, "id" | "updated_at">;
        Update: ChatSettingsUpdate;
        Relationships: [];
      };
      push_subscriptions: {
        Row: PushSubscriptionRow;
        Insert: Omit<PushSubscriptionRow, "id" | "created_at" | "updated_at" | "last_used_at"> & {
          last_used_at?: string | null;
        };
        Update: Partial<Omit<PushSubscriptionRow, "id" | "created_at">>;
        Relationships: [];
      };
      notification_preferences: {
        Row: NotificationPreferences;
        Insert: Omit<NotificationPreferences, "updated_at">;
        Update: Partial<Omit<NotificationPreferences, "admin_id" | "updated_at">>;
        Relationships: [];
      };
      analytics_events: {
        Row: AnalyticsEventRow;
        Insert: Omit<AnalyticsEventRow, "id" | "created_at">;
        Update: never;
        Relationships: [];
      };
      website_configs: {
        Row: WebsiteConfigRow;
        Insert: Partial<WebsiteConfigRow> & { product_source: ProductSource };
        Update: Partial<WebsiteConfigRow>;
        Relationships: [];
      };
      audit_logs: {
        Row: AuditLogRow;
        Insert: Omit<AuditLogRow, "id" | "created_at">;
        Update: never;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
  };
};
