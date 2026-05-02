/// AI Matching Engine Backend
/// Handles HLA compatibility calculations and verification

import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const supabase = createClient(supabaseUrl, supabaseKey);

export interface HLATyping {
  hla_a: string[];
  hla_b: string[];
  hla_dr: string[];
  blood_type: string;
}

export interface MatchingResult {
  compatibility_score: number; // 0-100
  hla_matches: {
    a_matches: number;
    b_matches: number;
    dr_matches: number;
  };
  cross_match: boolean; // Pre-transplant cross-match
  match_hash: string; // Hash of compatibility result for blockchain
  metadata_uri: string; // IPFS reference to detailed matching data
}

/**
 * Calculate HLA compatibility score between donor and recipient
 * Returns detailed compatibility analysis for healthcare decisions
 */
export async function calculateHLACompatibility(
  donorHLA: HLATyping,
  recipientHLA: HLATyping
): Promise<MatchingResult> {
  try {
    // Calculate individual matches
    let aMatches = 0;
    let bMatches = 0;
    let drMatches = 0;

    // HLA-A matching (2 alleles)
    for (const allele of recipientHLA.hla_a) {
      if (donorHLA.hla_a.includes(allele)) {
        aMatches++;
      }
    }

    // HLA-B matching (2 alleles)
    for (const allele of recipientHLA.hla_b) {
      if (donorHLA.hla_b.includes(allele)) {
        bMatches++;
      }
    }

    // HLA-DR matching (1-2 alleles)
    for (const allele of recipientHLA.hla_dr) {
      if (donorHLA.hla_dr.includes(allele)) {
        drMatches++;
      }
    }

    // Calculate overall compatibility score
    // Maximum 6 matches (2+2+2 for A, B, DR loci)
    const totalMatches = aMatches + bMatches + drMatches;
    const compatibilityScore = Math.round((totalMatches / 6) * 100);

    // ABO compatibility check
    const aboCompatible = isABOCompatible(donorHLA.blood_type, recipientHLA.blood_type);

    // Generate match hash for blockchain storage
    const matchData = {
      donor_hla: donorHLA,
      recipient_hla: recipientHLA,
      timestamp: new Date().toISOString(),
    };

    const matchHash = generateHash(JSON.stringify(matchData));

    const result: MatchingResult = {
      compatibility_score: compatibilityScore,
      hla_matches: {
        a_matches: aMatches,
        b_matches: bMatches,
        dr_matches: drMatches,
      },
      cross_match: aboCompatible, // Simplified (in reality, requires clinical testing)
      match_hash: matchHash,
      metadata_uri: "", // Will be set after storing detailed data
    };

    // Store detailed matching analysis
    result.metadata_uri = await storeMatchingAnalysis(matchData, result);

    return result;
  } catch (error) {
    console.error("Error calculating HLA compatibility:", error);
    throw error;
  }
}

/**
 * Check ABO blood group compatibility
 */
function isABOCompatible(donorBloodType: string, recipientBloodType: string): boolean {
  const compatibilityMatrix: { [key: string]: string[] } = {
    "O+": ["O+", "A+", "B+", "AB+", "O-", "A-", "B-", "AB-"],
    "O-": ["O+", "A+", "B+", "AB+", "O-", "A-", "B-", "AB-"],
    "A+": ["A+", "AB+", "A-", "AB-"],
    "A-": ["A+", "AB+", "A-", "AB-"],
    "B+": ["B+", "AB+", "B-", "AB-"],
    "B-": ["B+", "AB+", "B-", "AB-"],
    "AB+": ["AB+", "AB-"],
    "AB-": ["AB+", "AB-"],
  };

  return (compatibilityMatrix[donorBloodType] || []).includes(recipientBloodType);
}

/**
 * Generate SHA256 hash for match compatibility result
 */
function generateHash(data: string): string {
  const crypto = require("crypto");
  return crypto.createHash("sha256").update(data).digest("hex");
}

/**
 * Store detailed matching analysis in Supabase
 * Returns IPFS/metadata URI for blockchain reference
 */
async function storeMatchingAnalysis(
  matchData: any,
  result: MatchingResult
): Promise<string> {
  try {
    const timestamp = new Date().toISOString();
    const fileName = `match-analysis-${Date.now()}.json`;

    // Store in Supabase Storage (acts as backup)
    const { error } = await supabase.storage
      .from("match-data")
      .upload(fileName, JSON.stringify(matchData));

    if (error) {
      console.warn("Failed to store in Supabase:", error);
    }

    // In production, upload to IPFS via NFT.storage or Pinata
    // For now, return Supabase path
    return `supabase://match-data/${fileName}`;
  } catch (error) {
    console.error("Error storing matching analysis:", error);
    return "";
  }
}

/**
 * Verify match compatibility (oracle function)
 * Called by backend before creating match record on blockchain
 */
export async function verifyMatchCompatibility(
  donorHLAHash: string,
  recipientHLAHash: string,
  minimumCompatibilityThreshold: number = 50
): Promise<boolean> {
  try {
    // Fetch HLA data from Supabase
    const donorHLA = await fetchHLAData(donorHLAHash);
    const recipientHLA = await fetchHLAData(recipientHLAHash);

    if (!donorHLA || !recipientHLA) {
      console.error("Failed to fetch HLA data");
      return false;
    }

    // Calculate compatibility
    const result = await calculateHLACompatibility(donorHLA, recipientHLA);

    // Return whether compatibility meets threshold
    return (
      result.compatibility_score >= minimumCompatibilityThreshold &&
      result.cross_match
    );
  } catch (error) {
    console.error("Error verifying match compatibility:", error);
    return false;
  }
}

/**
 * Fetch HLA data from Supabase
 */
async function fetchHLAData(hlaHash: string): Promise<HLATyping | null> {
  try {
    const { data, error } = await supabase
      .from("hla_data")
      .select("*")
      .eq("hash", hlaHash)
      .single();

    if (error) {
      console.error("Error fetching HLA data:", error);
      return null;
    }

    return data;
  } catch (error) {
    console.error("Error in fetchHLAData:", error);
    return null;
  }
}

export default {
  calculateHLACompatibility,
  verifyMatchCompatibility,
  isABOCompatible,
  generateHash,
};
