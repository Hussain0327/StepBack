"use client";

import { useVoiceStore } from "@/stores/voice-store";
import { AvatarArea } from "./avatar-area";
import { VoiceControls } from "./voice-controls";
import { ConnectionStatus } from "./connection-status";
import { SessionTimer } from "./session-timer";

interface SessionShellProps {
  onStop: () => void;
  onToggleMute: () => void;
}

export function SessionShell({ onStop, onToggleMute }: SessionShellProps) {
  const connectionStatus = useVoiceStore((state) => state.connectionStatus);
  const isActive = connectionStatus === "connected";

  return (
    <div className="flex flex-col items-center gap-10 py-16">
      <div className="flex items-center gap-4">
        <ConnectionStatus status={connectionStatus} />
        <SessionTimer running={isActive} />
      </div>
      <AvatarArea />
      <VoiceControls onStop={onStop} onToggleMute={onToggleMute} />
    </div>
  );
}
