"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Wallet, ExternalLink, Copy, CheckCircle, AlertCircle, LogOut, RefreshCw } from "lucide-react"
import { useWallet } from "@/hooks/use-wallet"

export default function WalletPage() {
  const { address, network, isConnected, isLoading, error, connect, disconnect, getExplorerUrl } =
    useWallet()
  const [copied, setCopied] = useState(false)

  const copyAddress = async () => {
    if (!address) return
    await navigator.clipboard.writeText(address)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const shortAddress = address
    ? `${address.slice(0, 6)}…${address.slice(-4)}`
    : null

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Stellar Wallet</h1>
        <p className="text-gray-600 dark:text-gray-300">
          Connect your Freighter wallet to sign transactions on the Stellar network.
        </p>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wallet className="h-5 w-5" />
            Freighter Wallet
          </CardTitle>
          <CardDescription>
            Freighter is the official Stellar browser extension wallet.{" "}
            <a
              href="https://freighter.app"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:text-blue-700 dark:text-blue-400 underline"
            >
              Download →
            </a>
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {isConnected && address ? (
            <>
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  <span className="text-sm font-medium">Connected</span>
                  <Badge variant="outline">{network || "unknown"}</Badge>
                </div>
                <div className="bg-gray-100 dark:bg-gray-800 rounded px-3 py-2 flex items-center justify-between">
                  <code className="text-sm font-mono">{shortAddress}</code>
                  <button
                    onClick={copyAddress}
                    className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded"
                  >
                    {copied ? (
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </button>
                </div>
                <a
                  href={getExplorerUrl(`account/${address}`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 dark:text-blue-400 text-sm"
                >
                  View on Stellar Expert <ExternalLink className="h-3 w-3" />
                </a>
              </div>
              <Button onClick={disconnect} variant="destructive" className="w-full">
                <LogOut className="h-4 w-4 mr-2" />
                Disconnect
              </Button>
            </>
          ) : (
            <Button className="w-full" onClick={connect} disabled={isLoading}>
              {isLoading ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Connecting...
                </>
              ) : (
                <>
                  <Wallet className="h-4 w-4 mr-2" />
                  Connect Freighter
                </>
              )}
            </Button>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">About Stellar</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-gray-600 dark:text-gray-400 space-y-2">
          <p>
            Stellar is a blockchain platform designed for fast, secure payments and token operations.
          </p>
          <p>
            Soroban is Stellar's smart contract platform, enabling decentralized applications like
            Healthtech.
          </p>
          <p>
            Freighter manages your private keys and signs transactions securely in your browser.
          </p>
          <ul className="list-disc list-inside space-y-1 mt-2">
            <li>
              <a
                href="https://developers.stellar.org"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline dark:text-blue-400"
              >
                Stellar Docs
              </a>
            </li>
            <li>
              <a
                href="https://soroban.stellar.org"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline dark:text-blue-400"
              >
                Soroban Documentation
              </a>
            </li>
            <li>
              <a
                href="https://stellar.expert/explorer/testnet"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline dark:text-blue-400"
              >
                Testnet Explorer
              </a>
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
