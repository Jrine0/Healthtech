"use client"

import { useSupabaseClient } from "@/components/supabase-provider"

interface ConsentData {
  walletAddress: string
  signature: string
  message: string
  timestamp: number
  matchId: number
}

export function useSupabase() {
  const supabase = useSupabaseClient()

  const storeConsent = async (consentData: ConsentData): Promise<void> => {
    try {
      const { error } = await supabase.from("consent_records").insert([
        {
          wallet_address: consentData.walletAddress,
          signature: consentData.signature,
          message: consentData.message,
          timestamp: consentData.timestamp,
          match_id: consentData.matchId,
        },
      ])

      if (error) throw error
    } catch (error) {
      console.error("Error storing consent:", error)
      throw error
    }
  }

  const getConsent = async (walletAddress: string, matchId: number): Promise<ConsentData | null> => {
    try {
      const { data, error } = await supabase
        .from("consent_records")
        .select("*")
        .eq("wallet_address", walletAddress)
        .eq("match_id", matchId)
        .single()

      if (error && error.code !== "PGRST116") throw error
      return data || null
    } catch (error) {
      console.error("Error fetching consent:", error)
      return null
    }
  }

  const storeHLAData = async (userId: string, hlaData: any, hash: string): Promise<string> => {
    try {
      const { error } = await supabase.from("hla_data").insert([
        {
          user_id: userId,
          hla_data: hlaData,
          hash: hash,
          created_at: new Date().toISOString(),
        },
      ])

      if (error) throw error
      return hash
    } catch (error) {
      console.error("Error storing HLA data:", error)
      throw error
    }
  }

  const getHLAData = async (hash: string): Promise<any | null> => {
    try {
      const { data, error } = await supabase
        .from("hla_data")
        .select("*")
        .eq("hash", hash)
        .single()

      if (error && error.code !== "PGRST116") throw error
      return data || null
    } catch (error) {
      console.error("Error fetching HLA data:", error)
      return null
    }
  }

  const storeMatchingResult = async (
    donorId: string,
    recipientId: string,
    compatibilityScore: number,
    matchHash: string
  ): Promise<string> => {
    try {
      const { data, error } = await supabase
        .from("matches")
        .insert([
          {
            donor_id: donorId,
            recipient_id: recipientId,
            compatibility_score: compatibilityScore,
            match_hash: matchHash,
            status: "pending",
            created_at: new Date().toISOString(),
          },
        ])
        .select()

      if (error) throw error
      return data?.[0]?.id || ""
    } catch (error) {
      console.error("Error storing match:", error)
      throw error
    }
  }

  const getMatches = async (userId: string, role: "donor" | "recipient") => {
    try {
      const column = role === "donor" ? "donor_id" : "recipient_id"
      const { data, error } = await supabase
        .from("matches")
        .select("*")
        .eq(column, userId)
        .order("created_at", { ascending: false })

      if (error) throw error
      return data || []
    } catch (error) {
      console.error("Error fetching matches:", error)
      return []
    }
  }

  return {
    supabase,
    storeConsent,
    getConsent,
    storeHLAData,
    getHLAData,
    storeMatchingResult,
    getMatches,
  }
}