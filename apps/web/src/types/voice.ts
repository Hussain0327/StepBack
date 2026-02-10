export type ConnectionStatus =
  | "disconnected"
  | "connecting"
  | "connected"
  | "reconnecting"
  | "error";

export type MicrophoneStatus = "off" | "on" | "muted";

export interface VoiceSessionConfig {
  sessionId: string;
  mood: string;
  context: string;
}

export interface VoiceClientCallbacks {
  onTranscriptUpdate: (turn: { speaker: "user" | "ai"; text: string }) => void;
  onConnectionChange: (status: ConnectionStatus) => void;
  onSpeakingChange: (isSpeaking: boolean) => void;
  onError: (error: Error) => void;
  onSessionEnd: (summary: string) => void;
}

export interface VoiceClient {
  connect(config: VoiceSessionConfig): Promise<void>;
  disconnect(): Promise<void>;
  mute(): void;
  unmute(): void;
}
