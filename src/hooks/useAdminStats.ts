"use client";

import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";

export type AdminStats = {
  total: number;
  open: number;
  waiting: number;
  activeHuman: number;
  resolved: number;
  aiHandled: number;
};

const EMPTY_STATS: AdminStats = {
  total: 0,
  open: 0,
  waiting: 0,
  activeHuman: 0,
  resolved: 0,
  aiHandled: 0,
};

function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
}

export function useAdminStats() {
  const [stats, setStats] = useState<AdminStats>(EMPTY_STATS);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = useCallback(async () => {
    if (!isSupabaseConfigured()) {
      setStats(EMPTY_STATS);
      setLoading(false);
      return;
    }

    try {
      const supabase = createClient();
      const { data, error: fetchError } = await supabase
        .from("conversations")
        .select("status, mode");

      if (fetchError) {
        setError(fetchError.message);
        setLoading(false);
        return;
      }

      const rows = (data ?? []) as Array<{ status: string; mode: string }>;
      const total = rows.length;
      const resolved = rows.filter((r) => r.status === "resolved").length;
      const open = total - resolved;
      const waiting = rows.filter(
        (r) => r.status === "waiting" || r.mode === "waiting_human",
      ).length;
      const activeHuman = rows.filter(
        (r) => r.status !== "resolved" && r.mode === "human",
      ).length;
      const aiHandled = rows.filter((r) => r.mode === "ai").length;

      setStats({
        total,
        open,
        waiting,
        activeHuman,
        resolved,
        aiHandled,
      });
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load stats");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();

    const interval = setInterval(fetchStats, 30000);

    if (!isSupabaseConfigured()) {
      return () => clearInterval(interval);
    }

    const supabase = createClient();
    const channel = supabase
      .channel("admin-stats-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "conversations" },
        () => {
          fetchStats();
        },
      )
      .subscribe();

    return () => {
      clearInterval(interval);
      supabase.removeChannel(channel);
    };
  }, [fetchStats]);

  return { stats, loading, error, refetch: fetchStats };
}
