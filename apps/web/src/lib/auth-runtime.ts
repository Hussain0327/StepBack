export const AUTH_PROVIDERS = ["google", "github"] as const;

export type AuthProviderId = (typeof AUTH_PROVIDERS)[number];

export interface AuthRuntimeStatus {
  enabled: boolean;
  secretConfigured: boolean;
  configuredProviders: AuthProviderId[];
  missing: string[];
}

function hasValue(value: string | undefined): boolean {
  return typeof value === "string" && value.trim().length > 0;
}

export function getAuthRuntimeStatus(env: NodeJS.ProcessEnv = process.env): AuthRuntimeStatus {
  const secretConfigured = hasValue(env.AUTH_SECRET) || hasValue(env.NEXTAUTH_SECRET);

  const googleConfigured =
    hasValue(env.GOOGLE_CLIENT_ID) && hasValue(env.GOOGLE_CLIENT_SECRET);
  const githubConfigured = hasValue(env.GITHUB_ID) && hasValue(env.GITHUB_SECRET);

  const configuredProviders: AuthProviderId[] = [];
  if (googleConfigured) configuredProviders.push("google");
  if (githubConfigured) configuredProviders.push("github");

  const missing: string[] = [];

  if (!secretConfigured) {
    missing.push("AUTH_SECRET");
  }
  if (!hasValue(env.GOOGLE_CLIENT_ID)) {
    missing.push("GOOGLE_CLIENT_ID");
  }
  if (!hasValue(env.GOOGLE_CLIENT_SECRET)) {
    missing.push("GOOGLE_CLIENT_SECRET");
  }
  if (!hasValue(env.GITHUB_ID)) {
    missing.push("GITHUB_ID");
  }
  if (!hasValue(env.GITHUB_SECRET)) {
    missing.push("GITHUB_SECRET");
  }

  return {
    enabled: secretConfigured && configuredProviders.length > 0,
    secretConfigured,
    configuredProviders,
    missing,
  };
}
