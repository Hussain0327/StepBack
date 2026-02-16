"use client";

import { AvatarPlaceholder } from "@/components/ui/avatar-placeholder";
import { useVoiceStore } from "@/stores/voice-store";

export function AvatarArea() {
  const isSpeaking = useVoiceStore((state) => state.isSpeaking);
  const connectionStatus = useVoiceStore((state) => state.connectionStatus);

  const avatarState = connectionStatus !== "connected"
    ? "idle"
    : isSpeaking
      ? "speaking"
      : "listening";

  return (
    <div className="flex flex-col items-center gap-6">
      <AvatarPlaceholder state={avatarState} className="h-48 w-48" />
      <p className="text-sm text-warm-500">
        {connectionStatus === "connecting" && "Connecting to your coach..."}
        {connectionStatus === "connected" && !isSpeaking && "Listening..."}
        {connectionStatus === "connected" && isSpeaking && "Your coach is speaking..."}
        {connectionStatus === "disconnected" && "Session ended"}
      </p>
    </div>
  );
}
