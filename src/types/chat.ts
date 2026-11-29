// ---------------------------------------------------------------------------
// Chat types – shared between the widget, hooks, and API routes.
// ---------------------------------------------------------------------------

/** A single chat message. */
export interface Message {
  id: string;
  conversation_id: string;
  sender_type: 'visitor' | 'ai' | 'admin';
  sender_name?: string;
  content: string;
  created_at: string;
  status?: 'sending' | 'sent' | 'error';
}

/** A chat conversation. */
export interface Conversation {
  id: string;
  status: 'active' | 'waiting' | 'assigned' | 'resolved';
  mode: 'ai' | 'waiting_human' | 'human';
  visitor_name?: string;
  visitor_email?: string;
  created_at?: string;
  updated_at?: string;
}

/** Visitor identity collected before human hand-off. */
export interface VisitorInfo {
  name?: string;
  email?: string;
}

/** Payload sent to POST /api/chat. */
export interface ChatRequest {
  conversationId: string;
  sessionToken: string;
  content: string;
  senderType: 'visitor';
}

/** Response from POST /api/chat. */
export interface ChatResponse {
  message: Message;
  aiMessage?: Message | null;
  aiReply?: Message | null;
  mode?: 'ai' | 'waiting_human' | 'human';
}

/** Payload sent to POST /api/conversations. */
export interface CreateConversationResponse {
  conversation: Conversation;
  sessionToken: string;
}
