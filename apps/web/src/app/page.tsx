import { HeroSection } from "@/components/landing/hero-section";
import { FeatureHighlights } from "@/components/landing/feature-highlights";
import { AuthButtons } from "@/components/landing/auth-buttons";
import { getAuthRuntimeStatus } from "@/lib/auth-runtime";

export default function Home() {
  const authStatus = getAuthRuntimeStatus();

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-16 px-6 py-24">
      <HeroSection />
      <AuthButtons
        authEnabled={authStatus.enabled}
        configuredProviders={authStatus.configuredProviders}
        missing={authStatus.missing}
      />
      <FeatureHighlights />
    </main>
  );
}
