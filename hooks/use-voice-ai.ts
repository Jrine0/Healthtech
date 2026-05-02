"use client"

/// Voice AI stub for Aptos healthcare platform
/// Voice features removed - focus on blockchain verification and secure consent

export interface VoiceAISettings {
  enabled: boolean
  language: string
}

export function useVoiceAI() {
  const settings: VoiceAISettings = {
    enabled: false,
    language: 'en',
  }

  return {
    isInitialized: true,
    isLoading: false,
    isPlaying: false,
    error: null,
    settings,
    speak: async (text: string) => console.log("Speech:", text),
    stop: () => console.log("Speech stopped"),
    speakHLAResults: async (hlaData: any) => console.log("HLA results:", hlaData),
    updateSettings: (newSettings: any) => console.log("Settings:", newSettings),
  }
}