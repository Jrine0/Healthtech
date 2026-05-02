"use client"

/**
 * Stellar Wallet Provider
 * Supports Freighter (browser extension) as the primary wallet.
 * Falls back gracefully when Freighter is not installed.
 *
 * Replaces the Aptos Petra/Martian wallet provider.
 */

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react"

// Freighter injects window.freighter; we type it minimally here.
declare global {
  interface Window {
    freighter?: {
      isConnected: () => Promise<boolean>
      getPublicKey: () => Promise<string>
      getNetwork: () => Promise<string>
      signTransaction: (
        xdr: string,
        opts?: { network?: string; networkPassphrase?: string; accountToSign?: string },
      ) => Promise<string>
    }
  }
}

interface WalletContextType {
  address: string | null
  network: string | null
  isConnected: boolean
  isLoading: boolean
  error: string | null
  connect: () => Promise<void>
  disconnect: () => void
  signTransaction: ((xdr: string) => Promise<string>) | null
  getExplorerUrl: (txHash: string) => string
}

const WalletContext = createContext<WalletContextType>({
  address: null,
  network: null,
  isConnected: false,
  isLoading: false,
  error: null,
  connect: async () => {},
  disconnect: () => {},
  signTransaction: null,
  getExplorerUrl: () => "",
})

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [address, setAddress] = useState<string | null>(null)
  const [network, setNetwork] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Restore session on mount
  useEffect(() => {
    const saved = localStorage.getItem("healthtech_stellar_address")
    if (saved) {
      setAddress(saved)
      void refreshNetwork()
    }
  }, [])

  const refreshNetwork = async () => {
    if (window.freighter) {
      try {
        const net = await window.freighter.getNetwork()
        setNetwork(net)
      } catch {
        // ignore
      }
    }
  }

  const connect = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      if (!window.freighter) {
        throw new Error(
          "Freighter wallet not found. Please install the Freighter browser extension.",
        )
      }
      const connected = await window.freighter.isConnected()
      if (!connected) {
        throw new Error(
          "Freighter is not connected. Please open the extension and allow access.",
        )
      }
      const publicKey = await window.freighter.getPublicKey()
      const net = await window.freighter.getNetwork()
      setAddress(publicKey)
      setNetwork(net)
      localStorage.setItem("healthtech_stellar_address", publicKey)
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to connect wallet"
      setError(msg)
    } finally {
      setIsLoading(false)
    }
  }, [])

  const disconnect = useCallback(() => {
    setAddress(null)
    setNetwork(null)
    localStorage.removeItem("healthtech_stellar_address")
  }, [])

  const signTransaction = useCallback(
    address
      ? async (xdr: string): Promise<string> => {
          if (!window.freighter) throw new Error("Freighter not available")
          const networkPassphrase =
            process.env.NEXT_PUBLIC_STELLAR_NETWORK === "MAINNET"
              ? "Public Global Stellar Network ; September 2015"
              : "Test SDF Network ; September 2015"
          return window.freighter.signTransaction(xdr, { networkPassphrase })
        }
      : null,
    [address],
  )

  const getExplorerUrl = useCallback((txHash: string) => {
    const net =
      process.env.NEXT_PUBLIC_STELLAR_NETWORK === "MAINNET" ? "public" : "testnet"
    return `https://stellar.expert/explorer/${net}/tx/${txHash}`
  }, [])

  return (
    <WalletContext.Provider
      value={{
        address,
        network,
        isConnected: !!address,
        isLoading,
        error,
        connect,
        disconnect,
        signTransaction,
        getExplorerUrl,
      }}
    >
      {children}
    </WalletContext.Provider>
  )
}

export function useWallet() {
  return useContext(WalletContext)
}
