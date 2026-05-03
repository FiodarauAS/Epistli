"use client";

import { useEffect, useState } from "react";
import { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";

export interface Credits {
  balance: number;
  hasActiveSubscription: boolean;
  canAnalyze: boolean;
}

export function useCredits(user: User | null) {
  const [credits, setCredits] = useState<Credits | null>(null);

  useEffect(() => {
    if (!user) { setCredits(null); return; }
    fetchCredits();
  }, [user]);

  async function fetchCredits() {
    if (!user) return;
    const supabase = createClient();

    const [{ data: creditData }, { data: subData }] = await Promise.all([
      supabase.from("user_credits").select("balance").eq("user_id", user.id).single(),
      supabase.from("subscriptions").select("status, current_period_end").eq("user_id", user.id).single(),
    ]);

    const hasActiveSub =
      subData?.status === "active" &&
      subData?.current_period_end != null &&
      new Date(subData.current_period_end) > new Date();

    const balance = creditData?.balance ?? 0;

    setCredits({
      balance,
      hasActiveSubscription: hasActiveSub,
      canAnalyze: hasActiveSub || balance > 0,
    });
  }

  return { credits, refetchCredits: fetchCredits };
}
