"use client"

/// Deprecated: ElevenLabs integration removed for privacy-first Stellar architecture
/// Kept for backwards compatibility with minimal stub implementation

import { useToast } from "@/hooks/use-toast"

export function useElevenLabs() {
  const { toast } = useToast()

  const startConversation = async () => {
    toast({
      title: "Info",
      description: "Voice assistant disabled. Focus on secure wallet verification.",
    })
    return null
  }

  const sendMessage = async (message: string) => {
    console.log("Voice chat disabled:", message)
    return null
  }

  const startVoiceRecording = async () => {
    return ""
  }

  const stopVoiceRecording = () => {
    console.log("Recording stopped")
  }

  const stopConversation = () => {
    console.log("Conversation stopped")
  }

  return {
    isListening: false,
    isSpeaking: false,
    isRecording: false,
    startConversation,
    sendMessage,
    startVoiceRecording,
    stopVoiceRecording,
    stopConversation,
  }
}
