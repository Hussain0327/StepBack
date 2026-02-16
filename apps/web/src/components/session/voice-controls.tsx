"use client";

import { Mic, MicOff, PhoneOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useVoiceStore } from "@/stores/voice-store";

interface VoiceControlsProps {
  onStop: () => void;
  onToggleMute: () => void;
}

export function VoiceControls({ onStop, onToggleMute }: VoiceControlsProps) {
  const microphoneStatus = useVoiceStore((state) => state.microphoneStatus);
  const connectionStatus = useVoiceStore((state) => state.connectionStatus);
  const isConnected = connectionStatus === "connected";
  const isMuted = microphoneStatus === "muted";

  return (
    <div className="flex items-center justify-center gap-4">
      <Button
        variant="secondary"
        size="lg"
        className="rounded-full h-14 w-14 p-0"
        onClick={onToggleMute}
        disabled={!isConnected}
        aria-label={isMuted ? "Unmute microphone" : "Mute microphone"}
      >
        {isMuted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
      </Button>
      <Button
        variant="primary"
        size="lg"
        className="rounded-full h-16 w-16 p-0 bg-red-500 hover:bg-red-600 active:bg-red-700"
        onClick={onStop}
        disabled={!isConnected}
        aria-label="End session"
      >
        <PhoneOff className="h-6 w-6" />
      </Button>
    </div>
  );
}
