"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "./AuthContext";

export interface HouseholdMember {
  id:        string;
  user_id:   string;
  role:      "owner" | "member";
  joined_at: string;
}

interface HouseholdContextType {
  householdId:   string;
  householdName: string;
  role:          "owner" | "member";
  members:       HouseholdMember[];
  isLoading:     boolean;
}

const HouseholdContext = createContext<HouseholdContextType | undefined>(undefined);

async function fetchHousehold(userId: string) {
  const { data: membership, error: memErr } = await supabase
    .from("household_members")
    .select("id, household_id, role, joined_at, user_id")
    .eq("user_id", userId)
    .eq("is_active", true)
    .single();

  if (memErr || !membership) throw memErr ?? new Error("No household membership found");

  const { data: household, error: hhErr } = await supabase
    .from("households")
    .select("id, name")
    .eq("id", membership.household_id)
    .single();

  if (hhErr || !household) throw hhErr ?? new Error("Household not found");

  const { data: members } = await supabase
    .from("household_members")
    .select("id, user_id, role, joined_at")
    .eq("household_id", membership.household_id)
    .eq("is_active", true);

  return {
    householdId:   household.id   as string,
    householdName: household.name as string,
    role:          membership.role as "owner" | "member",
    members:       (members ?? []) as HouseholdMember[],
  };
}

export function HouseholdProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const uid = user?.id ?? "";

  const { data, isPending } = useQuery({
    queryKey:  ["household", uid],
    queryFn:   () => fetchHousehold(uid),
    enabled:   !!uid,
    staleTime: 5 * 60 * 1000,
  });

  const value = useMemo<HouseholdContextType>(
    () => ({
      householdId:   data?.householdId   ?? "",
      householdName: data?.householdName ?? "Mi hogar",
      role:          data?.role          ?? "member",
      members:       data?.members       ?? [],
      isLoading:     !uid || isPending,
    }),
    [data, uid, isPending],
  );

  return (
    <HouseholdContext.Provider value={value}>
      {children}
    </HouseholdContext.Provider>
  );
}

export function useHousehold() {
  const ctx = useContext(HouseholdContext);
  if (!ctx) throw new Error("useHousehold must be used within a HouseholdProvider");
  return ctx;
}
