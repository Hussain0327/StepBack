"use client";

import { Badge } from "@/components/ui/badge";
import type { ConnectionStatus as ConnectionStatusType } from "@/types/voice";

const statusConfig: Record<ConnectionStatusType, { label: string; variant: "default" | "success" | "warning" | "error" }> = {
  disconnected: { label: "Disconnected", variant: "default" },
  connecting: { label: "Connecting...", variant: "warning" },
  connected: { label: "Connected", variant: "success" },
  reconnecting: { label: "Reconnecting...", variant: "warning" },
  error: { label: "Error", variant: "error" },
};

interface ConnectionStatusProps {
  status: ConnectionStatusType;
}

export function ConnectionStatus({ status }: ConnectionStatusProps) {
  const config = statusConfig[status];
  return <Badge variant={config.variant}>{config.label}</Badge>;
}
