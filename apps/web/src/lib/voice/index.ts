import type { VoiceClient, VoiceClientCallbacks } from "./types";
import { MockVoiceClient } from "./mock-voice-client";

export function createVoiceClient(callbacks: VoiceClientCallbacks): VoiceClient {
  // Swap this one line to switch to real WebRTC client
  return new MockVoiceClient(callbacks);
}

export type { VoiceClient, VoiceClientCallbacks, VoiceSessionConfig } from "./types";
