import { create } from "zustand";
import type { ConnectionStatus, MicrophoneStatus } from "@/types/voice";

interface VoiceState {
  connectionStatus: ConnectionStatus;
  microphoneStatus: MicrophoneStatus;
  isSpeaking: boolean;
  isListening: boolean;

  setConnectionStatus: (status: ConnectionStatus) => void;
  setMicrophoneStatus: (status: MicrophoneStatus) => void;
  setIsSpeaking: (speaking: boolean) => void;
  setIsListening: (listening: boolean) => void;
  reset: () => void;
}

const initialState = {
  connectionStatus: "disconnected" as ConnectionStatus,
  microphoneStatus: "off" as MicrophoneStatus,
  isSpeaking: false,
  isListening: false,
};

export const useVoiceStore = create<VoiceState>((set) => ({
  ...initialState,

  setConnectionStatus: (connectionStatus) => set({ connectionStatus }),
  setMicrophoneStatus: (microphoneStatus) => set({ microphoneStatus }),
  setIsSpeaking: (isSpeaking) => set({ isSpeaking }),
  setIsListening: (isListening) => set({ isListening }),
  reset: () => set(initialState),
}));
