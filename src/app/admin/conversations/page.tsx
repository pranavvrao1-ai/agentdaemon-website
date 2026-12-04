"use client";

import { Suspense, useState, useEffect, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import { useConversations } from "@/hooks/useConversations";
import { useConversation } from "@/hooks/useConversation";
import {
  ConversationInbox,
  type InboxFilterTab,
  type ProductFilter,
} from "@/components/admin/ConversationInbox";
import { ChatPanel } from "@/components/admin/ChatPanel";
import { DetailsPanel } from "@/components/admin/DetailsPanel";
import { useGlobalProduct } from "@/components/admin/ProductContext";
import type { Profile } from "@/lib/supabase/types";

function ConversationsWorkspace() {
  const searchParams = useSearchParams();
  const sidebarFilter = searchParams?.get("filter");
  const initialConvId = searchParams?.get("id");

  const { user } = useAdminAuth();
  const { conversations, refetch } = useConversations();

  const { product: globalProduct, setMobileChatOpen } = useGlobalProduct();
  const [selectedId, setSelectedId] = useState<string | null>(initialConvId);
  const [filterTab, setFilterTab] = useState<InboxFilterTab>("all");
  const [productFilter, setProductFilter] = useState<ProductFilter>("all");

  useEffect(() => {
    setProductFilter(globalProduct);
  }, [globalProduct]);
  const [searchQuery, setSearchQuery] = useState("");
  const [admins, setAdmins] = useState<Profile[]>([]);
  const [mobileView, setMobileView] = useState<"inbox" | "chat">("inbox");
  const [mobileDetailsOpen, setMobileDetailsOpen] = useState(false);

  useEffect(() => {
    setMobileChatOpen(mobileView === "chat");
    return () => setMobileChatOpen(false);
  }, [mobileView, setMobileChatOpen]);

  useEffect(() => {
    if (initialConvId) {
      setSelectedId(initialConvId);
      setMobileView("chat");
    }
  }, [initialConvId]);

  useEffect(() => {
    if (sidebarFilter === "waiting") setFilterTab("waiting");
    else if (sidebarFilter === "resolved") setFilterTab("resolved");
    else if (sidebarFilter === "mine" || sidebarFilter === "ai") {
      setFilterTab("all");
    }
  }, [sidebarFilter]);

  useEffect(() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) return;

    const supabase = createClient();
    supabase
      .from("profiles")
      .select("*")
      .in("role", ["admin", "agent"])
      .then(({ data }) => {
        if (data) setAdmins(data as Profile[]);
      });
  }, []);

  const scopedConversations = useMemo(() => {
    if (sidebarFilter === "mine" && user) {
      return conversations.filter((c) => c.assigned_admin_id === user.id);
    }
    if (sidebarFilter === "ai") {
      return conversations.filter((c) => c.mode === "ai");
    }
    return conversations;
  }, [conversations, sidebarFilter, user]);

  const {
    conversation,
    messages,
    notes,
    loading: convLoading,
    error: convError,
    refetch: refetchConversation,
    sendMessage,
    addNote,
    updateStatus,
    assignAdmin,
    resolve,
  } = useConversation(selectedId);

  const previousConversations = useMemo(() => {
    if (!conversation) return [];
    return conversations.filter(
      (c) =>
        c.id !== conversation.id &&
        ((conversation.visitor_email &&
          c.visitor_email === conversation.visitor_email) ||
          (conversation.visitor_id && c.visitor_id === conversation.visitor_id)),
    );
  }, [conversations, conversation]);

  function handleSelect(id: string) {
    setSelectedId(id);
    setMobileView("chat");
    setMobileDetailsOpen(false);
  }

  async function handleAssignToMe() {
    if (!user || !conversation) return;
    const otherAdminId =
      conversation.assigned_admin_id && conversation.assigned_admin_id !== user.id
        ? conversation.assigned_admin_id
        : null;
    if (otherAdminId) {
      const other = admins.find((a) => a.id === otherAdminId);
      const otherName = other?.display_name || other?.name || "your cofounder";
      const ok = window.confirm(
        `This conversation is currently handled by ${otherName}. Take over?`,
      );
      if (!ok) return;
    }
    await assignAdmin(user.id, Boolean(otherAdminId));
    await refetch();
  }

  async function handleReopen() {
    await updateStatus("active");
    await refetch();
  }

  async function handleReturnToAI() {
    await updateStatus("active", "ai");
    await refetch();
  }

  async function handleResolve() {
    await resolve();
    await refetch();
  }

  function handleExport() {
    if (!conversation) return;
    const lines = [
      `AgentDaemon Support Transcript`,
      `Conversation ID: ${conversation.id}`,
      `Visitor: ${conversation.visitor_name || "Anonymous"} (${conversation.visitor_email || "No email"})`,
      `Status: ${conversation.status} | Mode: ${conversation.mode}`,
      `Started: ${new Date(conversation.created_at).toISOString()}`,
      `---`,
      ...messages.map(
        (m) =>
          `[${new Date(m.created_at).toLocaleString()}] ${m.sender_name || m.sender_type}: ${m.content}`,
      ),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `transcript-${conversation.id.slice(0, 8)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="conversations-layout" data-mobile-view={mobileView}>
      <ConversationInbox
        conversations={scopedConversations}
        selectedId={selectedId}
        onSelect={handleSelect}
        filter={filterTab}
        onFilterChange={setFilterTab}
        productFilter={productFilter}
        onProductFilterChange={setProductFilter}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        admins={admins}
      />

      <ChatPanel
        conversation={conversation}
        messages={messages}
        loading={convLoading}
        error={convError}
        onRetry={refetchConversation}
        onSendMessage={sendMessage}
        onAssign={handleAssignToMe}
        onResolve={handleResolve}
        onReopen={handleReopen}
        onReturnToAI={handleReturnToAI}
        onExport={handleExport}
        currentAdminId={user?.id}
        admins={admins}
        onMobileBack={() => setMobileView("inbox")}
        onToggleMobileDetails={() => setMobileDetailsOpen((prev) => !prev)}
      />

      <DetailsPanel
        conversation={conversation}
        notes={notes}
        admins={admins}
        previousConversations={previousConversations}
        onAddNote={addNote}
        onReassign={async (adminId) => {
          await assignAdmin(adminId, true);
          await refetch();
        }}
        onSelectConversation={handleSelect}
        mobileOpen={mobileDetailsOpen}
        onCloseMobile={() => setMobileDetailsOpen(false)}
      />
    </div>
  );
}

export default function AdminConversationsPage() {
  return (
    <Suspense
      fallback={
        <div className="admin-guard-center">
          <div className="admin-spinner" aria-label="Loading conversations" />
        </div>
      }
    >
      <ConversationsWorkspace />
    </Suspense>
  );
}
