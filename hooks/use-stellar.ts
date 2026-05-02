"use client"

import { useCallback, useState } from "react"
import { useWallet } from "@/hooks/use-wallet"
import { useToast } from "@/hooks/use-toast"
import {
  registerDonor,
  registerPatient,
  createMatch,
  donorApproveMatch,
  recipientApproveMatch,
  claimMatchReward,
  getDonorInfo,
  getPatientInfo,
  getExplorerUrl,
  type DonorData,
  type MatchData,
} from "@/lib/stellar-client"

/**
 * React hook for Stellar / Soroban interactions.
 * Drop-in replacement for the removed use-aptos.ts hook.
 */
export function useStellar() {
  const { address, signTransaction } = useWallet()
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const registerAsDonor = useCallback(
    async (data: DonorData) => {
      if (!address || !signTransaction) {
        toast({ title: "Error", description: "Wallet not connected", variant: "destructive" })
        return null
      }
      setIsLoading(true)
      setError(null)
      try {
        const txHash = await registerDonor(address, data, signTransaction)
        toast({ title: "Registered!", description: `Tx: ${txHash.slice(0, 16)}…` })
        return txHash
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Registration failed"
        setError(msg)
        toast({ title: "Error", description: msg, variant: "destructive" })
        return null
      } finally {
        setIsLoading(false)
      }
    },
    [address, signTransaction, toast],
  )

  const registerAsPatient = useCallback(
    async (
      data: Omit<DonorData, "tissueType"> & {
        neededTissueType: string
        urgencyLevel: number
      },
    ) => {
      if (!address || !signTransaction) {
        toast({ title: "Error", description: "Wallet not connected", variant: "destructive" })
        return null
      }
      setIsLoading(true)
      setError(null)
      try {
        const txHash = await registerPatient(address, data, signTransaction)
        toast({ title: "Registered!", description: `Tx: ${txHash.slice(0, 16)}…` })
        return txHash
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Registration failed"
        setError(msg)
        toast({ title: "Error", description: msg, variant: "destructive" })
        return null
      } finally {
        setIsLoading(false)
      }
    },
    [address, signTransaction, toast],
  )

  const approveDonorMatch = useCallback(
    async (matchId: number) => {
      if (!address || !signTransaction) {
        toast({ title: "Error", description: "Wallet not connected", variant: "destructive" })
        return null
      }
      setIsLoading(true)
      setError(null)
      try {
        const txHash = await donorApproveMatch(address, matchId, signTransaction)
        toast({ title: "Match approved!", description: `Tx: ${txHash.slice(0, 16)}…` })
        return txHash
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Approval failed"
        setError(msg)
        toast({ title: "Error", description: msg, variant: "destructive" })
        return null
      } finally {
        setIsLoading(false)
      }
    },
    [address, signTransaction, toast],
  )

  const approveRecipientMatch = useCallback(
    async (matchId: number) => {
      if (!address || !signTransaction) {
        toast({ title: "Error", description: "Wallet not connected", variant: "destructive" })
        return null
      }
      setIsLoading(true)
      setError(null)
      try {
        const txHash = await recipientApproveMatch(address, matchId, signTransaction)
        toast({ title: "Match approved!", description: `Tx: ${txHash.slice(0, 16)}…` })
        return txHash
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Approval failed"
        setError(msg)
        toast({ title: "Error", description: msg, variant: "destructive" })
        return null
      } finally {
        setIsLoading(false)
      }
    },
    [address, signTransaction, toast],
  )

  const claimReward = useCallback(
    async (matchId: number) => {
      if (!address || !signTransaction) {
        toast({ title: "Error", description: "Wallet not connected", variant: "destructive" })
        return null
      }
      setIsLoading(true)
      setError(null)
      try {
        const txHash = await claimMatchReward(address, matchId, signTransaction)
        toast({ title: "Reward claimed!", description: `Tx: ${txHash.slice(0, 16)}…` })
        return txHash
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Claim failed"
        setError(msg)
        toast({ title: "Error", description: msg, variant: "destructive" })
        return null
      } finally {
        setIsLoading(false)
      }
    },
    [address, signTransaction, toast],
  )

  const fetchDonorInfo = useCallback(async (donorAddress: string) => {
    setIsLoading(true)
    try {
      return await getDonorInfo(donorAddress)
    } catch {
      return null
    } finally {
      setIsLoading(false)
    }
  }, [])

  const fetchPatientInfo = useCallback(async (patientAddress: string) => {
    setIsLoading(true)
    try {
      return await getPatientInfo(patientAddress)
    } catch {
      return null
    } finally {
      setIsLoading(false)
    }
  }, [])

  const getExplorer = useCallback((txHash: string) => getExplorerUrl(txHash), [])

  return {
    address,
    isLoading,
    error,
    registerAsDonor,
    registerAsPatient,
    approveDonorMatch,
    approveRecipientMatch,
    claimReward,
    fetchDonorInfo,
    fetchPatientInfo,
    getExplorer,
  }
}
